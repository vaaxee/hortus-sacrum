# Arche d'Aujourd'hui à la couleur du jour (24 décembre 2026)

Décision de l'utilisateur du 24 décembre 2026, après l'audit de l'interface : l'arche à la couleur du jour, l'œuvre remplit
l'arche, les cartes de communion juste sous l'arche, côte à côte, avec une vignette. Les animations viendront à part.

## Couleur

`jour.couleur` (calendrier) donne le fond, posé par `data-couleur` sur `Arche.svelte` ; valeurs dans `lib/design/tokens.css`, les mêmes
dans les deux directions. Boutons, liens et cases gardent l'accent de la direction (rubis ou cobalt). La couleur est aussi écrite, après
le rang. L'arche du mois (Calendrier) garde le rubis ou l'outremer.

| Couleur | Fond | Encre | Encre douce | Nom de fête, jeûne |
| --- | --- | --- | --- | --- |
| violet | `#43335f` | 10,0 | 8,2 | 7,8 |
| vert | `#28492f` | 9,0 | 7,4 | 7,1 |
| rouge | `#7a1f2b` | 9,1 | 7,5 | 7,2 |
| rose | `#83425f` | 6,4 | 5,3 | 5,1 |
| noir | `#1d1718` | 15,8 | 13,0 | 12,4 |
| blanc, jour | `#fffdf8` | 14,8 (grecque 16,7) | 7,2 (7,3) | 8,9 (13,0) |
| blanc, nuit | `#e3d8c3` | 10,7 (12,0) | 5,2 (5,2) | 6,4 (9,4) |

Contrastes calculés selon WCAG ; tout texte dépasse 4,5. Le blanc est un ivoire, avec le nom des fêtes en rubis (latine) ou en outremer (grecque) ; la nuit, il est baissé pour ne pas
éblouir. Depuis le 28 décembre 2026, le second filet d'or et les pièces d'angle ne viennent plus du blanc mais du rang
(`SOLENNITE_2026-12-28.md`).

## Œuvre

`Illustration pleine` : bord à bord dans le plein cintre, au rapport 1/1,02, un filet d'or au pied, le crédit dessous. Le point gardé est
`centre`. Les 231 œuvres ont été regardées sur des planches : quand l'arche couperait une tête, une croix ou le sujet, l'œuvre porte
`niche` dans `illustrations.json` et garde sa petite niche entière (43 œuvres, environ un jour sur cinq). Seuls des fonds, des
auréoles ou des figures secondaires entières peuvent sortir du cadre.

## Ordre de l'écran

Date, temps, arche, cartes de communion, fêtes personnelles, introït, jaculatoire, bilan, puis la liste. Le lien vers l'examen
particulier est passé sous la liste. Sur un Pixel 7, le 24 décembre, la première case passe de 1 297 à 1 148 px du haut.
Les vignettes sont celles des cartes elles-mêmes ; les jours du Saint-Sacrement, leur retable.

Le jour suit `lib/jour.ts` : à minuit, la couleur, l'œuvre et les vignettes changent avec la liste.
