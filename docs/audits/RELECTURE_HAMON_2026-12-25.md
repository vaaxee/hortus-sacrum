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
| Décisions tracées | 10 244 (`engine/recueils/relecture/hamon/relecture_25dec/decisions_25dec.tsv`) |
| dont vues sur l'image | 4 376 (« image », « accent-img », « page », tables des matières) |
| dont accord des deux lectures neuves, règle de mise en page | 5 868 |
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

## Corrections de l'utilisateur

Elles sont attachées au rang de l'entrée (`recueils-perso.ts`, `avecSurcharges`). Les 437 rangs sont donc inchangés et
les six méditations retrouvées sont à la fin du fichier ; l'app les trouve par leur clé.

## Reste

- `restes_25dec.txt` : lettres coupées ou usées rétablies d'après leur forme, passages douteux laissés.
- **Notes latines** : les sections « Notes » viennent de l'ancienne reconnaissance et n'ont pas été relues, sauf celles
  de `notes.tsv`. Des notes manquent encore.
- Le champ `table` (non affiché) garde l'ancienne reconnaissance.
