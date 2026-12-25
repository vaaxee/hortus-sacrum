# Le texte au téléphone : fer à gauche (25 décembre 2026)

Point m4 de l'audit du 24 décembre. Mesures sous Chromium, écran de 390 px, sur la prière du matin (13 janvier 2027) et une
question de doctrine, hors versets et paragraphes à retours de ligne. Un blanc est l'espace la plus large d'une ligne,
rapportée à l'espace normale de la police. Tailles : normale (16 px), agrandie de 30 %, agrandie de 50 %.

| Texte français | Lignes à blanc double ou plus (100 / 130 / 150 %) | Plus grand blanc | Bord droit, creux médian | Lignes finies par une coupure |
|---|---|---|---|---|
| Avant : justifié, césuré | 26 / 41 / 49 % | 10 / 18 / 30 × | 0 | 22 % |
| Justifié, césure plus libre (5/2/2) | 26 / 41 / 49 % | 10 / 18 / 30 × | 0 | 22 % |
| Justifié, sans césure | 45 / 60 / 64 % | 14 / 22 / 30 × | 0 | 0 |
| Fer à gauche, césure automatique | 0 | 1 × | 5 / 6 / 7 % | 21 % |
| **Fer à gauche, césure 8/3/4 (retenu)** | **0** | **1 ×** | **6 / 8 / 9 %** | **10 %** |
| Fer à gauche, sans césure | 0 | 1 × | 7 / 9 / 10 % | 0 |

- **Retenu** : au-dessous de 700 px à l'écran, fer à gauche ; on ne coupe que les mots de huit lettres au moins, trois
  avant et quatre après. Deux fois moins de coupures qu'en césure automatique, pour un bord à peine plus creusé.
- **Inchangé** : page large (700 px et plus) et impression, toujours justifiées.
- **Où** : `--hs-appui` dans `tokens.css`. Une page qui compose un texte suivi écrit `text-align: var(--hs-appui)`, jamais
  `justify` (seul le livret à imprimer le garde).
- **Latin** : `rendreLecture()` (`markup.ts`) marque `lang="la"` les paragraphes tout latins des recueils, de Guéranger, des
  leçons et des cartes, comme c'était déjà fait pour les prières. Environ 2 800 paragraphes étaient coupés comme du
  français. Une citation latine dans une phrase française reste coupée en français. Aucune coupure n'est écrite dans les
  textes : tout se fait à l'affichage.
- **Limites** : un navigateur qui ignore `hyphenate-limit-chars` donne le fer à gauche à césure automatique ; un appareil
  sans dictionnaire latin ne coupe pas le latin, ce qui ne creuse plus de blancs. Non vérifié sur un iPhone.
