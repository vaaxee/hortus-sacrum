# Neuvaine de la Toussaint (2 janvier 2027)

Source : Fulconis, *L'Âme sainte*, 3e éd., Montreuil-sur-Mer, 1891, p. 535-546 (archive.org `DevotionEnversLeursCoeursSacres`).
Page de titre et imprimatur (Arras, 25 nov. 1891) vus sur l'image. Saisie partie de la numérisation, puis les douze pages
relues sur l'image ; paragraphes et italiques comme au livre. Pas de seconde reconnaissance automatique indépendante.

## Dans l'app

Même ligne que l'ancienne neuvaine « programme de l'app » (`neuvaine-de-la-toussaint`, 23-31 octobre, le soir) : la lecture
du jour, puis les douze demandes de la p. 536-538, que le livre fait dire « chaque jour de la neuvaine ». Le 24, la lecture
du jour est ces demandes mêmes : elles n'y sont écrites qu'une fois. Les litanies des saints ne sont plus dites par la
neuvaine ; à l'anniversaire des cérémonies du baptême, elles se disent donc aussi pendant ces neuf jours.

Le livre fait dire les mêmes prières « le jour de la fête » : non ajouté au 1er novembre (demande : du 23 au 31).

Pas de neuvaine du Rosaire dans ce livre (table des matières, « Neuvaines »).

## Corrections

| Page | Imprimé ou numérisé | Dans l'app |
|---|---|---|
| 536 | « dù divin Cœur » | « du divin Cœur » |
| 536 | « recevoir,par » | « recevoir, par » |
| 542 | « tous les. Saints » | « tous les Saints » |

Gardé comme au livre : « O » et « A » sans accent, « Chérubins, et Séraphins », « tout ornée ». Les espaces avant « ; : ! ? »
suivent l'usage de l'app.

## Défaut trouvé en chemin

`app/src/lib/pratiques.ts` comptait les jours en millisecondes : à l'heure de Paris, une neuvaine (ou autre suite de jours)
qui enjambe le changement d'heure ne paraissait pas avant ce changement ; celle de la Toussaint 2027 ne se montrait que le
31 octobre. Les jours sont maintenant comptés au calendrier (test à l'heure de Paris dans `pratiques.test.ts`). Les autres
tests tournent en temps universel, où le défaut ne se voit pas.
