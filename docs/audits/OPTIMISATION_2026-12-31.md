# Optimisation : mesures (à partir du 31 décembre 2026)

## 1. Premier écran sans attendre toutes les prières

Cause : `sources.json` (1 126 textes, 8,5 Mo, 2,1 Mo compressé) était lu en entier avant le premier écran, alors que la journée ne
peut montrer qu'environ un cinquième de ces textes. À chaque correction d'un seul texte, il était aussi relu en entier par tous les
appareils.

Mesuré sur Chromium, appareil neuf, serveur local compressé (brotli 5), ligne de 1,6 Mbit/s et 150 ms, deux passes alternées,
jusqu'au bouton « Commencer » :

| | Avant (684b5de) | Après |
|---|---|---|
| Accueil prêt | 23,8 et 23,2 s | 14,1 et 14,1 s |
| Téléchargé avant l'accueil | 3,85 Mo | 2,11 Mo |
| Relu pour une correction | 2,1 Mo | le lot du texte : 0,04 à 0,64 Mo |

Aucun texte n'a changé. Chaque texte est dans un lot et un seul, la liste garde l'ordre du fichier, et la journée calculée avec le seul lot
« jour » est la même (un jour sur trois de 2026-2027 et de 2027-2028, `programme/lots.test.ts`). Appareil connecté : la synchronisation
attend tous les textes ; réseau coupé entre les deux temps, tout reprend au retour (`sync.test.ts`).

## 2. Images : laissées telles quelles

Échantillon de 60 images sur 1 074, recomprimées : WebP 75 à 85 ne gagne rien ou alourdit ; AVIF 60, environ 5 à 7 % ; AVIF 50, 27 à 36 %, mais
la ressemblance (SSIM) tombe à 0,87 dans les pires cas. Elles sont déjà au bon réglage : aucune n'est refaite.

## 3. Calendrier sans le martyrologe

Le martyrologe faisait 85 % des fichiers du calendrier, et ses éloges se répétaient d'une année à l'autre. Ils sont maintenant rangés à
part, un fichier par mois, chaque éloge écrit une fois ; `jourDu` les remet à leur place. Même méthode de mesure, deux passes :

| | Avant (textes en deux temps) | Après |
|---|---|---|
| Accueil prêt | 14,1 et 13,6 s | 10,6 et 10,6 s |
| Téléchargé avant l'accueil | 2,2 et 2,05 Mo | 1,55 Mo |
| Une année (compressée) | 0,39 Mo | 0,05 Mo, et 0,03 Mo par mois d'éloges |
| Six années (non compressées) | 11,1 Mo | 4,5 Mo |

Chaque jour des six années est relu mot pour mot contre `data/calendar` (`calendrier.test.ts`).
