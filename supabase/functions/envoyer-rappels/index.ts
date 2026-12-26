// Envoie les rappels arrivés à échéance (table rappels_prevus) à tous les appareils abonnés de leur utilisateur.
// Appelée chaque minute par pg_cron, avec l'en-tête x-cle (secret « cle_cron » du coffre). Déployée sans vérification JWT.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import webpush from "npm:web-push@3.6.7";
import { lireReponse, type Resultat, suite } from "./regles.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
let secrets: Record<string, string> | null = null;

async function lireSecrets() {
  if (secrets) return secrets;
  const { data, error } = await db.rpc("secrets_rappels");
  if (error) throw error;
  secrets = Object.fromEntries((data as { nom: string; valeur: string }[]).map((s) => [s.nom, s.valeur]));
  webpush.setVapidDetails("https://hortus-sacrum.vercel.app", secrets.vapid_public, secrets.vapid_prive);
  return secrets;
}

const proprio = (x: { user_id: string | null; appareil: string | null }) => x.user_id ? `u:${x.user_id}` : `a:${x.appareil}`;

Deno.serve(async (req: Request) => {
  const s = await lireSecrets();
  if (req.headers.get("x-cle") !== s.cle_cron) return new Response("interdit", { status: 401 });

  // rappels dus depuis moins de deux heures (au-delà, ils n'ont plus de sens), pris en charge par cet envoi seul
  const maintenant = new Date();
  const { data, error } = await db.rpc("prendre_rappels", { p_limite: 500 });
  if (error) return new Response(error.message, { status: 500 });
  const dus = (data ?? []) as { id: number; user_id: string | null; appareil: string | null; titre: string; corps: string; url: string }[];
  if (!dus.length) return new Response("rien", { status: 200 });

  const users = [...new Set(dus.map((r) => r.user_id).filter(Boolean))];
  const apps = [...new Set(dus.map((r) => r.appareil).filter(Boolean))];
  const abos: any[] = [];
  for (const [colonne, valeurs] of [["user_id", users], ["appareil", apps]] as const) {
    if (!valeurs.length) continue;
    const r = await db.from("abonnements_push").select("id, user_id, appareil, endpoint, p256dh, auth").in(colonne, valeurs);
    // abonnements illisibles : ne rien conclure, les rappels seront repris dans cinq minutes
    if (r.error) return new Response(r.error.message, { status: 500 });
    abos.push(...(r.data ?? []));
  }
  let envoyes = 0;
  let repris = 0;
  const morts = new Set<string>();
  for (const r of dus) {
    const resultats: Resultat[] = [];
    for (const a of abos.filter((x) => proprio(x) === proprio(r) && !morts.has(x.id))) {
      try {
        await webpush.sendNotification(
          { endpoint: a.endpoint, keys: { p256dh: a.p256dh, auth: a.auth } },
          JSON.stringify({ titre: r.titre, corps: r.corps, url: r.url, tag: `rappel-${r.id}` }),
          { TTL: 3600, urgency: "high", timeout: 10_000 },
        );
        resultats.push("envoye");
        envoyes++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        const x = lireReponse(code);
        resultats.push(x);
        if (x === "mort") morts.add(a.id);
        else console.error("échec d'envoi", x, code, (e as Error).message);
      }
    }
    // noté aussitôt : si la fonction s'interrompt, ce qui est parti ne repart pas
    const s = suite(resultats);
    if ("reprendre" in s) repris++;
    else {
      const { error } = await db.from("rappels_prevus")
        .update("envoye" in s ? { envoye_le: new Date().toISOString() } : { echec: s.echec }).eq("id", r.id);
      if (error) console.error("rappel non noté", r.id, error.message);
    }
  }
  if (morts.size) await db.from("abonnements_push").delete().in("id", [...morts]);
  // ménage : rappels de plus de trois jours
  await db.from("rappels_prevus").delete().lt("quand", new Date(maintenant.getTime() - 3 * 864e5).toISOString());
  return new Response(JSON.stringify({ rappels: dus.length, envoyes, repris }), { headers: { "Content-Type": "application/json" } });
});
