# Lecture, Dévotions et Prières en galerie (1er et 2 janvier 2027)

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

## Prières (`/prieres`)

Demande de l'utilisateur du 2 janvier 2027, sur une capture du téléphone : « pareil pour la page "prière" faudrait faire comme pour
les pages lectures et dévotions ». La page s'ouvrait sur trois filtres, deux rangées de pastilles et la liste de toutes les parties.

1. **La recherche**, seule. La toucher montre Toutes, Favoris, Mes ajouts et, derrière une ligne, les thèmes et les types. Une
   recherche ou un filtre remplace la galerie par sa liste ; « Fermer la recherche » la ramène.
2. **Pour ce moment** : trois prières au plus, par une règle fixe (`pourCeMoment`) : l'heure ; la fête, sinon l'objet du jour de la
   semaine ; le temps liturgique qui a sa fin (Carême, Passion, temps pascal), sinon l'objet du mois (`cycles.json`). Sous chacune,
   ce qui la fait venir. Ni case ni compte. Aucune n'est au programme, donc aucune n'est déjà sur Aujourd'hui (testé).
3. **Vos prières** : favoris, dernières ouvertes, ajouts, neuf arches au plus ; rien si elles sont vides. Les dernières ouvertes
   restent sur l'appareil (`lib/prieres-vues.ts`), et ne se montrent pas à un autre compte.
4. **Dix portes** en trois rayons : « Au fil des jours », « Vers qui se tourner », « Pour qui prier ». Une porte (`?porte=…`) est une
   recherche toute faite, par parties, dimensions relues, type ou mots du titre (`RAYONS`, `lib/galerie-prieres.ts`) : pas un second
   classement. Une dimension seulement devinée n'ouvre aucune porte. Chaque porte garde toujours la même œuvre : on la reconnaît.
5. **Toutes les prières**, derrière une ligne : chaque partie, avec son nombre, lu dans la base.
6. L'examen particulier, ajouter une prière, **les œuvres de cette page**.

Dans les listes, la source se lit sous le titre et non plus dans un cartouche : au téléphone, un nom d'ouvrage un peu long écrasait le
titre sur une colonne d'un mot. L'usage y tient en deux lignes ; il est entier sur la fiche.

La bibliothèque entière (6 Mo) n'est lue que pour une liste. Première arche à l'écran, téléphone ralenti quatre fois : environ 1 s,
contre 3,4 s pour la liste d'avant.

## Les rayons

`lib/design/Rayon.svelte` : des arches à double filet, que l'on fait glisser au téléphone et qui passent à la ligne dès 700 px.
Le titre est du texte, l'image un ornement (`alt` vide) : un lecteur d'écran lit une liste de liens, puis la case. Une image n'est
prise que près de l'écran ; repliées, les autres lectures n'en prennent aucune. Mode église et impression : les titres seuls.

`lib/galerie-lecture.ts` choisit les œuvres avec les règles d'`illustrations.json` : jamais deux fois la même sur la page, ni celle
d'Aujourd'hui (sauf le saint, s'il n'a qu'elle). Testé sur toute l'année dans les trois directions.
