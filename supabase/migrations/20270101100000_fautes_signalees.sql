-- Hortus Sacrum : « Signaler une faute » dans un texte. APPLIQUÉE le 1er janvier 2027, accord écrit de l'utilisateur.
-- Le numéro du nom de fichier est celui de la préparation ; la version inscrite sur le serveur peut différer (non relevée).
-- L'app n'y fait qu'ajouter une ligne, quand la personne touche « Envoyer » : la prière, le passage, la remarque. Ni nom, ni
-- courriel, ni compte, ni identifiant d'appareil. Personne ne peut lire, changer ou effacer par l'app : la liste ne se lit que dans
-- le tableau de bord du projet.
create table public.fautes_signalees (
  id bigint generated always as identity primary key,
  recue_le date not null default current_date,
  texte_id text not null check (char_length(texte_id) between 1 and 200),
  passage text not null check (char_length(passage) between 1 and 600),
  remarque text not null default '' check (char_length(remarque) <= 1000)
);
comment on table public.fautes_signalees is 'Fautes signalées dans les textes ; aucune donnée personnelle. Lue par le propriétaire seul (tableau de bord).';

-- garde-fou contre l'envoi en masse : 100 lignes par jour pour tous. La fonction compte avec les droits du propriétaire, sans rien rendre.
create function public.fautes_signalees_borne() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.fautes_signalees where recue_le = current_date) >= 100 then
    raise exception 'trop de signalements aujourd''hui' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.fautes_signalees_borne() from public, anon, authenticated;
create trigger fautes_signalees_borne before insert on public.fautes_signalees
for each row execute function public.fautes_signalees_borne();

alter table public.fautes_signalees enable row level security;
revoke all on public.fautes_signalees from anon, authenticated;
-- trois colonnes seulement : ni le numéro ni la date ne se choisissent
grant insert (texte_id, passage, remarque) on public.fautes_signalees to anon;
create policy "signaler une faute" on public.fautes_signalees for insert to anon with check (true);
