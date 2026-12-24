# Illustrations anciennes (24 décembre 2026)

Demande de l'utilisateur : « ce serait bien d'avoir plus d'illustrations, sur les cartes et sur l'appli en général ».

## Décisions (24 déc., sur pièces)

- **Style** : les trois, gravures, tableaux et enluminures (68, 34 et 30 œuvres livrées).
- **Où** : cartes de communion ; écran d'accueil et Aujourd'hui ; pages de prière et méditation ; saint, mois et calendrier.
- **Discrétion** : une image par page, en tête, jamais au milieu du texte.

## Règles tenues

- **Provenance** : œuvres du domaine public, diffusées comme telles par le Cleveland Museum of Art (CC0) et l'Art Institute of
  Chicago. Aucune image générée. Auteur, date et numéro d'inventaire viennent de la notice du musée, jamais de mémoire.
- **Exactitude** : un saint n'a d'image que si une œuvre le montre lui, d'après sa notice. Les homonymes sont testés (S. Thomas de
  Cantorbéry n'a pas l'image de l'Apôtre). Écartées : deux gravures de Beham où le nom gravé contredit la notice.
- **Convenance** : nus inutiles écartés (« ange gardien » de Barbari, Flagellation de Dürer de 1512).
- **Crédit** : titre, auteur et date sous chaque image, avec un lien vers la notice. Liste entière dans
  `docs/notes_sources/illustrations.md`.
- Les images ne changent **ni la liste du jour ni aucun texte** : elles ne passent pas par `journee()`.

## Données et calcul

`data/programme/illustrations.json`, lu par `app/src/lib/illustrations.ts` (fonctions pures, conditions `Quand` du programme) :

1. `fetes` : la première règle qui vaut (nom de l'office) donne les sujets ;
2. sinon `temps` (Avent, Noël, Épiphanie, Carême, Passion, temps pascal) ;
3. sinon `semaine`, avec les mêmes dévotions que `cycles.json`.

`mois` et `pages` donnent les sujets propres à un mois ou à une pratique ; le chapelet suit les mystères du jour. Quand un sujet a
plusieurs œuvres, elles passent à tour de rôle selon la date : même date, même image. Les différentes pages d'un même jour sont
décalées, pour ne pas montrer la même.

| Écran | Image |
|---|---|
| Écran d'accueil | celle du jour ; Velázquez et sa gravure restent au choix dans Profil › Apparence |
| Aujourd'hui | le jour, dans l'arche |
| Pratique | ses sujets propres, sinon le jour |
| Méditation | le mois si le livre du mois est lu, sinon le jour |
| Saint | le saint ou la fête, sinon aucune |
| Calendrier, dévotion du mois | le mois (une autre chaque année s'il y en a plusieurs) |
| Cartes de communion | le jour, sur les deux vantaux ; les jours du Saint-Sacrement, les retables de Rubens et de Lombardo |

## Présentation

`Illustration.svelte` : niche en plein cintre à filet d'or (cadre droit pour une œuvre en largeur). Les gravures sont livrées en gris et
teintées par CSS (`--hs-gravure-encre`, `--hs-gravure-papier`) : rubis ou outremer, toujours sur papier clair, car une encre claire
sur fond sombre donnerait un négatif. Masquées en mode église et à l'impression ; si le fichier manque, la niche disparaît.

## Hors ligne

11 Mo, hors du préchargement de l'app : téléchargés en arrière-plan avec les recueils, et gardés d'une version à l'autre. Une image
refaite doit donc **changer de nom** (`id`), sinon les appareils gardent l'ancienne.

## Ajouter une œuvre

Une entrée dans `oeuvres` (notice, `fichier`, `recadrage` en % : gauche, haut, droite, bas), puis
`python engine/illustrations/construire.py`, qui télécharge, recadre, réduit et écrit les dimensions.

## Manques

Pas d'œuvre du Sacré-Cœur proprement dit (le Christ de douleurs en tient lieu), et beaucoup de saints sans image : `A_FOURNIR.md`.
