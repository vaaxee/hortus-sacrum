-- La contrainte des collections de public.documents accepte « reglages » : réglages d'apparence, heures de rappels,
-- intentions de communion, couronnes déjà vues, chapelet en cours… gardés jusqu'ici sur le seul appareil
-- (app/src/lib/sync-reglages.ts). Changement additif : aucune ligne existante n'est touchée ; l'app d'avant ne connaît
-- pas cette collection et passe ces lignes ; la nouvelle app marche aussi sans cette migration (ces réglages attendent).
-- À APPLIQUER au projet Supabase « hortus-sacrum » (pas encore appliquée).
alter table public.documents drop constraint documents_collection_check;
alter table public.documents add constraint documents_collection_check check (collection in (
  'textes','pratiques','liste','programme','recueils','meditations','fetes','notes','coches','faits','versions','examens',
  'reglages'
));
