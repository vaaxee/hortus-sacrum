# Direction « française » : « le vitrail et le missel »

> **Remplacée le 1er janvier 2027** par `DIRECTION_FRANCAISE_2026-12-31.md`, à la demande de l'utilisateur. Gardée pour mémoire ;
> le classement des œuvres faites en France, décrit ici, reste en vigueur.

État au 29 décembre 2026 : **le parti A est choisi par l'utilisateur et livré** (branche
`claude/direction-francaise-maquettes`), à côté de la latine et de la grecque, dans Profil › Apparence › « Française ».
La latine reste la direction d'office ; le réglage de personne n'est changé. Les partis B et C, leurs polices, leurs
images et le paramètre `?apercu=` ont été retirés du code : ils ne survivent que dans ce document (§ 3) et dans
l'historique de la branche.

## 1. Ce qui est livré

| Quoi                                        | Où                                                                                                       |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Jetons, titres, arche, lettrine, impression | `app/src/lib/design/francaise.css` ; motifs dans `app/src/lib/design/francais/*.svg`                     |
| Choix, validation, thème résolu             | `app/src/lib/apparence.ts` (`DIRECTIONS`, `lireDirection`, `data-clarte`), `app/src/app.html`, `sync.ts` |
| Motifs des composants                       | classes `da-francaise`, `fr-jour`, `fr-nuit` : `Ornement`, `Arche`, `Case`, `Souffle`                    |
| Première ouverture                          | `ouverture/arche.ts` : troisième forme, l'arc brisé (sombre) ; les rameaux sur le plein cintre (clair)   |
| Œuvres                                      | `illustrations.json` : clé `francaises` (50) et marque `fr` sur le fonds commun ; `selonDirection()`     |
| Police                                      | `app/static/polices/pirataone-400-normal.woff2` (13 Ko), licence OFL jointe ; demandée en sombre seul    |
| Tests                                       | `apparence.test.ts`, `illustrations.test.ts`, `parcours.test.ts`, `tests/e2e/francaise.spec.ts`          |

**L'arche dit le rang**, avec la mesure commune `solennite()` :

| Degré         | Clair (cadre droit à réglure)                                  | Sombre (verrière en arc brisé)                              |
| ------------- | -------------------------------------------------------------- | ----------------------------------------------------------- |
| nue (Triduum) | le filet de l'arche, sans cadre                                | deux filets d'or, sans verre                                |
| ordinaire     | un trait rouge, un losange à chaque écoinçon                   | bordure de pièces bleues et rouges serties de plomb et d'or |
| 2e classe     | double réglure, fleurons typographiques noir et rouge          | un rang de perles d'or à l'intérieur de la bordure          |
| 1re classe    | troisième réglure, noire ; fleur de lis aux écoinçons, laurier | fleurs de lis aux deux pieds, quatre-feuilles sous le nom   |

La couleur liturgique de l'arche, le nom du jour et `journee()` ne sont pas touchés.

**La lettre de forme** (Pirata One) ne paraît qu'en sombre, sur le titre de page (`h1`), le nom du mois et la lettrine. Tout le
reste, prières comprises, est en EB Garamond. Un titre de plus de 60 signes (`h1.long`, une phrase entière de recueil) passe en
romain de lecture, en bas de casse, dans les deux clartés : huit lignes de gothique ou onze de capitales se lisaient mal.

**Les œuvres.** Quand le sujet du jour a une œuvre faite en France, c'est elle que l'on voit (même règle, même tirage
déterministe que les fonds d'or de la grecque) ; sinon, l'œuvre du fonds commun. Mesuré sur 2025-2026 : une œuvre française
84 % des jours, 122 œuvres différentes. Sans œuvre française pour l'instant : purgatoire, Sacré-Cœur, Circoncision,
Transfiguration. Poids : environ 2,9 Mo de plus dans le téléchargement d'avance des vignettes, pour tous, comme les fonds d'or.

**L'arc brisé et les cadrages** : l'arc est un masque (`ogive.svg`, rayon 0,8 de la largeur) sur une niche un peu plus haute
(1 : 1,14). Relevé fait sur les 364 jours de l'année 2026-2027, au téléphone de 360 px : aucun texte ne sort de la verrière.

**L'impression** prend toujours le clair, même demandée depuis le sombre : les règles de nuit sont écrites pour l'écran.

**Les grandes fêtes** (`HABITS_DE_FETE_2026-12-28.md`, fusionné entre-temps) : l'habit se pose sur la française comme sur la latine
(jetons, parement, semis, initiale, cartes). Le cadre de missel et la verrière s'écrivent sur `.arche.pyle:not(.en-fete)` : un jour de
grande fête, le cadre historié prend leur place, sur le plein cintre le jour, et **sur l'arc brisé la nuit**. Pour cela, `tracer()`
(`habits/cadre.ts`) sait suivre les deux arcs ; en plein cintre, son tracé est mot pour mot celui d'avant.

Écarts avec la maquette : les croix pattées remontent au-dessus du pied de la verrière ; le verre est réservé au bandeau du haut et
à l'arche, les bandes dans la page sont au trait ; la seconde bande en tête du mois est ôtée ; l'onglet change de forme par un second
tracé, et non par la propriété `d` que Safari n'applique pas.

## 2. Ce que les trois partis ont en commun

- **L'identité est prolongée, pas remplacée** : mêmes jetons `--hs-*`, même arche, mêmes composants, même texte courant
  (EB Garamond), mêmes capitales d'étiquette, même barre d'onglets. Seuls changent les valeurs des jetons, la police du
  titre de page, le bandeau du haut, le cadre de l'arche, la lettrine, et (en sombre, pour A et B) la forme de l'arche.
- **Le gothique ne touche que le titre de la page** (`h1`) et la lettrine. Tout le texte de prière reste en romain :
  aucune lettre gothique sur un texte long, aucun texte religieux modifié. Les signes que ces polices n'ont pas
  (℣ ℟ † ✠) retombent sur EB Garamond et sur la police des croix, comme aujourd'hui.
- **Les couleurs liturgiques de l'arche ne changent pas** (violet, vert, rouge, rose, noir : jetons actuels). L'habillage
  se calcule à partir du contexte du jour ; il ne le modifie pas et `journee()` n'est pas concernée.
- **Dominantes distinctes des deux directions existantes** : ni rubis ni bordeaux (latine), ni outremer ni cobalt en
  aplat (grecque). L'azur royal en dominante a été écarté pour cette raison : il aurait doublé la grecque.
- **Motifs** : croix, lis, feuillages, fleurs, perles, laurier, remplages. Tous sont redessinés d'après un type
  d'ornement ; aucun n'est copié d'une page précise, aucun symbole étranger à la tradition catholique.

## 3. Les trois partis présentés (le A est retenu)

### A. « Le vitrail et le missel »

**Sombre : le gothique rayonnant.** Modèles : les verrières du XIIIe siècle (Sainte-Chapelle de Paris, Chartres), leurs
fonds losangés et leurs bordures de pièces bleues et rouges serties d'or ; les manuscrits parisiens des XIIIe-XVe
siècles (lettrines filigranées rouge et bleu, lettre de forme), et le cercle des frères de Limbourg, dont le Maître de
Spitz reprend les compositions à Paris vers 1420.

**Clair : le livre liturgique du Grand Siècle.** Modèles : les missels et bréviaires imprimés à Paris au XVIIe siècle,
en noir et rouge, sur un papier blanc cassé ; la réglure rouge tracée à la main sur les beaux exemplaires ; les titres
en capitales romaines ; les bandeaux et lettres grises gravés sur bois ; le bleu des draperies de Philippe de Champaigne
et de Poussin.

|                         | Clair                      | Sombre                     |
| ----------------------- | -------------------------- | -------------------------- |
| Fond / surface          | `#f8f6f0` / `#ebe7db`      | `#0d1020` / `#181c33`      |
| Encre / encre douce     | `#1c1a17` / `#56514a`      | `#efe8d8` / `#b0b2c6`      |
| Accent (liens, boutons) | bleu de roi `#22367a`      | bleu de verre `#9dbdf3`    |
| Rubrique                | vermillon `#a8281c`        | `#f3937f`                  |
| Or (trait / texte)      | `#c2a052` / `#75591a`      | `#e2c06a`                  |
| Filet                   | `#cfc9b8`                  | `#2c3356`                  |
| Arche par défaut        | `#22367a`, encre `#f6f1e4` | `#1b2a66`, encre `#efe8d8` |

- **Polices** : clair, titre en EB Garamond, capitales espacées (déjà livrée) ; sombre, titre en **Pirata One**
  (lettre de forme lisible ; OFL 1.1, nom réservé « Pirata », fichier non modifié).
- **Ornements** : clair, cadre droit à double trait rouge autour de l'arche, écoinçons à fleuron noir et rouge, bandeau
  de filets noirs à losange rouge, lettrine « lettre grise » (capitale noire sur champ hachuré, encadrée). Sombre,
  bordure de vitrail autour de l'arche (pièces bleues et rouges, deux filets d'or), bandeau losangé bleu et rouge,
  lettrine filigranée (lettre rouge, filigrane bleu).
- **Arche** : plein cintre en clair ; **arc brisé** en sombre (lancette), avec la variante plein cintre gardé.

### B. « La pierre et le burin »

**Sombre : le gothique flamboyant et la grisaille.** Modèles : l'arc en accolade des portails de la fin du XVe siècle,
les remplages ; les verrières en grisaille relevée de jaune d'argent (XIVe-XVe siècles) ; les livres d'heures de Rouen
et de Tours du XVe siècle (Jean Fouquet).

**Clair : le livre à vignettes du XVIIIe siècle.** Modèles : les frontispices, bandeaux et culs-de-lampe gravés en
taille-douce des livres parisiens du XVIIIe siècle ; le vocabulaire Louis XVI (nœud de ruban, chutes de laurier, rang de
perles) ; la sanguine ; les réhauts d'or pâle ; le caractère de Baskerville tel que Jacob le regrava à Strasbourg en 1784.

|                         | Clair                                   | Sombre                       |
| ----------------------- | --------------------------------------- | ---------------------------- |
| Fond / surface          | papier de gravure `#f3f2ec` / `#e4e4dc` | pierre `#1e2024` / `#2a2d33` |
| Encre / encre douce     | `#21242a` / `#565a63`                   | `#e9e6dd` / `#b1b3b5`        |
| Accent (liens, boutons) | ardoise `#33485e`                       | jaune d'argent `#ecd27e`     |
| Rubrique                | sanguine `#983a23`                      | `#ee9d87`                    |
| Or (trait / texte)      | `#b99a5c` / `#70571b`                   | `#d9be6c`                    |
| Filet                   | `#c9c9c0`                               | `#42464e`                    |
| Arche par défaut        | `#3a4a5c`, encre `#f3f0e6`              | `#3a3e46`, encre `#eeeae0`   |

- **Polices** : clair, titre en **Baskervville** (ANRT, d'après Jacob ; OFL 1.1) ; sombre, titre en **Grenze Gotisch**
  (gothique adoucie, très lisible ; OFL 1.1).
- **Ornements** : clair, nœud de ruban à la clé de l'arche et chutes de laurier sur les reins de l'arc, bandeau en rang
  de perles et pirouettes, lettrine à la sanguine sans champ. Sombre, frise d'arcatures en accolade, double filet d'or
  pâle, lettrine sur champ de remplage.
- **Arche** : plein cintre en clair ; **accolade** en sombre, avec la variante plein cintre gardé.
- C'est le parti le plus sobre des trois, et le moins coloré : sa couleur vient presque toute des œuvres.

### C. « Le jardin clos » (hortus conclusus)

**Sombre : les mille-fleurs et les livres d'heures de Tours.** Modèles : Jean Bourdichon (Heures peintes à Tours vers
1480-1485, Grandes Heures d'Anne de Bretagne et leurs bordures de plantes), les miniatures à sommet cintré cernées d'une
baguette d'or, les tapisseries à semis de fleurs des années 1500, les lettres champies (lettre d'or sur champ parti
rouge et bleu).

**Clair : le vélin et le jardin du Grand Siècle.** Modèles : les manuscrits calligraphiés sur vélin du XVIIe siècle
(Nicolas Jarry), leurs filets d'or et leurs titres à l'italique ; les parterres de broderie ; le vert de vessie des
peintres de fleurs.

|                         | Clair                       | Sombre                             |
| ----------------------- | --------------------------- | ---------------------------------- |
| Fond / surface          | vélin `#f7f1e1` / `#ebe3cb` | vert de nuit `#0f1c17` / `#192b23` |
| Encre / encre douce     | `#27241a` / `#5c5744`       | `#f0e9d4` / `#aebaa9`              |
| Accent (liens, boutons) | vert `#335a2f`              | vert tendre `#a9d69c`              |
| Rubrique                | `#a33327`                   | `#f4a391`                          |
| Or (trait / texte)      | `#c9a545` / `#765b12`       | `#dcbf6e`                          |
| Filet                   | `#d2c8a6`                   | `#2c4337`                          |
| Arche par défaut        | `#2c4a2b`, encre `#f6f0dc`  | `#1f3d2c`, encre `#f0e9d4`         |

- **Polices** : aucune nouvelle. Clair, titre en Cormorant Garamond italique ; sombre, titre en Almendra (toutes deux
  déjà livrées dans `app/static/polices`).
- **Ornements** : cadre droit à filet d'or autour de l'arche, clair et sombre ; écoinçons en volutes de buis (clair) ou
  semés de fleurs (sombre) ; bandeau de rinceau vert (clair) ou de fleurettes (sombre) ; lettrine d'or sans champ
  (clair), lettre champie (sombre).
- **Arche** : **plein cintre gardé, clair et sombre**, par nature : c'est la forme des miniatures de Tours. Aucun
  recadrage des œuvres.
- C'est le parti le plus proche du nom de l'app, et le moins coûteux ; c'est aussi le moins « gothique » des trois
  (un gothique tardif, fleuri, sans arc brisé).

## 4. Contrastes (WCAG 2, rapport de luminance)

Mesurés sur les valeurs des jetons ci-dessus. Seuil AA : 4,5 pour le texte courant, 3 pour le grand texte et les
traits porteurs de sens. Les 90 paires de texte vérifiées passent 4,5 ; le plus faible rapport est 5,0.

|          | encre / fond | encre douce / fond | encre douce / surface | accent / fond | accent / surface | texte sur accent | rubrique / fond | rubrique / surface | or-texte / fond | vert / fond | arche : encre | arche : encre douce | arche : accent |
| -------- | ------------ | ------------------ | --------------------- | ------------- | ---------------- | ---------------- | --------------- | ------------------ | --------------- | ----------- | ------------- | ------------------- | -------------- |
| A clair  | 16,07        | 7,27               | 6,36                  | 10,35         | 9,05             | 10,35            | 6,51            | 5,69               | 6,07            | 6,13        | 9,92          | 7,51                | 7,57           |
| A sombre | 15,47        | 9,02               | 8,01                  | 9,90          | 8,79             | 9,90             | 8,35            | 7,42               | 10,77           | 10,14       | 10,96         | 8,17                | 9,05           |
| B clair  | 13,86        | 6,16               | 5,41                  | 8,40          | 7,37             | 8,40             | 6,32            | 5,54               | 6,10            | 5,86        | 7,96          | 6,20                | 6,27           |
| B sombre | 13,07        | 7,76               | 6,56                  | 10,94         | 9,26             | 10,94            | 7,62            | 6,45               | 8,96            | 8,75        | 8,93          | 6,40                | 7,20           |
| C clair  | 13,76        | 6,42               | 5,65                  | 7,04          | 6,20             | 7,04             | 6,09            | 5,35               | 5,69            | 7,04        | 8,68          | 6,99                | 6,92           |
| C sombre | 14,44        | 8,67               | 7,37                  | 10,67         | 9,06             | 10,67            | 8,75            | 7,44               | 9,78            | 10,67       | 9,82          | 7,57                | 8,33           |

Arche blanche des fêtes (fond propre à chaque parti, encre sombre) : encre douce de 4,99 à 6,93, rubrique de 4,98 à
6,92. Lettrines (grand texte) : de 4,88 (C sombre, or sur le rouge du champ) à 16. L'or des traits (`--hs-or`, 2,1 à
2,4 en clair) reste réservé au décor, jamais au texte, comme dans les deux directions existantes.

## 5. Œuvres françaises retenues pour les maquettes (historique)

Toutes sont des peintures ou des enluminures anciennes en couleur, dans le domaine public, prises dans les fonds déjà
admis par le projet (`docs/notes_sources/illustrations.md`). Recadrées, jamais retouchées. Elles ne sont pas ajoutées
au fonds de l'app (`engine/illustrations/`) : elles n'existent que dans `app/src/lib/design/apercu/oeuvres/` et ne
paraissent qu'avec `&oeuvres=fr`.

| Parti    | Page   | Œuvre                                                                                         | Source, licence                                                                                               |
| -------- | ------ | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| A sombre | jour   | La Nativité, livre d'heures, Maître de Spitz, Paris, v. 1420                                  | Getty, Ms. 57 (94.ML.26), fol. 84 — getty.edu/art/collection/object/107SH5 — CC0                              |
| A sombre | prière | La Vierge à l'Enfant en majesté, même manuscrit, fol. 33v                                     | getty.edu/art/collection/object/107SGX — CC0                                                                  |
| A clair  | jour   | La Sainte Famille à l'escalier, Nicolas Poussin, 1648                                         | Cleveland Museum of Art, 1981.18 — clevelandart.org/art/1981.18 — CC0                                         |
| A clair  | prière | L'Annonciation, Philippe de Champaigne, v. 1644                                               | Metropolitan Museum of Art, 2004.31 — metmuseum.org/art/collection/search/438724 — domaine public             |
| B sombre | jour   | La Nativité, livre d'heures à l'usage de Rouen, fol. 56r, Maître du Latini de Genève, v. 1470 | Cleveland, 1952.227.56.a — clevelandart.org/art/1952.227.56.a — CC0                                           |
| B sombre | prière | La Vierge à l'Enfant en majesté, Heures de Simon de Varie, Jean Fouquet, 1455                 | Getty, Ms. 7 (85.ML.27), fol. 1v — getty.edu/art/collection/object/103S0H — CC0                               |
| B clair  | jour   | La Vierge à l'Enfant avec le petit saint Jean-Baptiste et des anges, François Boucher, 1765   | Met, 66.167 — metmuseum.org/art/collection/search/435744 — domaine public                                     |
| B clair  | prière | L'Adoration des bergers, François Boucher, gouache, XVIIIe siècle                             | Met, 1997.95 — metmuseum.org/art/collection/search/336384 — domaine public. **À confirmer** (voir ci-dessous) |
| C sombre | jour   | La Nativité, livre d'heures, Jean Bourdichon, Tours, v. 1480-1485                             | Getty, Ms. 6 (84.ML.746), fol. 51 — getty.edu/art/collection/object/103S0Q — CC0                              |
| C sombre | prière | Le Couronnement de la Vierge, même manuscrit, fol. 72                                         | getty.edu/art/collection/object/103S0S — CC0                                                                  |
| C clair  | jour   | Le Repos pendant la fuite en Égypte, Charles Poërson, v. 1640                                 | Cleveland, 1973.32 — clevelandart.org/art/1973.32 — CC0                                                       |
| C clair  | prière | La Sainte Famille, Nicolas Poussin, v. 1651                                                   | Getty, 81.PA.43 — getty.edu/art/collection/object/103REZ — CC0                                                |

Points à trancher avant tout ajout au fonds :

- La gouache de Boucher (Met 1997.95) est classée parmi les dessins par le musée, et sans date dans sa notice. Le
  projet écarte les gravures et les grisailles ; une gouache en couleur est à la limite. À confirmer ou à remplacer.
- Le XVIIIe siècle religieux français est mince dans les fonds admis (Boucher ; Subleyras, La Messe de saint Basile,
  1746, Met 2007.166 ; N.-N. Coypel, Cleveland 1929.96). Le parti B, en clair, s'appuierait donc souvent sur des
  œuvres du XVIIe siècle.
- Pour le gothique, la matière est abondante et de premier ordre (Getty, Cleveland, Met, Art Institute of Chicago) :
  Bourdichon (Getty Ms. 6 et Ms. 79b, Cleveland 1985.81), Fouquet, Maître de Spitz, Missel de Gotha (Cleveland
  1962.287), Heures de Charles le Noble (Cleveland 1964.40), Belles Heures (Met 54.1.1).
- Ces œuvres ne sont montrées ici que sur deux pages. La règle de choix (une œuvre française de préférence, quand le
  sujet en a une, comme la grecque préfère les fonds d'or) reste à écrire : c'est une règle d'affichage, déterministe,
  dans `selonDirection()`.

## 6. Avis, et questions à l'utilisateur (tranchées : parti A, arc brisé, lettre de forme)

- **A** répond le plus littéralement à la demande : le gothique s'y voit d'un coup d'œil (verre, lancette, lettre de
  forme) et le clair est le plus « français classique » des trois (noir et rouge du missel). C'est aussi le parti le
  plus coûteux (arc brisé : cadrage des œuvres à revoir) et le plus chargé en sombre : la bordure de vitrail devra
  rester réservée à l'arche du jour.
- **B** est le plus sobre et le plus fidèle à « l'écran du jour sobre » ; son sombre gris peut paraître froid, et son
  clair ressemble davantage à la latine actuelle (seuls le papier, le Baskerville et le laurier le distinguent).
- **C** est le plus cohérent avec le nom et le fonds d'œuvres, sans aucun coût de forme ; il est moins gothique.
- Un croisement est possible et simple : par exemple le sombre de A avec le clair de C, ou le sombre de A en plein
  cintre gardé.

Questions :

1. Quel parti (ou quel croisement) ?
2. En sombre : arc brisé, accolade, ou plein cintre gardé ? (question 13 quater du plan)
3. Le titre gothique : lettre de forme (A), gothique adoucie (B) ou Almendra (C) ? La lisibilité des titres longs en
   lettre de forme est une question d'accessibilité : elle relève de `hortus-ux`, à qui ce point est à soumettre avant
   de trancher (un réglage « titres en romain » est une réponse possible).
4. La gouache de Boucher : admise ou non ?

## 7. Limites des maquettes (levées à la livraison)

- Seules la page du jour et la page d'une prière ont été réglées. Les autres écrans héritent des jetons et se tiennent,
  mais n'ont pas été relus un par un (calendrier, offices, réglages, première ouverture, écran d'accueil).
- Téléphone seulement ; le bureau n'a pas été réglé.
- La niche de l'onglet actif change de forme par la propriété CSS `d`, que Safari n'applique pas : sur iPhone, l'onglet
  resterait en plein cintre. La livraison devra passer par le composant (§ 8, point 5).
- L'arc brisé rogne davantage les angles hauts de l'œuvre que le plein cintre ; la maquette allonge un peu la niche.
  Les 231 œuvres du fonds sont cadrées pour le plein cintre : chacune serait à revoir.
- L'échange d'œuvres (`&oeuvres=fr`) est fait en CSS : la visionneuse en grand montre encore l'œuvre d'origine.
- Les polices et les œuvres d'essai pèsent environ 900 Ko dans le build ; le service worker les mettrait en cache
  d'avance. **Cette branche n'est donc pas à fusionner telle quelle** : après le choix, on ne garde que le parti
  retenu, à sa place définitive.

## 8. Le préalable technique, sans effet visible (fait)

Fait avec la livraison, point par point ; pour le point 4, c'est le thème résolu (`data-clarte`) qui a été retenu, posé avant le
premier rendu par `app.html`. L'état décrit ci-dessous est celui d'avant.

Aujourd'hui la direction latine n'existe que par négation : `appliquer()` pose `data-da='grecque'` ou retire
l'attribut, et les styles latins s'écrivent `:root:not([data-da='grecque'])`. Une troisième valeur hériterait donc de
tout le latin par défaut, et chaque règle latine devrait être défaite. État mesuré sur `main` : 105 lignes dans 13
fichiers nomment la direction (58 dans `grecque.css`, 21 dans `tokens.css`), dont 7 sélecteurs par négation et 14
usages de `.da-latine`.

Le préalable, livré seul et vérifié par des captures identiques avant et après :

1. **Valider la direction lue.** `apparence.ts` (l. 57) et `sync.ts` (l. 229) lisent `hs-da` par un simple transtypage.
   Écrire une fonction `lireDirection()` : une valeur inconnue rend `'latine'`. C'est le point à livrer **le premier**
   et à laisser se diffuser : `hs-da` est synchronisé avec le compte, et un appareil resté sur une version plus
   ancienne recevra un jour `'francaise'`. (Les versions actuelles retombent déjà sur la latine, puisqu'elles ne
   posent l'attribut que pour `'grecque'` ; le test doit le garantir.)
2. **Rendre la latine positive.** `appliquer()` pose toujours `data-da` (`latine` comprise) ; les 7 sélecteurs
   `:not([data-da='grecque'])` deviennent `[data-da='latine']` ; `.da-latine` et `.da-grecque` (`tokens.css`
   l. 663-666) s'affichent par égalité et non par négation. Les jetons de `:root` restent le socle commun. Comme
   l'attribut n'est posé qu'au montage, vérifier qu'aucun élément ne clignote au premier rendu (aujourd'hui la latine
   est l'état sans attribut).
3. **Le type.** `Direction` devient une liste fermée (`DIRECTIONS`), d'où dérivent le type, la validation et le
   réglage. `selonDirection()` (`illustrations.ts`, l. 135) passe d'un test `!== 'grecque'` à une table par
   direction. Aucune valeur nouvelle à ce stade.
4. **Le thème résolu.** Les jetons de nuit sont écrits deux fois (réglage `data-theme='nuit'`, et
   `prefers-color-scheme` quand le réglage est « auto »). Une troisième direction porterait ce doublon à six blocs.
   Deux voies : garder le doublon (aucun risque), ou faire poser par `appliquer()` un attribut de thème résolu, comme
   le fait la maquette (`data-apercu-theme`), au prix d'un rendu initial à surveiller. À trancher par l'architecte.
5. **La forme de l'arche en paramètre.** `Arche.svelte`, la niche d'`Illustration.svelte` et la niche de l'onglet
   dessinent le plein cintre en dur (`border-radius`, tracé `d`). Introduire une forme nommée par direction et par
   thème (plein cintre partout au départ), portée par le composant : masque et filets pour l'arche et la niche, second
   tracé pour l'onglet. Inutile si le plein cintre est gardé.
6. **Les ornements.** `Ornement.svelte` choisit ses motifs par les classes `.da-latine` / `.da-grecque` : prévoir la
   troisième famille (bandeau, fleuron, cul-de-lampe, coins), sans la dessiner encore.
7. **Tests.** Test unitaire du repli (valeur inconnue, valeur synchronisée) ; les tests e2e qui supposent deux
   directions (`dessin-grec.spec.ts`, `finitions.spec.ts` pour les polices) passent sans changement ; captures
   comparées avant et après sur les pages maîtresses, clair et sombre, dans les deux directions.

Ensuite seulement, le lot visible, après le choix : `francaise.css` (jetons du parti retenu), polices dans
`app/static/polices` avec leur mention dans `OFL.txt`, motifs dans `Ornement.svelte`, troisième choix dans
`Reglages.svelte`, couleur de l'app installée (`couleurDeLApp()` la recalcule déjà), œuvres ajoutées au fonds par
`engine/illustrations/` avec leurs sources, règle de préférence dans `selonDirection()`, cadrages revus si l'arc brisé
est retenu, tests e2e dans les trois directions. Le défaut reste `latine` : le réglage de personne n'est changé.

## 9. Vérification

À la livraison : pages relues au téléphone et au bureau, clair et sombre ; contrastes relevés sur la page rendue (AA partout) ;
latine et grecque comparées à `main` par captures, clair, sombre et automatique, téléphone et bureau. Pour les maquettes :

- Rendu regardé au téléphone (390 × 844), clair et sombre, pour les trois partis : page du jour (1er janvier 2027,
  arche blanche ; 24 décembre 2026, arche violette), page d'une prière (tête et texte), variantes d'arche.
- Console sans erreur, pas de défilement horizontal, réglages `hs-da` et `hs-theme` inchangés après l'aperçu.
- Sans le paramètre, l'app est inchangée : aucune requête vers la feuille, les polices ou les images de l'aperçu.
