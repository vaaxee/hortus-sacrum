-- La contrainte des collections de public.documents accepte « programme » (réglages du programme unique, table Dexie v4,
-- synchronisée depuis la PR #160 sans que le serveur l'accepte : l'envoi échouait) et « examens » (examen particulier,
-- table Dexie v5). Changement additif : aucune ligne existante n'est touchée.
-- Appliquée au projet Supabase « hortus-sacrum » (jlbcpkmysmdehjocqzmb) le 11 décembre 2026.
alter table public.documents drop constraint documents_collection_check;
alter table public.documents add constraint documents_collection_check check (collection in (
  'textes','pratiques','liste','programme','recueils','meditations','fetes','notes','coches','faits','versions','examens'
));
