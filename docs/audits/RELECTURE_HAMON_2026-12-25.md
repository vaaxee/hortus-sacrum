# Relecture de Hamon sur les images du livre — 25 décembre 2026

Demande : les fautes de numérisation vues dans la méditation du 24 décembre (« me rites », « :: d'une part> »,
T:Adv4-4, t. I, p. 76 et 77). Portée : `data/recueils/hamon.json`, les trois tomes (scans Google, `vendor/sources/hamon/`).

## Méthode

1. Deux lectures Tesseract neuves de chaque page (300 dpi ; 400 dpi avec `tessdata_best`), comparées au texte livré.
2. Tout écart est classé. Quand les deux lectures neuves s'accordent contre l'ancienne sur un signe parasite, une
   espace, un « œ », un accent, un trait d'union ou un signe de ponctuation, la correction est appliquée **sans avoir
   été vue une à une**. Les autres cas sont tranchés à l'œil sur des planches tirées du scan.
3. Passes finales : mots hors dictionnaire (minuscules et majuscules), lettres isolées, mots coupés ou collés, points
   et virgules impossibles, coupures de fin de ligne, numéros « 1° 2° 3° » perdus, titres de point collés au paragraphe ; tout est vu sur l'image, sauf huit retours à la ligne
   devant « Résolutions et bouquet spirituel ».
4. L'orthographe de l'édition est gardée, coquilles comprises (« conservervant », « tranquilité », « camme ci-dessus »).

**Ce n'est pas une lecture suivie du livre entier.** C'est une comparaison complète des pages, dont les écarts
douteux ont été vus. Une faute commune aux trois lectures et formant un mot français a pu échapper.

## Bilan

| | |
|---|---|
| Décisions tracées | 10 737 (`engine/recueils/relecture/hamon/relecture_25dec/decisions_25dec.tsv`) |
| dont vues sur l'image | 4 869, soit 4 201 « image », 223 de la passe « m » (voir plus bas), 261 « accent-img » (accents), 88 « page » (page relue en entier), 94 « image (table des matières) » et 2 « table des matières » |
| dont accord des deux lectures neuves, règle de mise en page | 5 868 (toutes les autres valeurs de la colonne « preuve ») |
| Titres lus sur les tables des matières | 94 lignes corrigées |
| Méditations retrouvées | 6 : T:Adv3-1, T:Adv3-5, D:01-03, T:Pent01-6, T:Pent12-2, T:Pent13-4 |

Texte rétabli aussi : T:Adv3-0, T:Pent16-6 (collée à la précédente ; remplacée en bloc et lue en entier, t. III, p. 183-186),
T:Quad5-2, et des lignes d'Évangile perdues (D:01-05, T:Epi1-6, T:Epi5-6, T:Epi6-6, T:Quadp1-3, T:Quadp2-6, T:Pasc5-1,
T:Pent05-6, T:Pent24-0). Clé corrigée : la méditation « Recours à Dieu dans les peines » est celle du dix-huitième
dimanche après la Pentecôte (T:Pent18-0), qui manquait. Le doublon de T:Quad5-2 garde son rang, sans clé.

Non tracés un à un : 290 guillemets répétés en tête de ligne (usage typographique de l'édition) et 236 paragraphes
recollés d'une page à l'autre.

Contrôle : 150 lignes du corps tirées au sort (graine 1225, `ech2.py`), comparées à l'image : aucune faute de mot dans
ces lignes. Le texte voisin affiché avec elles montrait encore quelques fautes (« son.âme », « con naissance »,
« nous à aimés ») ; leurs familles ont été cherchées dans tout le recueil et corrigées. Ce tirage est petit : il ne
prouve pas l'absence de fautes.

## Contrôle des accents et du lexique

La première livraison avait introduit de faux accents : une salissure du scan, prise pour un accent par les deux lectures,
donnait « il imité », « traîter », « la montagne » devenue « là montagne ». Les preuves « accent » et « accent-img » étaient
donc moins sûres qu'annoncé. Repris en trois temps, tout écart étant vu en grand sur l'image :

1. les 117 différences d'accent entre l'ancien et le nouveau texte qui changent le sens ou sortent du lexique ;
2. tous les mots des titres, sommaires et corps absents d'un lexique français, les mots coupés, tirets et deux-points
   isolés, accords impossibles ;
3. le texte final contre les deux lectures neuves : mots sur lesquels elles s'accordent contre lui, passages absents,
   apostrophes, « s » nés d'un appel de note (« aime³ » lu « aimes »), fins de paragraphe (`consensus.py`,
   `manques.py`, `apostrophes.py`, `passe_m.py`).

223 corrections (passe « m » de `decisions_25dec.tsv`) : 45 accents, 54 ponctuations finales, 13 lettres perdues au bord
d'une ligne, 5 passages, 106 autres mots (« limiter » pour « l'imiter », « l'vil » pour « l'œil »). Trois lignes
que la relecture avait perdues sont remises : deux dans T:Pent11-1, une dans T:Pent16-3. « Béelzébuth » est imprimé ainsi
aux cinq endroits : gardé. 96 formes fautives sont imprimées telles quelles et gardées (`restes_25dec.txt`).

## Notes et évangiles remis à leur place

La première livraison avait retiré du corps des notes de bas de page que l'ancienne reconnaissance y avait mêlées, sans
les remettre toutes sous « ### Notes ». Comparaison refaite entre l'ancien texte et le nouveau (`perdus.py`, puis ligne
à ligne avec les bas de page) ; chaque note a été lue sur l'image.

| | |
|---|---|
| Notes remises dans les « Notes » de leur méditation | 199 |
| Déjà présentes | 8 |
| Notes tronquées ou abîmées complétées sur l'image | 12 |
| Notes des mêmes pages que le recueil n'avait jamais eues, ajoutées | 56 |
| Illisibles | 0 (deux ont un signe usé : `restes_25dec.txt`) |

Une note va à la méditation qui porte son appel ; en bas d'une page où commence une méditation, c'est souvent la
précédente. Elle prend le numéro suivant de la section, et non celui de la page.

Trois évangiles du lendemain avaient aussi disparu ; ils sont remis, d'après l'image, à la fin de la méditation qui les
précède, comme les autres évangiles du recueil (`evangiles.tsv`) : 1er janvier (fin de D:12-31), vendredi de Pâques (fin
de T:Pasc0-4), dimanche de la Trinité (fin de T:Pasc7-6). Ils ne sont donc pas dans l'entrée du jour même.

## Avis de l'auteur retirés du corps

Ces avis renvoient à la disposition des volumes, non à la méditation où l'ancien découpage les avait laissés. Texte lu
sur l'image :

- fin de T:Quad4-6 (t. I, vue 432) : « SAINTS DONT LES FÊTES, PLACÉES A JOURS FIXES, NE SUIVENT PAS LE COURS VARIABLE DE
  LA LITURGIE. — 30 NOVEMBRE. SAINT ANDRÉ, APOTRE. Voyez les Méditations des saints du troisième volume, où nous avons
  placé la Méditation sur cet apôtre, parce que souvent sa fête se trouve avant le premier dimanche de l'Avent. »
- fin de D:01-29 (t. I, vue 457) : « 2 FÉVRIER. LA PURIFICATION DE MARIE ET LA PRÉSENTATION DE N. S. Voyez les
  Méditations ci-dessus, p. 205 et suivantes »
- fin de D:09-29 (t. III, vue 406) : « OCTOBRE. La liturgie romaine consacrant à la sainte Vierge le premier dimanche de
  ce mois sous le titre de NOTRE-DAME DU ROSAIRE ; le second sous le titre de LA MATERNITÉ DIVINE DE MARIE ; le troisième
  sous le titre de SA PURETÉ ; le quatrième sous le titre du PATRONAGE DE LA SAINTE VIERGE, nous placerons ici les
  Méditations sur ces QUATRE sujets. »
- fin de T:Pent24-6 (t. III, vue 375) : « [N]OTA. — Les Méditations pour remplir les semaines qui restent jusqu'à l'Avent
  doivent se prendre : 1° dans les dernières semaines après l'Épiphanie, tome Ier ; 2° dans les Méditations omises aux
  jours de fête des Saints, parce que la méditation sur la fête a pris la place de la méditation courante. » (le N est
  effacé sur le scan)

## Corrections de l'utilisateur

Elles sont attachées au rang de l'entrée (`recueils-perso.ts`, `avecSurcharges`). Les 437 rangs sont donc inchangés et
les six méditations retrouvées sont à la fin du fichier ; l'app les trouve par leur clé.

## Reste

- `restes_25dec.txt` : lettres coupées ou usées rétablies d'après leur forme, passages douteux laissés.
- **Notes latines** — **fait le 26 déc.** : `NOTES_HAMON_2026-12-26.md`. État au 25 déc. : les notes héritées de l'ancienne reconnaissance n'ont pas été relues, sauf celles de `notes.tsv` ;
  elles gardent des fautes. Environ 800 notes du livre ne sont pas dans le recueil et n'y ont jamais été.
- Le champ `table` (non affiché) garde l'ancienne reconnaissance.
