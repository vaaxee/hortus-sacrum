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

## Les rayons

`lib/design/Rayon.svelte` : des arches à double filet, que l'on fait glisser au téléphone et qui passent à la ligne dès 700 px.
Le titre est du texte, l'image un ornement (`alt` vide) : un lecteur d'écran lit une liste de liens, puis la case. Une image n'est
prise que près de l'écran ; repliées, les autres lectures n'en prennent aucune. Mode église et impression : les titres seuls.

`lib/galerie-lecture.ts` choisit les œuvres avec les règles d'`illustrations.json` : jamais deux fois la même sur la page, ni celle
d'Aujourd'hui (sauf le saint, s'il n'a qu'elle). Testé sur toute l'année dans les trois directions.
