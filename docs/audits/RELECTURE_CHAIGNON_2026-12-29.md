# Chaignon : année liturgique recomposée sur les images (29 décembre 2026)

Demande : relire les méditations de Chaignon hors du parcours ordinaire, et trancher les cas laissés incertains le
22 novembre. Portée : `data/recueils/chaignon.json`, méditations I à CXXXIII de l'année liturgique (t. II, p. 254-546 ; t. III,
p. 1-520), scans d'archive.org `lamditationoulef02chai` et `…03chai` (Paris, 1872). Rien n'est branché : les clés ne changent pas.

## Pourquoi recomposer plutôt que corriger

L'ancien texte mêlait les notes au corps, perdait des lignes et des alinéas, collait deux ou trois méditations dans une seule
entrée (jusqu'à 51 000 signes) et en laissait sept vides. Une correction mot à mot aurait laissé ces trous.

## Méthode

1. Quatre lectures de chaque page (trois Tesseract à réglages différents, une d'archive.org), alignées mot à mot. Là où elles
   s'accordent, le mot est pris ; là où elles divergent, la bande du scan est regardée et le mot décidé à l'œil.
2. Titres, sommaires, débuts de point (« 1° », « 2° ») et **toutes les notes de bas de page** lus sur l'image et tapés à la main.
3. Lecture suivie de chaque méditation ; tout ce qui surprend est revu sur l'image.
4. Méditations I à III : pages trop effacées pour les machines, transcrites entièrement à la main.
5. Second regard : un autre lecteur, sans mes conclusions, relit tout le texte et compare mot à mot un échantillon à l'image.

Outils et décisions : `engine/recueils/relecture/chaignon/recomposition/` (`bati.py` assemble, `ecrire.py` porte dans le recueil).
Conventions : notes sous « ### Notes », numérotées à la suite ; appels de note et italiques retirés ; petites capitales en minuscules ;
orthographe de l'édition gardée (« piége », « privilége », « avénement », « Eglise » ou « Église » selon la page).

## Second regard

Fautes trouvées sur les pages d'échantillon, comparées mot à mot ; toutes corrigées.

| Méditations | Pages d'échantillon | Mots | Chiffres | Ponctuation, accents | Alinéas |
|---|---|---|---|---|---|
| I-XII | 12 | 0 | 0 | 0 | 0 |
| XIII-XXVIII | 16 | 0 | 0 | 4 | 3 |
| XXIX-XLIV | 16 | 0 | 1 | 6 | 5 |
| XLV-LXI | 12 | 0 | 0 | 7 | 3 |
| LXII-LXXVIII | 12 | 0 | 0 | 9 | 2 |
| LXXIX-XCVIII | 12 | 0 | 0 | 3 | 0 |
| XCIX-CXX | 14 | 1 | 1 | 4 | 2 |
| CXXI-CXXXIII | 12 | 0 | 0 | 4 | 2 |
| **Total** | **106** (sur 813, soit 13 %) | **1** | **2** | **37** | **17** |

Le même lecteur a relu le reste du texte en entier sans l'image sous les yeux page à page, et vérifié sur elle ce qui lui paraissait
suspect. Une faute formant un mot français plausible a donc pu échapper hors de l'échantillon.

## Structure

- 216 entrées avant, 227 après. Aucune n'est retirée ni déplacée : les corrections de l'utilisateur tiennent au rang.
- **Onze ajoutées à la fin** (`L:119` à `L:129`), jusque-là collées à la précédente ou absentes : LVIII, LXVIII, LXXXIV, LXXXIX,
  XCII, CXV (saint Jean-Baptiste), CXXIX (saint François d'Assise), CXXXI (Toussaint), XIII, XVII, XIX.
- **Vides, remplies** : LVI (Emmaüs), LXII (Patronage de saint Joseph), LXIII, LXVI ; CV, CVII et CXVI reçoivent leur renvoi.
- **Onze simples renvois** : l'imprimé renvoie à une méditation d'un autre tome (« T. II, p. 55 ») ; l'entrée ne porte que ce renvoi.
  XCI et XCIII sont aussi des renvois, sans entrée dans le recueil.
- L'introduction de l'Avent (t. II, p. 254-255) reste en tête de I ; celle du Carême (p. 444-445), collée à la fin de saint François
  de Sales, passe en tête de XXIX, où elle est imprimée.
- `page` (page imprimée) est rempli pour ces 131 méditations.

## Coquilles de l'imprimé

Corrigées (le mot voulu ne fait pas de doute) : t. II : « obtiendron », « auxquelle », « intentention », « d'en empire », « porportionnée »,
« pour pour ainsi » (fin de ligne), « orinel » ; t. III : « qu doit », « si e le veux », « de nom sang », « par par quels », « tranformer »,
« connaitre ». Lettre tombée en bord de ligne : « [l']activité », « [l]ui donnant ».

Gardées et signalées (page du PDF) : t. II : 284 « pénitence ? », 294 « Ps. 55. 10. », 359 « victimes … sont arrachés », 374 « à quels souffrances »,
398 « en tant de façon », 413 (guillemet fermé sans être ouvert), 454, 467 « le premier dimanche … est appelée », 476 « sa justice !
Il », 488, 496, 508, 519 « il doivent boire », 522 « Rom. 89. », 534, 549 « Marie et leur reine ». T. III : 27, 31 « dégré », 38 « le Fils Dieu
rentre », 54, 63 « ressuscitabo », 70, 87, 93, 94, 97, 111-117 (notes), 130 « coté droit », 137, 146 « c'est qu'une toile », 153, 155 « il
participaient », 188 « toute son étendue », 201, 211 « quels que que soient », 224, 226 « cette honneur », 227, 244, 269, 284 « des plus tendre
sentiments », 285 « ces saint désirs », 309, 310, 321 « Ps. 84. 90. », 326, 382 « tout !. Heureux », 389, 412, 418, 425, 433, 438, 441 « on hommes »,
446, 456, 464 « tyranie », 465, 468, 470, 481, 527, 530, 531.

## Points douteux

- T. II : 294 (III, notes 5-6 : chiffres de psaumes traversés par l'encre du verso), 304-305 « sa gloire. L'édit » (point ou virgule usé), 330
  « prélude, l'acceptation » (virgule tachée), 520 (note), 532 « commande », 545 « néant ; devant », 546 « nos dons : ».
- T. III : 59, 85 « croix ; plongée », 184 « purifier ; d'échauffer », 189 (verset du psaume 67 usé), 291, 303 « goûte[z] », 307, 361 (note 13), 409, 428,
  453 « gestâsset », 498, 508, 531.
- T. II, second regard : 322 « Prov. 3. 32 » et 353 « Rom. 12, 11 » (point ou virgule), 359 « Job. 28, 28. », 422 « un seul péché, quoique » (virgule tachée),
  450 « tremblant » (trois ou quatre points). Le point de suspension « ... » réduit à « . » est la faute la plus fréquente : il peut en
  rester hors de l'échantillon.

## Parcours ordinaire (S:1 à S:96)

Les cas laissés incertains le 22 novembre sont tranchés sur l'image (`decisions_29dec.txt`, 51 décisions, avec les fautes vues
sur la même bande). Un seul reste ouvert : S:80, « toujours colère », imprimé ainsi avec une tache où l'on attendrait « en ».

**Mais ce parcours n'est pas sûr.** En vérifiant S:83 (t. II, p. 143), j'ai trouvé un alinéa entier absent, dont rien dans le texte ne
signalait la perte ; il est rétabli. Une recherche mécanique relève encore environ 700 signes ou coupures suspects dans S:1-S:96 : notes au milieu
des phrases, folios, têtes de la méditation suivante, débuts de ligne perdus (S:83 : « mais a ami de choix »). Ce sont les méditations
lues les jours ordinaires. Trois entrées n'ont aucun texte : S:41 (Le retour de l'enfant prodigue), S:42 et S:91. Proposition : leur appliquer la même recomposition (t. I en entier et t. II, p. 1-253).

## Clés fautives (proposition, rien n'est changé)

Le jour de la Pentecôte, l'app propose vingt-deux entrées, car tous les dimanches après la Pentecôte portent `T:Pasc7-0`. `D:07-49` n'est aucun jour.

| N° | Clé actuelle | Clé proposée |
|---|---|---|
| V, VI | L:3, L:4 | D:12-24, D:12-25 |
| XI | L:9 | D:01-06 |
| XIV, XV | L:11, L:12 | T:Epi1-0, T:Epi2-0 |
| XVII, XVIII, XIX | L:128, L:14, L:129 | D:02-02 |
| XXXII, XXXIII | T:Quadp3-0 | T:Quadp3-1, T:Quadp3-2 |
| XXXVI | L:31 | T:Quad1-0 |
| XLIV | L:39 | T:Quad5-4 |
| LXII | D:03-19 | T:Pasc3-0 |
| LXX, LXXI | T:Pasc7-0 | T:Pasc7-1, T:Pasc7-2 |
| LXXX, LXXXI, LXXXII | L:73, L:74, L:75 | T:Pent01-4, T:Pent01-5, T:Pent01-6 |
| LXXXIII à LXXXVI | L:76, L:121, L:77, L:78 | T:Pent02-0, T:Pent02-1, T:Pent02-2, T:Pent02-3 |
| LXXXVII, LXXXVIII, LXXXIX | T:Pent01-4, T:Pent01-4, L:122 | T:Pent02-4, T:Pent02-5, T:Pent02-6 |
| XC, XCII | T:Pasc7-0, L:123 | T:Pent03-0, T:Pent05-0 |
| XCIV à CXI | T:Pasc7-0 (CIII : L:91) | T:Pent07-0 à T:Pent24-0, dans l'ordre |
| CXV | L:124 | D:06-24 |
| CXIX | D:07-49 | D:07-19 |
| CXXVIII | L:115 | D:10-02 |
| CXXIX | L:125 | D:10-04 |
| CXXXI | L:126 | D:11-01 |
| CXXXIII | L:118 | D:11-02 |

Avant de les changer : les réglages de l'utilisateur tiennent-ils au rang ou à la clé, et veut-on afficher une entrée qui n'est qu'un renvoi ?
