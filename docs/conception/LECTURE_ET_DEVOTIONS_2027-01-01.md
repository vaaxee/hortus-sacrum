# Lecture et Dévotions en galerie (1er janvier 2027)

Décision de l'utilisateur du 1er janvier 2027, sur captures de trois directions : « Page Lecture : la deuxième, la galerie. Page
Dévotions : la deuxième, la galerie. Autres lectures du jour : derrière une ligne. » But : ouvrir la page sans y voir une liste
de choses à faire, et garder tout sous la main.

## Lecture (`/lecture`)

1. **Pour aujourd'hui** : l'Évangile du jour, seul, dans une grande arche, avec sa case « Lu ». Cinq jours par an, une gravure de
   Doré y prend la place de l'œuvre habituelle (`ILLUSTRATIONS_2026-12-24.md`).
2. **Autres lectures du jour**, derrière une ligne : méditation (titre et livre), lectures spirituelles du programme, Somme,
   chacune avec sa case. Ouverte d'office au niveau « Tout » ; au niveau « L'essentiel », le titre devient « Si vous voulez lire ».
3. **La pensée du jour** (`PENSEE_DU_JOUR_2027-01-01.md`).
4. **Livres** : le dernier ouvert d'abord, à sa page ; « Tous » mène à la bibliothèque.
5. **Office** : les trois bréviaires. Les heures dites ne s'écrivent que s'il y en a.
6. **Le jour et la messe** : le saint, la messe du dimanche, tout le spirituel ; en avril, les Visites.
7. **Les œuvres de cette page**, derrière une ligne : titre, auteur, date et source de chacune.

Ce qui a changé exprès : le compte « n / N » a quitté la page (il reste sur Aujourd'hui) ; tout étant lu, elle dit seulement
« Lectures du jour faites. ». Le titre de l'article de la Somme se lit sur sa page ; ici, son numéro seul (« Iª q. 1 a. 2 »).

Rien d'autre n'est retiré : mêmes liens, mêmes cases, mêmes coches en base, même suffixe de date.

## Dévotions (`/devotions`)

1. **En ce moment** : les trois dévotions au plus proche jour, en grandes arches.
2. **Un rayon par mois**, pour ce mois-ci et les deux suivants. Une dévotion inscrite pour deux années n'y est qu'une fois.
3. **Toutes les dévotions**, derrière une ligne : chacune avec sa règle, son prochain jour et, commencée, son compte ; une recherche.
4. **Pages explicatives**, puis **Passées, masquées et corbeille**, derrière une ligne, sans changement.
5. **Mon jardin**, l'examen particulier, rejoindre une neuvaine, Mes défunts, le carnet de grâces ; puis ajouter une dévotion et
   reprendre le plan de l'année.
6. **Les œuvres de cette page**.

Sous une arche : le prochain jour, et « 2 sur 9 » dès que la série est commencée. Une série ouverte que l'on n'a pas commencée est
dite « à commencer si vous voulez », dans la liste seulement. Une série interrompue garde son compte, suivi de « à recommencer si
vous voulez », sous son arche et dans la liste ; les jours sans coche ne se disent que sur sa fiche, avec « Recommencer aujourd'hui ».

Le premier vendredi et le premier samedi du mois sont toujours dans les arches, avec leur prochaine date, tant que leur série court.
Les titres perdent leurs abréviations (« S. Joseph » → « saint Joseph ») ; les données et la fiche gardent les leurs. La roue a
quitté cette page : on y va par la pensée du jour, et par l'appui long sur Lecture.

`lib/galerie-devotions.ts` range et nomme ; `etat()` et les règles du plan ne changent pas.

## Les rayons

`lib/design/Rayon.svelte` : des arches à double filet, que l'on fait glisser au téléphone et qui passent à la ligne dès 700 px.
Le titre est du texte, l'image un ornement (`alt` vide) : un lecteur d'écran lit une liste de liens, puis la case. Une image n'est
prise que près de l'écran ; repliées, les autres lectures n'en prennent aucune. Mode église et impression : les titres seuls.

`lib/galerie-lecture.ts` choisit les œuvres avec les règles d'`illustrations.json` : jamais deux fois la même sur la page, ni celle
d'Aujourd'hui (sauf le saint, s'il n'a qu'elle). Testé sur toute l'année dans les trois directions.
