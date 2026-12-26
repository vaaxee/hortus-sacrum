// Rappels sans compte : l'app désigne l'appareil par un identifiant aléatoire qu'elle garde, et confie ici
// son abonnement push et ses rappels à venir. Écrit avec le rôle service (pas d'accès public aux tables).
// Déployée sans vérification JWT.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info",
};
const rep = (corps: unknown, status = 200) =>
  new Response(JSON.stringify(corps), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const court = (s: unknown, n: number) => String(s ?? "").slice(0, n);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return rep({ erreur: "méthode" }, 405);
  let m: Record<string, any>;
  try { m = await req.json(); } catch { return rep({ erreur: "json" }, 400); }
  const appareil = String(m.appareil ?? "");
  if (!/^[A-Za-z0-9_-]{22,64}$/.test(appareil)) return rep({ erreur: "appareil" }, 400);

  switch (m.action) {
    case "abonner": {
      const a = m.abonnement ?? {};
      if (!/^https:\/\//.test(a.endpoint ?? "") || !a.keys?.p256dh || !a.keys?.auth) return rep({ erreur: "abonnement" }, 400);
      const { error } = await db.from("abonnements_push").upsert(
        { endpoint: court(a.endpoint, 1000), p256dh: court(a.keys.p256dh, 200), auth: court(a.keys.auth, 100), appareil, user_id: null },
        { onConflict: "endpoint" },
      );
      if (error) return rep({ erreur: error.message }, 500);
      // l'abonnement que celui-ci remplace sur cet appareil : le garder doublerait les rappels
      if (typeof m.ancien === "string" && m.ancien !== a.endpoint) {
        await db.from("abonnements_push").delete().eq("appareil", appareil).eq("endpoint", m.ancien);
      }
      return rep({ ok: true });
    }
    case "desabonner": {
      await db.from("abonnements_push").delete().eq("appareil", appareil);
      await db.from("rappels_prevus").delete().eq("appareil", appareil).is("envoye_le", null);
      return rep({ ok: true });
    }
    case "planifier": {
      const liste = Array.isArray(m.rappels) ? m.rappels.slice(0, 1000) : [];
      const lignes = liste
        .filter((r: any) => !Number.isNaN(Date.parse(r.quand)))
        .map((r: any) => ({ quand: new Date(r.quand).toISOString(), titre: court(r.titre, 120), corps: court(r.corps, 400), url: court(r.url, 300) || "/", genre: r.genre === "soir" ? "soir" : null }));
      // une seule transaction : en cas d'échec, les rappels d'avant restent en place
      const depuis = Number.isNaN(Date.parse(m.depuis)) ? new Date() : new Date(m.depuis);
      const { data, error } = await db.rpc("remplacer_rappels", { p_appareil: appareil, p_depuis: depuis.toISOString(), p_rappels: lignes });
      if (error) return rep({ erreur: error.message }, 500);
      // abonnement effacé (expiré chez Apple ou Google) : l'app en reprendra un
      const { count, error: e2 } = await db.from("abonnements_push").select("id", { count: "exact", head: true }).eq("appareil", appareil);
      return rep({ ok: true, rappels: data, ...(e2 ? {} : { abonne: (count ?? 0) > 0 }) });
    }
    // ce qui reste ce soir : seul le texte du rappel du soir change, s'il n'est pas déjà parti
    case "soir": {
      if (Number.isNaN(Date.parse(m.quand))) return rep({ erreur: "quand" }, 400);
      const { data, error } = await db.from("rappels_prevus")
        .update({ titre: court(m.titre, 120), corps: court(m.corps, 400) })
        .eq("appareil", appareil).eq("genre", "soir").eq("quand", new Date(m.quand).toISOString())
        .is("envoye_le", null).is("pris_le", null).select("id");
      return error ? rep({ erreur: error.message }, 500) : rep({ ok: true, modifies: data.length });
    }
    case "essai": {
      const { error } = await db.from("rappels_prevus").insert({
        appareil, quand: new Date().toISOString(), titre: "Hortus Sacrum", corps: "Les rappels fonctionnent sur cet appareil.", url: "/",
      });
      return error ? rep({ erreur: error.message }, 500) : rep({ ok: true });
    }
    default:
      return rep({ erreur: "action" }, 400);
  }
});
