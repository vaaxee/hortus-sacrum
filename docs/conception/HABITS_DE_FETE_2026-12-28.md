# Habit propre des grandes fêtes (28 et 29 décembre 2026)

Décisions de l'utilisateur : dix-huit fêtes reçoivent un habit qui leur est propre (28 décembre) ; après la maquette de Noël, de
Pâques et de l'Assomption : « Oui, mais plus riche », et « Toutes les octaves ». Ce lot s'appuie sur le socle
`SOLENNITE_2026-12-28.md` (une seule mesure du rang, ornements gradués). Branche `claude/habits-de-fete`, PR ouverte : la fusion
attend que l'utilisateur ait vu le résultat.

## Mécanisme

- **Table livrée** `data/programme/habits.json` (copiée par `seed.mjs`) : pour chaque fête `id`, `nom`, `quand`, `dessin`, et
  `octave` quand elle en a une. Conditions du vocabulaire `Quand`, évaluées par le `vaut()` du programme : aucun second moteur de
  règles. Elles portent sur le nom de l'office ou le code du temporal, et suivent donc le calendrier : saint Joseph transféré est
  habillé le jour où il est célébré.
- **Fonctions pures** (`app/src/lib/habits.ts`) : `feteDuJour(table, jour)` (la fête d'abord, sinon l'octave) et
  `habitDuJour(table, jour, actif)`. Même jour, même habit. Ni `journee()`, ni le contexte, ni la liste, ni un texte ne sont touchés.
- **Application** : `<html data-fete="noel">` et les variables de la fête (`--f-…` le jour, `--n-…` la nuit).
  `lib/design/habits.css` ne redéfinit que des jetons `--hs-*` et des ornements.
- **Dessins** (`lib/design/habits/`) : `motifs.ts` (les emblèmes, au trait et à l'aplat), `cadre.ts` (bandes, écoinçons),
  `dessins.ts` (un habit par fête), `pieces.ts` (jetons et tuiles), `CadreFete.svelte` (le cadre, aux mesures de l'arche). Ce module
  (13,5 Ko compressé) n'est chargé qu'un jour de fête ; il fait partie du téléchargement hors ligne.
- **Réglage** : Réglages › Apparence › « Habit des grandes fêtes » (`hs-habits`), allumé d'office. Le thème et la direction choisis par
  l'utilisateur ne sont jamais écrits par l'habit.
- **Aperçu** : `?habit=noel` (un nom de `DESSINS`), `?habit=aucun` ; `?habit=jour` rend le calcul au calendrier.

## Ce qu'un habit change

| Élément | Direction latine |
| --- | --- |
| **Bandeau** | la bande du haut, à la teinte de la fête, semée de ses motifs |
| **Cadre de l'arche** | bande historiée autour du cintre et le long des montants, écoinçons, clef, pied ; repris autour du tableau d'une prière |
| **Fond** | un semis très pâle en tête de page, qui s'efface avant le texte |
| **Lettrine** | un carré à la couleur du parement, le motif aux angles et, pâle, sous la lettre |
| **Séparateurs** | le motif de la fête dans les filets et entre les moments du jour |
| **Cartes de communion, barre d'onglets** | bordure et frise de la fête |
| **Jetons** | fond, surfaces, filets, liens, bouton principal ; or de la nuit |

**Direction grecque** : le tapis de fleurs, le linteau et les bandeaux des moments gardent leur dessin ; les motifs de la fête y
alternent avec la fleur, à ses couleurs. Pas d'arche historiée : le manuscrit grec n'en a pas.

**Direction française** (29 déc.) : comme la latine ; la nuit, le cadre de l'arche suit l'arc brisé (`Arc` dans `cadre.ts`), et les
lettrines gardent la lettre de forme.

Ne changent jamais : les textes, le rouge des rubriques, la couleur liturgique de l'arche (rouge à la Pentecôte et aux Apôtres), les
œuvres (`illustrations.json`), la composition de la journée. En mode église le semis est ôté. À l'impression : ni bandeau, ni semis ;
la lettrine, les séparateurs et la bordure des cartes restent. Aucune animation n'est ajoutée.

### Les dix-huit habits et leurs modèles

Les motifs sont redessinés d'après les modèles nommés ; ce ne sont pas des reproductions, et l'app ne les présente pas comme des
œuvres anciennes. Les modèles sont nommés d'après des œuvres connues ; ils n'ont pas été relevés sur une reproduction jointe au dépôt.

| Fête | Jour : fond, teinte, parement | Nuit : fond, accent, parement | Modèle | Nom / surface, jour | Accent / surface, nuit |
| --- | --- | --- | --- | --- | --- |
| Immaculée Conception | `#f8fafb`, `#2f5f9e`, `#dbe6f4` | `#0d2138`, `#cfe0f5`, `#244c78` | la Vierge aux emblèmes des litanies (« Tota pulchra »), Heures de Thielman Kerver, Paris, 1505 | 5,4 | 9,7 |
| Noël | `#faf5ef`, `#1f2b6f`, `#151d52` | `#0c1130`, `#ecd08a`, `#1b2566` | voûte étoilée de la chapelle Scrovegni, Giotto, Padoue, v. 1305 | 10,3 | 10,4 |
| Circoncision | `#faf5ef`, `#8c1f33`, `#efe0c2` | `#17102a`, `#f0c890`, `#3c1a36` | l’octogone des fonts, baptistère du Latran, Ve siècle : le huitième jour | 7,1 | 10,0 |
| Très Saint Nom de Jésus | `#fffaf0`, `#1c3d86`, `#e2ab45` | `#0e1a33`, `#f5c65c`, `#b98a33` | la tablette du saint Nom de saint Bernardin de Sienne, v. 1424 | 8,5 | 8,9 |
| Épiphanie | `#faf7ef`, `#0b5f6b`, `#0b5461` | `#06232a`, `#edc97a`, `#0f5d6a` | couronnes et orfroi de l’Adoration des Mages, Gentile da Fabriano, 1423 | 5,9 | 8,1 |
| Purification | `#f8f7f3`, `#46597a`, `#35475f` | `#131b26`, `#f6d58d`, `#3a4d68` | le cierge et les tourterelles de la Purification, Très Riches Heures du duc de Berry, v. 1411-1416 | 5,8 | 9,8 |
| Saint Joseph | `#fbf6ea`, `#6e4a1c`, `#5c3d18` | `#1c140d`, `#e9c98a`, `#54391a` | la verge fleurie du Mariage de la Vierge, Raphaël, 1504 | 6,3 | 9,6 |
| Pâques | `#fffcf4`, `#a3182b`, `#f1dc9f` | `#191206`, `#f3cc72`, `#3a290a` | chandelier pascal de Saint-Paul-hors-les-Murs, Nicolò d’Angelo et Pietro Vassalletto, fin du XIIe siècle ; croix, grains, Α et Ω du cierge pascal | 6,3 | 10,4 |
| Ascension | `#f6fafb`, `#23638c`, `#2f7ba5` | `#0a2233`, `#ffe0a0`, `#235b7c` | nuées en ligne nébulée des livres d’heures (Très Riches Heures du duc de Berry, v. 1411-1416) | 5,4 | 10,0 |
| Pentecôte | `#fdf6ec`, `#a81e14`, `#9e1b12` | `#260905`, `#f9b65a`, `#a3200f` | la Pentecôte des Évangiles de Rabbula, 586 : la colombe, une flamme sur chaque tête | 5,9 | 9,1 |
| Fête-Dieu | `#fbf7ec`, `#6b2350`, `#4d1f3f` | `#1d0a18`, `#e9cf8a`, `#5b2549` | l’ostensoir et l’autel de la Dispute du Saint-Sacrement, Raphaël, 1509-1510 ; blé et vigne des parements eucharistiques | 8,5 | 10,8 |
| Sacré-Cœur | `#fff9f5`, `#ad1230`, `#7d0d22` | `#1f0509`, `#ff9aa2`, `#86112a` | l’image du Cœur vénérée au noviciat de Paray-le-Monial par sainte Marguerite-Marie, 1685 | 5,8 | 8,4 |
| Saints Pierre et Paul | `#fbf5ef`, `#8a2b1e`, `#7a2a1f` | `#200e0a`, `#f0b79c`, `#7d2d21` | la Remise des clefs, Pérugin, 1481-1482 ; les chaînes gardées à Saint-Pierre-aux-Liens | 6,7 | 9,0 |
| Transfiguration | `#fffefa`, `#76540e`, `#fbf1d0` | `#171a2e`, `#f7e7b8`, `#dccb98` | la mandorle à rais de la Transfiguration, mosaïque de Sainte-Catherine du Sinaï, VIe siècle | 6,0 | 11,4 |
| Assomption | `#f9f8f4`, `#25469a`, `#2a4c9d` | `#0f1f52`, `#f0d690`, `#2545a0` | semé de lis des vitraux et des sceaux (France ancien) ; la Vierge au croissant, Albert Dürer, v. 1498 | 7,1 | 8,7 |
| Nativité de la sainte Vierge | `#fdf7f5`, `#a03a5e`, `#f5d6d9` | `#230d17`, `#f6bccb`, `#5a2138` | l’arbre de Jessé, vitrail de Chartres, v. 1150 | 5,2 | 9,5 |
| Très Saint Rosaire | `#fbf6ef`, `#17573f`, `#154a3c` | `#081f18`, `#f2b9c2`, `#17513f` | les couronnes de roses de la Fête du Rosaire, Albert Dürer, 1506 | 7,1 | 8,0 |
| Toussaint | `#fbf8ec`, `#4d5a16`, `#525f1d` | `#14190a`, `#ead184`, `#4c5a1e` | les rangs de saints nimbés de la prédelle de Fiesole, Fra Angelico, v. 1423-1424 | 6,2 | 9,5 |

Contrastes calculés ; le test vérifie, pour chaque fête, jour et nuit : encre, encre douce, liens, rubrique, or de texte, bouton,
lettrine, tous à 4,5 au moins.

## Octaves (calendrier de 1954)

L'habit dure tant que l'office du jour est celui de l'octave ; il cède dès qu'une autre fête l'emporte.

| Sorte | Fêtes |
| --- | --- |
| Privilégiée de 1er ordre | Pâques, Pentecôte |
| Privilégiée de 2e ordre | Épiphanie, Fête-Dieu |
| Privilégiée de 3e ordre | Noël, Ascension, Sacré-Cœur |
| Commune | Immaculée Conception, saints Pierre et Paul, Assomption, Toussaint |
| Simple | Nativité de la sainte Vierge |
| Sans octave | Circoncision, Très Saint Nom de Jésus, Purification, saint Joseph (19 mars), Transfiguration, Très Saint Rosaire |

Jours habillés, fêtes et octaves ensemble : de 59 à 65 par an sur les six années générées.

### Cas à confirmer par l'utilisateur

1. **2e et 3e dimanches après la Pentecôte** : l'office est du dimanche, en blanc, avec mémoire de l'octave (Saint-Sacrement,
   Sacré-Cœur). L'habit est **gardé**.
2. **Autres dimanches dans une octave commune** (Assomption, Toussaint, Apôtres, et l'Avent pour l'Immaculée Conception) : l'office
   est du dimanche, en vert ou en violet, l'octave n'est que commémorée. **Pas d'habit.**
3. **Sainte Famille** dans l'octave de l'Épiphanie : c'est une autre fête, l'habit cède.
4. **Octave de Noël** : saint Étienne, saint Jean, les Innocents, saint Thomas et saint Sylvestre ont leur office ; l'habit de Noël ne
   revient que le 30 décembre ou le dimanche dans l'octave (un ou deux jours). Le 1er janvier a son propre habit.
5. **Quasimodo** est compté comme jour octave de Pâques : habit gardé. **Quatre-Temps de la Pentecôte** : gardés aussi.
6. **Vendredi après l'octave de l'Ascension** : hors de l'octave, pas d'habit.
7. **Octave simple de la Nativité de la sainte Vierge** : un seul jour, le samedi dans l'octave, trois années sur six.

## Correction jointe

Sur les pages de prière, un lien de retour long passait sous le bouton du profil : il va maintenant à la ligne avant lui (`app.css`).

## Limites connues

- La Circoncision et le Saint Nom de Jésus partagent le même tableau (table des illustrations, non modifiée ici).
- Le tableau de saint Joseph est sombre ; l'habit n'y change rien.

## Tests

- `app/src/lib/habits.test.ts` : dix-huit fêtes trouvées une fois par année, rang, translation, octaves sur les six années (jamais
  au-delà des huit jours, aucun jour nommé « octave » oublié, même couleur), habits distincts, dessins bien formés, contrastes.
- `app/tests/e2e/habits.spec.ts` : deux directions, jour et nuit, rien ne déborde, octave, réglage, lien de retour, mouvement réduit.
