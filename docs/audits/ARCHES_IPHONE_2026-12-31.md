# Arches coupées sur iPhone — 31 décembre 2026

## Constat

Sur l'iPhone de l'utilisateur (393 × 852 points, accueil, latine sombre), le filet d'or de l'arche existait en haut et à
gauche, et manquait à droite et en bas ; l'image touchait le bord droit.

## Cause, prouvée sous WebKit

`Illustration.svelte` posait dans la niche (rapport donné par `aspect-ratio`, marge et filet compris dans la mesure) une œuvre en
`height: 100%`. Chrome compte ces 100 % sur le dedans de la niche ; WebKit, le moteur de Safari, sur son dehors, marge et filet
compris. L'œuvre était donc trop haute, étirait la niche, et le rapport de celle-ci l'élargissait à son tour. L'accueil
(`overflow: hidden`) coupait le surplus. La largeur `sizes` de l'image, d'abord soupçonnée, n'y est pour rien : des pages
sans `sizes` débordaient aussi.

| Écran, 393 × 852, WebKit | Avant | Après (égal à Chrome) |
|---|---|---|
| Accueil, latine | 263,1 × 360,8 dans 255,6 | 255,6 × 340,8 |
| Accueil, grecque (œuvre en largeur) | 337,6 × 274,7 dans 255,6 : 82 points coupés à droite | 255,6 × 167 |
| Aujourd'hui, latine | 356,2 × 368,7 dans 351 | 351 × 358 |
| Aujourd'hui, grecque | 330 × 398,7 : 63 points trop haut | 330 × 335,4 |
| Mois, niche simple | 199,5 × 276 dans 192 | 192 × 256 |

L'accueil réglé sur le tableau de Velázquez avait la même construction : le bas du tableau et son filet étaient coupés.

## Correction

La niche est une grille d'une case, l'œuvre la remplit sans hauteur en pourcentage ; `min-width` et `min-height` à zéro. De même pour
le cadre du tableau dans `Accueil.svelte`. **Règle à garder** : dans une boîte à `aspect-ratio` qui a une marge ou un filet, pas
d'enfant en `height: 100%`.

Les deux chérubins de part et d'autre de l'arche de l'accueil sont retirés (demande de l'utilisateur) ; les autres pages ne changent pas.

## Vérifié

- WebKitGTK 2.52.6 (paquet `webkit2gtk-driver` d'Ubuntu, piloté par `WebKitWebDriver`) : 19 écrans, trois directions, jour et
  nuit, 15 tailles du SE au Pro Max (écran entier, écran raccourci par les barres du navigateur, paysage, texte à 150 %), plus la
  première ouverture et le tableau. Aucun défaut après ; sur les mêmes écrans, avant, presque toutes les niches débordaient.
- `app/tests/e2e/arches-iphone.spec.ts` : mêmes mesures sous Chrome, et la cause elle-même (hauteur en pourcentage), que Chrome ne
  montre pas à l'œil. L'essai échoue sur l'ancienne version.

## Non vérifié

Un vrai iPhone. WebKitGTK partage le moteur de mise en page de Safari, pas ses barres, ni la zone sûre de l'encoche, ni le mode
« app installée » lui-même, dont seule la hauteur d'écran a été reproduite.
