# Méditations de l'Avent de saint Alphonse (28 novembre 2026)

Demande de l'utilisateur du 28 nov. (urgente, l'Avent commence le 29 nov. 2026) : une méditation de saint Alphonse de
Liguori par jour, du 1er dimanche de l'Avent jusqu'à Noël. Branche `claude/meditations-avent`.

## 1. Source retenue

Tournois, *Le divin Sauveur, méditations et neuvaines tirées de saint Alphonse de Liguori*, t. I, Paris, Douniol
(P. Téqui), 1897 ; imprimatur de Paris du 6 juillet 1897 ; archive.org `ledivinsauveurm01ligu`. C'est le livre de la
neuvaine de Noël déjà au plan (`liguori:neuvaine-de-noel`) et de la neuvaine au Saint-Esprit
(`liguori:neuvaine-saint-esprit`, t. II). L'introduction du P. Tournois (p. XII) dit que ses « Méditations sur
l'Incarnation sont la simple et fidèle traduction des Méditations de saint Alphonse pour le temps de l'Avent, de Noël et
de l'Épiphanie » et propose ce volume « du premier dimanche de l'Avent jusqu'à Pâques ». Les *Œuvres* (Vivès) n'ont
donc pas été nécessaires.

Plan du livre (table, p. 361-362) :

| Partie | Jours | Pages |
|---|---|---|
| Temps de l'Avent | 1er dimanche → 3e mercredi (18 méditations, une par jour du temporal) | 1-55 |
| Neuvaine de Noël | 1re-9e méditation, datées du 16 au 24 décembre | 56-83 |
| Noël et la suite | 25 décembre, 26 décembre… | 83 s. |

Chaque méditation : titre, verset latin et sa traduction, considération, puis « Affections et prières ».

## 2. Articulation avec la neuvaine de Noël (pas de doublon)

- La neuvaine de Noël du plan (`liguori:neuvaine-de-noel`, p. 56-83) ne contient que les **affections et prières** des
  neuf méditations (« après la méditation du jour (dans le livre) »). Les considérations de ces neuf jours ne sont pas
  livrées. Elles ne sont pas reprises dans la nouvelle pièce : elles appartiennent à la neuvaine (voir § 5).
- La nouvelle pièce `liguori:meditations-avent` ne prend que la partie « Temps de l'Avent » (p. 1-55), qui précède la
  neuvaine dans le livre ; aucun texte commun avec `liguori:neuvaine-de-noel`.
- La ligne `prog:meditations-avent` suit le temporal (`code_tempora` Adv1-0, Adv1-1…, comme le livre : « 1er
  Dimanche », « 1er Lundi »…) et s'arrête le 16 décembre (`sauf` : dates 12-16 à 12-24), où la neuvaine datée prend la
  suite. Selon la date de l'Avent, les dernières méditations du temporal tombent donc ou non : en 2026, Adv3-3
  (3e mercredi) est le 16 décembre, premier jour de la neuvaine ; la méditation du 3e mercredi n'est pas dite cette
  année-là. Quand l'Avent commence le 27 novembre, le 3e mercredi est le 14 décembre et le 15 n'a pas de méditation
  du temporal (le livre n'en donne pas).

## 3. Placement

**Décision de l'utilisateur (28 nov.) : Lecture › Spirituel, comptée dans « Lectures du jour »**, et non dans la liste
de la journée. L'entrée `prog:meditations-avent` (`revision` 2 ; la 1re semaine avait été livrée en ligne de la journée
par la PR #101) porte un champ `lecture` : `section: "spirituel"`, `ordre: 45` (après la « Méditation du jour », 40),
`compte: true`, `route: /pratique/prog%3Ameditations-avent` (la page de pratique affiche les sections d'une lecture) ;
une section par jour (`extrait.section`) choisie par `code_tempora`. La « Méditation du jour » (Hamon, Chaignon) reste
à côté. Les pages Lecture et Lecture › Spirituel listent désormais les autres lectures spirituelles du programme
(titre, et en sous-titre la méditation du jour) ; Aujourd'hui les compte dans « Lectures du jour » (5 au lieu de 4
pendant l'Avent).

Recouvrement (gardé, décision du 26 nov.) : du 29 novembre au 7 décembre, la neuvaine de l'Immaculée Conception court
les mêmes jours.

## 4. Transcription

Recopiée sur l'image des pages (archive.org, `page/n<N>.jpg`, page imprimée N = vue N + 31), à partir du texte OCR
d'archive.org, puis seconde lecture Tesseract (fra+lat) et alignement mot à mot (`difflib`) : tous les écarts relevés
sont des fautes d'OCR. Orthographe et ponctuation du livre gardées (« A » sans accent, « Eglise », « Eclairez ») ;
espaces de la ponctuation double à la française, comme pour la neuvaine au Saint-Esprit ; notes de bas de page en fin de
partie, avec leur page. Fautes d'impression gardées : « commis par nul homme » (1er samedi), « est dissolvat » (note,
1er vendredi), « Il nous aimés » et « faiblesse, Mais » (2e lundi), « (4). puisque » (2e lundi), « ex viderant »
(note, 3e dimanche). Petites capitales du livre (« plénitude des temps », « miséricorde », « paix »…) rendues en
minuscules ; guillemet ouvrant imprimé à l'envers (« » Vous trouverez », 3e dimanche) rendu par « ; lettre abîmée
« eutre » → « autre » (2e mardi). Cas douteux tranchés sur un agrandissement : « qui a rempli » (2e jeudi, p. 37,
sans accent ; l'OCR lisait « à »). Lettre abîmée lue comme son mot : « auss: » → « aussi » (1er jeudi, p. 17) ; point parasite
« Convertimini·ad » → « Convertimini ad » (p. 3).

| Unité | Méditations | Pages | État |
|---|---|---|---|
| 1 | 1er dimanche → 1er samedi | 1-23 | relue sur l'image (28 nov.) |
| 2 | 2e dimanche → 3e mercredi | 23-55 | relue sur l'image (28 nov.) |

## 5. Jusqu'à Noël : les méditations de la neuvaine (2 déc.)

Demande transmise le 2 déc. : continuer jusqu'à Noël. La pièce existante `liguori:neuvaine-de-noel` ne contient que les
affections et prières des neuf jours ; les considérations n'étaient livrées nulle part. Elles forment une pièce à part,
`liguori:meditations-neuvaine-noel` (p. 56-82, sans les affections, relue sur l'image ; seconde lecture Tesseract et
alignement : écarts = fautes d'OCR), lue du 16 au 24 décembre dans la même lecture `prog:meditations-avent` (`revision` 3,
sections par `dates`). Aucun texte repris : la neuvaine du plan garde les affections, la lecture donne la méditation
(une seule citation commune, Is., 9, 6, mesurée par le test). La pièce livrée `liguori:neuvaine-de-noel` n'est pas
touchée. Chaque méditation du temporal exclut désormais elle-même les dates 16-24 décembre : quand l'Avent commence tard
(3 déc.), Adv2-6 tombe le 16 et cède la place à la neuvaine.

Fautes d'impression gardées : « Ma douleur m'est toujours présenté » (4e méditation), « les patriarches les prophètes »
(3e). Petites capitales rendues en minuscules.

| Unité | Méditations | Pages | État |
|---|---|---|---|
| 3 | neuvaine de Noël, 1re-9e méditation (considérations) | 56-82 | relue sur l'image (2 déc.) |

Suite : du 25 décembre au 13 janvier, § 5 bis.

## 5 bis. Noël et l'octave de l'Épiphanie (25 déc.-13 janv., demande du 2 déc.)

Branche `claude/meditations-noel-epiphanie`. Le livre donne une méditation datée par jour, du 25 décembre au 13 janvier
(p. 83-141 : Noël, puis « Octave de l'Épiphanie » à partir du 6 janvier), chacune avec ses affections et prières. Pièce
`liguori:meditations-noel-epiphanie`, une section par jour (`## 25 décembre. Naissance de Jésus.`…), titres repris des
pages (non de la table : « Jésus couché sur la paille », 29 déc.) ; entrée de lecture `prog:meditations-noel-epiphanie`
(Lecture › Spirituel, ordre 46, comptée, `quand.dates`), à la suite de `prog:meditations-avent`, sans recouvrement.
Fautes de l'impression gardées : « Ce Dieu si grand mon souverain Seigneur » (26 déc.), guillemet non fermé après
« assis !... » (29 déc.), « par ces mêmes armes » (31 déc., pour « larmes »), « satisfations » (4 janv.), virgule finale « baiser les pieds du
divin Enfant, » (5 janv.) et « offrons-lui notre cœur, » (6 janv.), « il viennent » (6 janv.), virgule finale « de Pazzi, » (9 janv.), « il parlent » (10 janv.), « Ego diligentes me
dogili » (13 janv.). Complet : 20 méditations, du 25 décembre au 13 janvier.

| Unité | Jours | Pages | État |
|---|---|---|---|
| 4 | 25-31 décembre | 83-103 | relue sur l'image (2 déc.) |
| 5 | 1er-7 janvier | 103-124 | relue sur l'image (3 déc.) |
| 6 | 8-13 janvier | 124-141 | relue sur l'image (3 déc.) |

## 6. Tests

`journee.test.ts` : « méditations de l'Avent de saint Alphonse » (une méditation par jour du temporal, dans l'ordre,
avec ses affections, 17 jours en 2026 ; lecture spirituelle comptée, hors de la liste de la journée ; rien du 16 au
24 décembre). `heures.test.ts` : « Lectures du jour » = 5 en Avent, 4 hors Avent. Playwright
`meditations-avent.spec.ts` (clair, sombre, téléphone) ; du 16 au 24 décembre, la méditation de la neuvaine, sans
affections ni texte de `liguori:neuvaine-de-noel`, et rien le 25 ; Avent tardif simulé (Adv2-6 le 16 déc.) : Lecture et Lecture › Spirituel montrent la méditation du
6 décembre, la page s'ouvre sans erreur de console. `unicite.test.ts` passe sur toute l'année 2026-2027.
