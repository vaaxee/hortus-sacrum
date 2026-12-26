-- Rappels fiables : remplacement sans trou, nouvel essai après un échec passager, texte du soir mis à jour.
-- Compatible avec les fonctions et l'app d'avant : colonnes ajoutées seulement, toutes facultatives.
-- À appliquer AVANT de déployer les nouvelles versions de rappels-appareil et envoyer-rappels.

-- genre : « soir » pour le rappel que l'app met à jour ; pris_le : dernière prise en charge par l'envoi ;
-- echec : raison d'un abandon (abonnement absent ou refus définitif) ; un rappel abandonné n'est jamais « envoyé ».
alter table public.rappels_prevus
  add column if not exists genre text,
  add column if not exists pris_le timestamptz,
  add column if not exists tentatives integer not null default 0,
  add column if not exists echec text;

-- Remplace d'un seul tenant les rappels à venir d'un appareil : tout passe, ou rien ne change.
-- p_depuis : heure de l'app au moment du calcul ; la plus tardive des deux horloges fait la limite, pour qu'un rappel dû
-- à l'instant ne soit ni perdu ni envoyé deux fois.
create or replace function public.remplacer_rappels(p_appareil text, p_depuis timestamptz, p_rappels jsonb)
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  limite timestamptz := greatest(now(), least(coalesce(p_depuis, now()), now() + interval '10 minutes'));
  n integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_appareil, 0));
  delete from public.rappels_prevus
    where appareil = p_appareil and envoye_le is null and quand > limite;
  insert into public.rappels_prevus (appareil, quand, titre, corps, url, genre)
    select p_appareil, r.quand, r.titre, coalesce(r.corps, ''), coalesce(r.url, '/'), r.genre
    from jsonb_to_recordset(p_rappels) as r(quand timestamptz, titre text, corps text, url text, genre text)
    where r.quand > limite;
  get diagnostics n = row_count;
  return n;
end $$;

-- Prend en charge les rappels dus depuis moins de deux heures, sans que deux envois se partagent le même.
-- Un rappel pris mais non conclu (échec passager, fonction interrompue) est repris cinq minutes plus tard.
create or replace function public.prendre_rappels(p_limite integer default 500)
returns table (id bigint, user_id uuid, appareil text, titre text, corps text, url text)
language sql security definer set search_path = ''
as $$
  update public.rappels_prevus r
    set pris_le = now(), tentatives = r.tentatives + 1
    where r.id in (
      select x.id from public.rappels_prevus x
      where x.envoye_le is null and x.echec is null
        and x.quand <= now() and x.quand > now() - interval '2 hours'
        and (x.pris_le is null or x.pris_le < now() - interval '5 minutes')
      order by x.quand
      limit p_limite
      for update skip locked
    )
    returning r.id, r.user_id, r.appareil, r.titre, r.corps, r.url
$$;

revoke all on function public.remplacer_rappels(text, timestamptz, jsonb) from public, anon, authenticated;
revoke all on function public.prendre_rappels(integer) from public, anon, authenticated;
grant execute on function public.remplacer_rappels(text, timestamptz, jsonb) to service_role;
grant execute on function public.prendre_rappels(integer) to service_role;
