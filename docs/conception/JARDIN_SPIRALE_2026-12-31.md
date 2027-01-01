# Le jardin en spirale (mission 2)

**État : plan accepté ; codé (§ 6), lectures des trois tours choisies (§ 5).**

## 1. Décidé par l'utilisateur

- Un tour dure trois ans, un an par voie : se purifier, s'éclairer, s'unir à Dieu. Chaque tour diffère du précédent (spirale, non cercle).
- La consécration de Montfort est l'axe : reçue tôt, renouvelée plus profondément chaque année, jamais la dernière marche.
- L'année suivante s'ouvre par le geste de la personne, quand elle renouvelle. Une année manquée ne retire rien : le jardin attend.
- L'année du jardin commence à la date personnelle de consécration. Avant, on peut entrer : le jardin commence par la préparation.
- Contenu : le dessin, les textes de la consécration, une lecture ancienne par mois, facultative. Rien de plus dans Aujourd'hui.

## 2. Choisi (réponse relayée par la session principale)

1. Style : le cloître. Le jardin à la française est écarté.
2. Noms des tours : « planté », « croître et fleurir », « porter son fruit », mots de Montfort.
3. Accord pour coder, le premier tour d'abord.

## 3. Règles du jardin

| Tour | Années | Voies, dans l'ordre |
| --- | --- | --- |
| 1 | 1 à 3 | se purifier (lis), s'éclairer (soucis), s'unir (roses) |
| 2 | 4 à 6 | les mêmes, un degré plus haut |
| 3 | 7 à 9 | les mêmes ; un seul fruit dans l'arbre, Jésus |

- Après neuf ans, le jardin est entier et continue : on « goûte et conserve son fruit ». Pas de dernière marche.
- Dans une année, les fleurs poussent avec les mois écoulés (12 au plus). Aucune prière n'est comptée.
- Au bout de l'année, le jardin attend le geste. Il est possible à partir de l'anniversaire, ou plus tard, une fois par année de jardin, et peut être annulé.
- L'app ne fait et ne présume jamais une consécration. Aucun retard ni manque n'est affiché.
- Un symbole de croissance, jamais une mesure de l'âme ni de l'âge : la page le dit.

## 4. Sources

Passages contrôlés sur l'image de la page imprimée :

| Appui | Référence |
| --- | --- |
| L'arbre « plantée », « croître et fleurir », « porte son fruit », « goûte et conserve son fruit » | Montfort, *Le Secret de Marie dévoilé à l'âme pieuse*, Saint-Hyacinthe/Montréal, « Arbre de vie », p. 35-38 (archive.org `cihm_35708`) |
| Renouvellement annuel, « Tuus totus ego sum » | Montfort, *Traité de la vraie dévotion*, Gaume, 1843, p. 181 |
| Trois degrés vers Dieu ; médiatrice d'intercession, médiateur de rédemption | *ibid.*, p. 65 |
| « de vertus en vertus, de grâces en grâces, de lumières en lumières » | *ibid.*, p. 90 |
| Chemin vers l'union | *ibid.*, p. 114 |
| Marie, arbre de vie, dont le fruit est Jésus-Christ | *ibid.*, p. 172 |
| Les trois voies, étapes d'une même voie | Tanquerey, *Précis de théologie ascétique et mystique*, Desclée, 1923-1924, n° 340-343 et 619, p. 228-229 et 398 |
| Le Cycle recommence sans perdre sa fraîcheur | Guéranger, *L'Année liturgique*, L'Avent, préface générale, Oudin, 1911, p. xxvj |
| L'âme comme jardin | Sainte Thérèse, *Vie*, ch. XI, trad. Bouix, Gabalda, 1920, p. 100-101 |

Ce qui n'est **pas** établi, à dire tel quel dans l'app :

- aucun livre consulté ne fixe trois ans ni neuf ans ; l'union des voies, des années et de l'arbre est une composition de l'app ;
- « recevoir, imiter, s'offrir » n'a pas été trouvé dans cet ordre ;
- les fleurs de chaque voie sont un choix de l'app ;
- l'édition du *Secret de Marie* n'est pas datée. Elle porte « Imprimatur, † Eduardus Car., Arch. Marianopolitanus » (lu sur
  l'image) : Mgr Édouard-Charles Fabre, archevêque de Montréal. Montfort y est dit bienheureux : donc entre 1888 et 1896 (déduit).

À vérifier au passage : `data/prieres/sources.json` donne `montfort:preparation-consecration` aux p. 200-204, alors que le renouvellement est imprimé p. 181.

## 5. Lectures

Douze par an, une par mois, 3 à 9 minutes, à ouvrir soi-même. Premier tour : Hamon, déjà livré. Numéros = index dans `data/recueils/hamon.json` (`entrees`) ; l'app les retrouve par tome, page et titre (`data/programme/jardin.json`).

- Se purifier : 302, 303, 307, 326, 336, 338, 339, 343, 344, 346, 357, 394.
- S'éclairer : 289, 14, 15, 437, 239, 246, 250, 256, 258, 329, 383, 392.
- S'unir : 349, 359, 360, 361, 365, 253, 204, 24, 229, 227, 375, 376.

Tour 2 (Hamon, 3 à 6 minutes) :

- Se purifier : 108, 109, 120, 121, 122, 127, 128, 129, 130, 105, 345, 347.
- S'éclairer : 46, 47, 45, 50, 51, 180, 182, 113, 78, 79, 80, 96.
- S'unir : 49, 52, 185, 170, 188, 189, 366, 368, 371, 257, 264, 378.

Tour 3 (Chaignon, 4 à 9 minutes ; index dans `data/recueils/chaignon.json`). Son « parcours » passe lui-même du péché à l'imitation de Jésus-Christ, puis au ciel :

- Se purifier : 21, 22, 24, 25, 28, 31, 229, 42, 43, 44, 45, 47.
- S'éclairer : 49, 50, 55, 56, 57, 59, 62, 63, 74, 75, 77, 79.
- S'unir : 7, 8, 234, 53, 69, 70, 80, 90, 91, 95, 239, 92.

Écartés : textes qui renvoient à la fête ou à l'évangile du jour, renvois à la méditation de la veille, pages mal numérotées. Relecture entière : `docs/audits/LECTURES_JARDIN_2027-01-01.md`.

## 6. Réalisé (1er janvier 2027)

- **Page** `/jardin`, depuis Dévotions et Profil › Moi (`app/src/routes/jardin/+page.svelte`). Trois états : le seuil, la
  préparation, le jardin. Un jour choisi et passé ne consacre personne : l'app attend le geste.
- **Carnet** `meta['jardin']` (`app/src/lib/jardin.ts`), de la même forme que « Vos réponses » et réuni par la même fonction
  entre appareils : `date`, `prevue`, `renouvelee:AAAA`, `preparation`. Aucune table nouvelle, ni ici ni au serveur. Annuler
  garde la date du geste, pour l'emporter sur un autre appareil.
- **Écart avec le plan** : la date n'est pas une fête du Profil. Une fête personnelle s'affiche d'elle-même dans Aujourd'hui et
  dans les rappels ; le jardin doit en rester absent. Une consécration à Marie déjà notée au Profil est proposée, jamais reprise d'office.
- **Calcul** : `etatDuJardin(carnet, jour)`, pur, hors de `journee()`. Un renouvellement compte pour le dernier anniversaire : un
  seul par an, même en retard. Le 29 février passe au 1er mars des années communes.
- **33 jours** : `pratiquesDuJardin()` donne aux deux pratiques existantes la date de la personne, avec les règles existantes
  (`consecutifs`, `avant_fete`, `fixe`) ; rien n'est écrit en base. `lirePratiques()` remplace `db.pratiques.toArray()` partout où
  l'on montre des pratiques. Gardent leurs jours : une pratique modifiée ou masquée, une série passée ou déjà cochée. Une case de
  la page retire la préparation d'Aujourd'hui. À une date choisie ici, ces deux pratiques paraissent quel que soit le temps
  choisi, même « quatre prières » ou « L'essentiel » (`planEcarte`, choix.ts).
- **Dessin** : `app/src/lib/design/jardin-dessin.ts` et `jardin.css`, immobile, jour et nuit. Il sait déjà dessiner les neuf ans.
- **Lectures** : `data/programme/jardin.json`, renvois vers Hamon et Chaignon (tome, page, titre) ; aucun texte recopié.
- **Tests** : `jardin.test.ts`, `tests/e2e/jardin.spec.ts`.

## 7. Ce que cela ajoute et enlève

- Accueil et Aujourd'hui : aucune ligne nouvelle, 0 minute par jour.
- Dévotions et Profil : une entrée « Mon jardin ».
- Environ 5 minutes par mois, facultatives ; un geste par an.
- Enlève : les 33 jours à date fixe, seulement pour qui a donné sa date.
