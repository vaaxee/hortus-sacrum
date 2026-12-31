# Le jardin en spirale (mission 2)

**État : plan, en attente de l'accord de l'utilisateur. Rien n'est codé.**

## 1. Décidé par l'utilisateur

- Un tour dure trois ans, un an par voie : se purifier, s'éclairer, s'unir à Dieu. Chaque tour diffère du précédent (spirale, non cercle).
- La consécration de Montfort est l'axe : reçue tôt, renouvelée plus profondément chaque année, jamais la dernière marche.
- L'année suivante s'ouvre par le geste de la personne, quand elle renouvelle. Une année manquée ne retire rien : le jardin attend.
- L'année du jardin commence à la date personnelle de consécration. Avant, on peut entrer : le jardin commence par la préparation.
- Contenu : le dessin, les textes de la consécration, une lecture ancienne par mois, facultative. Rien de plus dans Aujourd'hui.

## 2. Encore à choisir

1. Style : **A. cloître (conseillé)** ; B. jardin à la française.
2. Noms des tours : **A. « planté », « croître et fleurir », « porter son fruit » (conseillé)**, mots de Montfort ; B. « recevoir, imiter, s'offrir », libellés de l'app.
3. Accord pour coder.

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
- l'édition du *Secret de Marie* n'est pas datée sur les pages vues : date et approbation à établir avant d'en livrer un texte.

À vérifier au passage : `data/prieres/sources.json` donne `montfort:preparation-consecration` aux p. 200-204, alors que le renouvellement est imprimé p. 181.

## 5. Lectures

Douze par an, une par mois, 4 à 7 minutes, à ouvrir soi-même. Premier tour : Hamon, déjà livré. Numéros = index dans `data/recueils/hamon.json` (`entrees`), à remplacer par un identifiant stable au moment de coder.

- Se purifier : 302, 303, 307, 326, 336, 338, 339, 343, 344, 346, 357, 394.
- S'éclairer : 289, 14, 15, 437, 239, 246, 250, 256, 258, 329, 383, 392.
- S'unir : 349, 359, 360, 361, 365, 253, 204, 24, 229, 227, 375, 376.

Tours 2 et 3 : à choisir (Chaignon, *Traité*). Tant qu'ils manquent, la page n'affiche pas de lecture pour ces années.

## 6. Conception technique (migration minimale)

- **Date** : une clé propre `montfort` dans le profil, distincte des autres consécrations, servie par `datesDuProfil`. Le `Quand` existant `autour: { profil: … }` accepte cette clé : aucun second système de règles.
- **33 jours** : la préparation (3 mars au 4 avril 2027) et le renouvellement à date fixe cèdent à la date personnelle pour qui l'a donnée. Sans date, la journée reste identique.
- **État** : `meta['jardin'] = { renouvellements: [...] }`, ajouté à `META_DU_COMPTE`, fusionné entre appareils sans perte, sur le modèle de `profil-reponses`. L'annulation doit survivre à la fusion.
- **Calcul** : fonction pure `jardin(date, consécration, renouvellements)` → tour, voie, mois, attente. Hors de `journee()`, qui reste unique.
- **Dessin** : SVG déterministe, en jetons de la charte, jour et nuit. Pas de `height: 100%` dans une boîte à `aspect-ratio` (Safari).
- **Lectures** : une donnée livrée qui renvoie aux recueils existants, sans copier les textes.

Tests : déterminisme ; année entière inchangée sans date ; préparation autour de la date (année bissextile, 29 février) ; année manquée ; annulation ; fusion de deux appareils ; unicité ; lectures existantes ; page à 360 px, clair et sombre.

## 7. Ce que cela ajoute et enlève

- Accueil et Aujourd'hui : aucune ligne nouvelle, 0 minute par jour.
- Dévotions : une entrée « Mon jardin ». Profil : une date.
- Environ 5 minutes par mois, facultatives ; un geste par an.
- Enlève : les 33 jours à date fixe, seulement pour qui a donné sa date.

## 8. Étapes après accord

1. La date, le geste et leur fusion.
2. Le dessin et la page.
3. Les lectures du premier tour.
