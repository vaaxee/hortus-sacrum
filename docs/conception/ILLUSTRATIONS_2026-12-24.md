# Illustrations anciennes (24 décembre 2026)

Demande de l'utilisateur : « ce serait bien d'avoir plus d'illustrations, sur les cartes et sur l'appli en général ».

## Décisions (24 déc., sur pièces)

- **Style** : d'abord les trois, gravures, tableaux et enluminures. **Amendé le même jour, sur pièces** : « ne pas utiliser les
  illustrations bichromiques, genre en noir et blanc ou en rouge et blanc, parce qu'on voit rien. Le but, c'est de mettre de la
  couleur ». Donc **des œuvres en couleur seulement**. Retirées : les 68 gravures, et 15 peintures ou enluminures presque sans couleur
  ou trop sombres en petit. Ajoutées : 182. Total : 231 (124 tableaux, 107 enluminures).
- **Où** : cartes de communion ; écran d'accueil et Aujourd'hui ; pages de prière et méditation ; saint, mois et calendrier.
- **Discrétion** : une image par page, en tête, jamais au milieu du texte.

## Règles tenues

- **Provenance** : œuvres du domaine public, diffusées comme telles par le Cleveland Museum of Art, l'Art Institute of
  Chicago, la National Gallery of Art de Washington et le J. Paul Getty Museum (CC0). Aucune image générée. Auteur, date et numéro d'inventaire viennent de la notice du musée, jamais de mémoire.
- **Exactitude** : un saint n'a d'image que si une œuvre le montre lui, d'après sa notice. Les homonymes sont testés (S. Thomas de
  Cantorbéry a la sienne, jamais celle de l'Apôtre).
- **Convenance** : nus inutiles écartés.
- **Lisibilité** : l'image se voit en petit ; les feuillets de manuscrit sont donc cadrés sur la miniature, et les panneaux étroits sur
  les figures. `construire.py` mesure la couleur de chaque fichier (`couleur`), et un test refuse toute œuvre sans couleur.
- **Crédit** : titre, auteur et date sous chaque image, avec un lien vers la notice. Liste entière dans
  `docs/notes_sources/illustrations.md`.
- Les images ne changent **ni la liste du jour ni aucun texte** : elles ne passent pas par `journee()`.

## Données et calcul

`data/programme/illustrations.json`, lu par `app/src/lib/illustrations.ts` (fonctions pures, conditions `Quand` du programme) :

1. `fetes` : la première règle qui vaut (nom de l'office) donne les sujets ;
2. sinon `temps` (Avent, Noël, Épiphanie, Septuagésime, Carême dès le mercredi des Cendres, Passion, temps pascal) ;
3. sinon `semaine`, avec les mêmes dévotions que `cycles.json`.

`mois` et `pages` donnent les sujets propres à un mois ou à une pratique ; le chapelet suit les mystères du jour. Quand un sujet a
plusieurs œuvres, elles passent à tour de rôle selon la date : même date, même image. Les différentes pages d'un même jour sont
décalées, pour ne pas montrer la même.

| Écran | Image |
|---|---|
| Écran d'accueil | celle du jour ; Velázquez reste au choix dans Profil › Apparence (sa « gravure à l'or », en deux tons, est retirée : qui l'avait choisie retrouve l'œuvre du jour) |
| Aujourd'hui | le jour, dans l'arche |
| Pratique | ses sujets propres, sinon le jour |
| Méditation | le mois si le livre du mois est lu, sinon le jour |
| Saint | le saint ou la fête, sinon aucune |
| Calendrier, dévotion du mois | le mois (une autre chaque année s'il y en a plusieurs) |
| Cartes de communion | le jour, sur les deux vantaux ; les jours du Saint-Sacrement, les retables de Rubens et de Lombardo |

## Présentation

`Illustration.svelte` : niche en plein cintre à filet d'or (cadre droit pour une œuvre en largeur), dans ses couleurs, de jour comme de nuit. Masquées en mode église et à l'impression ; si le fichier manque, la niche disparaît.

## Hors ligne

13 Mo, hors du préchargement de l'app : téléchargés en arrière-plan avec les recueils, et gardés d'une version à l'autre. Une image
refaite doit donc **changer de nom** (`id`), sinon les appareils gardent l'ancienne. Celles qui ne sont plus livrées sont effacées
de l'appareil au téléchargement suivant.

## Ajouter une œuvre

Une entrée dans `oeuvres` (notice, `fichier`, `recadrage` en % : gauche, haut, droite, bas), puis
`python engine/illustrations/construire.py`, qui télécharge, recadre, réduit, et écrit les dimensions et la
mesure de la couleur. Les serveurs de Washington et du Getty donnent directement le détail voulu (`pct:` dans `fichier`).

## Manques

Le Sacré-Cœur est montré par l'« Adoration des cinq plaies » de Simon Bening, avec le Cœur au centre. S. Eustache a perdu sa
gravure sans remplaçante en couleur, et beaucoup de saints n'ont pas d'image : `A_FOURNIR.md`.
