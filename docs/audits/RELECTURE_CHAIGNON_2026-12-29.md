# Chaignon : année liturgique recomposée sur les images (29 décembre 2026)

Demande : relire les méditations de Chaignon hors du parcours ordinaire, et trancher les cas laissés incertains le
22 novembre. Portée : `data/recueils/chaignon.json`, méditations I à CXXXIII de l'année liturgique (t. II, p. 254-546 ; t. III,
p. 1-520), scans d'archive.org `lamditationoulef02chai` et `…03chai` (Paris, 1872). Les clés ont été corrigées ensuite (voir plus bas).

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

**Mais ce parcours n'était pas sûr** (constat du 29 décembre, avant la recomposition ci-dessous). En vérifiant S:83 (t. II, p. 143), j'ai trouvé un alinéa entier absent, dont rien dans le texte ne
signalait la perte ; il est rétabli. Une recherche mécanique relève encore environ 700 signes ou coupures suspects dans S:1-S:96 : notes au milieu
des phrases, folios, têtes de la méditation suivante, débuts de ligne perdus (S:83 : « mais a ami de choix »). Ce sont les méditations
lues les jours ordinaires. Trois entrées n'ont aucun texte : S:41 (Le retour de l'enfant prodigue), S:42 et S:91. Proposition : leur appliquer la même recomposition (t. I en entier et t. II, p. 1-253).

## Parcours ordinaire recomposé : premier tiers (branche `claude/chaignon-parcours-ordinaire`)

Même méthode que l'année liturgique, sur S:1 à S:32 (t. I, p. 1-225) et sur les trois entrées qui étaient vides : S:41, S:42 (t. I,
p. 312-327) et S:91 (t. II, p. 194-199). Les neuf premières sont celles que le parcours donne en janvier et février 2027.

- **Quatre méditations retrouvées**, collées à la précédente ou absentes, ajoutées à la fin sous une clé libre, donc non proposées :
  XI (`L:131`, Les exercices de piété), XVII (`L:132`, Le péché mortel, ses effets dans l'âme), XXXV (`L:133`, La tiédeur, ses remèdes),
  XXXVI (`L:134`, La mort). 227 entrées avant, 231 après ; aucun rang ne bouge.
- Le `numero` suit l'imprimé (S:11 porte la XII<sup>e</sup>) ; `page` est rempli.
- Outils : `ecrireS.py` porte les lots dans le recueil, `post.py` applique les retouches, `numeros.py` compare les points numérotés vus
  sur l'image à ceux du texte ; décisions dans `recomposition/parcours/`.

Second regard, par deux lecteurs qui n'avaient pas mes conclusions ; tout le texte lu et comparé par script à trois ou quatre lectures
de machine. Fautes trouvées sur les pages d'échantillon comparées mot à mot, toutes corrigées :

| Méditations | Pages d'échantillon | Mots | Chiffres | Ponctuation, accents | Alinéas |
|---|---|---|---|---|---|
| I-XVI, XXXV, XXXVI | 14 | 4 | 1 | 4 | 0 |
| XVII-XXXIV, XLVII, XLVIII, t. II XLIV | 18 | 4 | 0 | 12 | 3 |
| **Total** | **32** (sur 263, soit 12 %) | **8** | **1** | **16** | **3** |

Hors échantillon, les mêmes lecteurs ont fait corriger une centaine d'autres points, surtout des mots mangés à la marge intérieure
(t. I, PDF 205, 274, 275) et des signes perdus près d'un appel de note. Il n'y a **aucun mot illisible** ni restitué.

**Coquilles de l'imprimé** (pages du PDF, t. I). Corrigées : 74 « saint Anselme Le Père » (point tombé), 82 (tiret imprimé deux fois),
114 « comme a colombe », 124 « la duré de l'éternité », 150 « dammé », 229 (guillemets imprimés à l'envers), 366 « mille ois » (f tombé sous
la ligne). Gardées : 113 et 162 (guillemet non refermé, ou fermé deux fois), 163 « faitez-lui », 169 « Chrysostôme », 194 « ô mon Dieu ? », 226
« Marc. 15. 5. », 240 « quem otiosum, invenit », 251 « beatifique », 259 « attritus es », 267 « aux rigueur d'un feu », 364 « ne pùt »,
365 « Ibo ab patrem » et « audacieux, Je ». T. II : 219 « abandonné. », 220 « il en avait ? ». Références qui paraissent fausses, gardées :
83 « Is. 6. 4 », 85 « Gal. 2. 50 », 95 « Is. 16. 8 », 99 « Gen. 30. 9 », 108 « Joan. 5. 5 », 144 « Rom. 11. 23 ».

**Points douteux** : 128 « l'aumône,.. », 173 « il l'adore... », 201 « quelques heures, plus tôt », 252 « Sans moi, dit », 267 « qui, au jugement » (point ou
tache).

**Reste après ce tiers** : S:33 à S:40, S:43 à S:90 et S:92 à S:96.

## Parcours ordinaire recomposé : deuxième tiers (branche `claude/chaignon-parcours-ordinaire-2`)

Fin du tome I : S:33 à S:40 et S:43 à S:61 (p. 239-460). Même méthode.

- **Six pièces retrouvées**, collées à une autre méditation, ajoutées à la fin sous une clé libre, donc non proposées : XLV (`L:135`) et
  XLVI (`L:136`), les deux méditations de l'enfer, qui suivaient S:40 ; l'avant-propos de la seconde partie (`L:137`), qui suivait S:49 ; IV de
  la seconde partie (`L:138`, L'esprit de sacrifice, sa nécessité), qui suivait S:52 ; les prières pour la fin de l'oraison (`L:139`) et la
  méthode de la retraite du mois avec la préparation à la mort (`L:140`), qui suivaient S:61. 231 entrées avant, 237 après ; aucun rang ne
  bouge.
- `L:139` et `L:140` (t. I, p. 461-480) sont tapées sur l'image, puis comparées mot à mot et signe à signe à deux lectures de machine :
  les seuls écarts sont des bruits de lecture. Dans `L:139`, le latin et le français, imprimés sur deux colonnes, se suivent. Elles n'ont pas eu de second lecteur.
- L'introduction d'une section, imprimée à la suite d'une méditation, est portée en tête de la suivante ; les titres de section ne sont
  pas repris.

Second regard, par deux lecteurs qui n'avaient pas mes conclusions (PDF 289-361 et 378-510) :

| Méditations | Pages d'échantillon | Mots | Chiffres | Ponctuation, accents | Alinéas |
|---|---|---|---|---|---|
| XXXVII-XLVI, XLIX-LII | 14 | 4 | 0 | 4 | 1 |
| LIII-LV, 2<sup>e</sup> partie I-XIII | 15 | 2 | 0 | 6 | 0 |
| **Total** | **29** (sur 206, soit 14 %) | **6** | **0** | **10** | **1** |

Hors échantillon, une centaine d'autres corrections, dont cinq alinéas avalés et des mots faux à lecture plausible (« limiter » pour
« l'imiter », « fit perfection » pour « la perfection »). Il n'y a **aucun mot illisible** ni restitué.

**Coquilles de l'imprimé** (pages du PDF, t. I). Rendues d'après le sens évident du plomb abîmé : 313 « car », « bonté », 334 « Tunc ». Gardées : 406 (note) « misserrimos », 298 « Eccli. 41. 11. », 308 « I. Tim. 1. 15 », 344 « Ne ne le savez-vous pas ? » et « à me »,
345 « æternum. », 346 « Matth. 10. 25 », 348 « Chrysostôme » et 352 « Chrysostome », 349 « moëlle » et 380 « moelle », 359 « Ps. 58. 7 », 405 « d'un
autre bouche », 413 « les motifs même », 435 « Marc. 21. 24. », 456 (parenthèse jamais ouverte devant « Imit. »), 481 « discite à me », 484 « Hélas » sans
point d'interrogation avant, 485 « Jean. » pour « Joan. », 488 « seul, un secours divin », 489 « proprior », 509 « mes pas, Je veux ». Guillemets mal
appariés dans l'imprimé, gardés : 309, 410, 414, 421, 489.

**Points douteux** : 297 « ces, mille », 338 « la, subtilité », 400 « amour, pour moi », 410, 446, 447, 450, 454, 459, 508 (virgule ou deux-points pris pour des
taches et ôtés) ; 310 « moi-même, et » (gardé) ; 326 « Theccl » (dernière lettre usée) ; 325 « Ps. 110. 9 » et 395 « Exod. 31. 6 » (chiffre cassé) ;
414 et 418, deux points de suspension là où un troisième a pu tomber ; 424 « donnés ; » ; 475 « ce joug » (e barré d'une tache).

**Reste après ce tiers** : S:62 à S:90 et S:92 à S:96 (tome II).

## Parcours ordinaire recomposé : dernier tiers (branche `claude/chaignon-parcours-ordinaire-3`)

Tome II : S:62 à S:90 et S:92 à S:96 (p. 1-252). Même méthode. **Tout le parcours S:1 à S:96 est désormais relu sur les images.**

- **Trois méditations retrouvées**, collées à la précédente et amputées, ajoutées à la fin sans jour : XXXVI (`L:141`, Jésus-Christ au jardin des
  Oliviers, après S:83), XLVI (`L:142`, Résurrection) et XLVII (`L:143`, Ascension), après S:92. 237 entrées avant, 240 après ; aucun rang ne
  bouge.
- Les p. 236-252 (PDF 258-274, méditations L et LI) sont trop marquées par l'encre du verso pour la machine : tapées à la main sur l'image
  (`parcours/mR3.txt`, `manuel.py`), puis toutes relues mot à mot par le second lecteur, qui y a trouvé une seule faute.
- La p. 253 (PDF 275) ouvre la partie de l'année liturgique par un préambule (« Le cycle de l'année liturgique se partage en trois
  époques… ») que le recueil n'a pas. Voir `A_FOURNIR.md`.

Second regard, par deux lecteurs qui n'avaient pas mes conclusions :

| Pages du PDF, t. II | Pages d'échantillon | Mots | Chiffres | Ponctuation, accents | Alinéas |
|---|---|---|---|---|---|
| 23-151 | 15 | 0 | 0 | 7 | 0 |
| 152-215, 222-274 | 16 | 1 | 0 | 9 | 1 |
| **Total** | **31** (sur 246, soit 13 %) | **1** | **0** | **16** | **1** |

Hors échantillon, une centaine d'autres corrections : une ligne et demie sautée (p. 241), quatre « Il » perdus, treize alinéas avalés et des
mots faux à lecture plausible (« oublient », « renouvelle », « je porte »). Une faute de ce genre a pu échapper sur une page non comparée.

**Illisible**, laissé en « […] » : 257 (note de Clément d'Alexandrie) « convers[…]s »,
le milieu du mot est brisé.

**Rétabli sur preuve** : 43 (note 3) « Elegi abjectus esse. Ps. 83. 11 ». Le second chiffre est cassé ; l'arc et le pied qui restent vont avec un 3, et la
même citation porte « Ps. 83 11 » en clair à la page 188.

**Coquilles de l'imprimé** (pages du PDF, t. II). Corrigées (lettre ou accent tombés) : 110 « béissance », 122 « àme », 156 « la pensée e la
volonté », 188 « imitation., je », 189 « consil » ; 158 « pour Salut » est rendu « pour [le] salut ». Gardées : 38 « Eccli. 35. 2. », 48 « nisi id me », 85 « seul à pu », 87
« beatitude », 97 « P. 87. 10. », 110 « meme au-devant », 117 « Benè », 133 « à Patre », 149 « du ces figures », 157 « en homme de bien », 158
« caracteres », 163 « réclamant des droits », 178 « dans la voix », 182 « le Fils de la veuve », 188 « Ps. 140. 8, 4 », 203 « prince des prêtres »,
240 « en les quittant. et », 246 « Assez, Seigneur, Assez ? », 250 « Élie » (pour Héli), 271 « pour lui-même ? ». Guillemets mal appariés
dans l'imprimé, gardés : 135, 206. Point suppléé dans une référence : 47, 51, 102, 107.

**Points douteux** : 70 « ne veut servir » et 177 « cachot, » (traces prises pour des taches), 74 (alinéa certain, tiret douteux), 136 « dicerent : », 168, 169, 182
(note) « Matth. 21. 9 », 201 (notes) « Ibid. 3 » et « Pater... », 211 « vole », 238 « Il monté au ciel » (l'accent n'est qu'un point ; peut-être « monte »),
239 « moment, le ciel », 250 « règle ».

## Clés de jour corrigées (29 déc., branche `claude/chaignon-cles`)

Tous les dimanches après la Pentecôte portaient `T:Pasc7-0` : le jour de la Pentecôte, l'app proposait vingt-deux entrées, et ces
dimanches n'en avaient aucune. Cinquante clés sont corrigées, chacune d'après le titre imprimé.

| N° | Clé |
|---|---|
| V, VI, XI | D:12-24, D:12-25, D:01-06 |
| XIV, XV, XVII | T:Epi1-0, T:Epi2-0, D:02-02 (« Même sujet ») |
| XXXII, XXXIII, XXXVI, XLIV | T:Quadp3-1, T:Quadp3-2, T:Quad1-0 (« Même dimanche »), T:Quad5-4 |
| LXII, LXX, LXXI | T:Pasc3-0, T:Pasc7-1, T:Pasc7-2 |
| LXXX à LXXXII (Fête-Dieu, vendredi, samedi) | T:Pent01-4 à T:Pent01-6 |
| LXXXIII à LXXXVII, LXXXIX (octave) | T:Pent02-0 à T:Pent02-4, T:Pent02-6 |
| LXXXVIII (Sacré-Cœur) | F:sacre-coeur |
| XC, XCII, XCIV à CXI | T:Pent03-0, T:Pent05-0, T:Pent07-0 à T:Pent24-0 |
| CXV, CXIX, CXXVIII, CXXIX, CXXXI, CXXXIII | D:06-24, D:07-19, D:10-02 (« Même sujet »), D:10-04, D:11-01, D:11-02 (« suite ») |
| LXVII (préparation à la Pentecôte, aucun jour imprimé) | L:130, ne sort plus le jour même de la Pentecôte |

- **Sans jour imprimé**, donc laissées en `L:` : VII, VIII, XII, XIII, XVIII, XIX, XLI à XLIII, LIV à LIX, LXVIII, LXXVII, CXII.
- **Pas de méditation dans le livre** pour les 4e et 6e dimanches après la Pentecôte (XCI et XCIII sont de simples renvois, sans entrée).
- **Fin du temps après la Pentecôte** : le dernier dimanche est toujours `Pent24-0` au calendrier de 1954 et reçoit CXI, le jugement
  universel. Les dimanches repris de l'Épiphanie (`Epi4-0` à `Epi6-0`) n'ont pas de méditation chez Chaignon ; Hamon y pourvoit.
- **Date fixe et temporal le même jour** : une date fixe cachait l'autre méditation (sainte Scholastique, le mercredi des Cendres 2027).
  `propresChaignon` (`meditations.ts`) propose les deux, celle de l'office du jour d'abord. Hamon et les recueils de l'utilisateur
  gardent leur règle.
- **Réglages de l'utilisateur** : une correction tient au recueil et au rang (`surcharge:chaignon:<rang>`), jamais à la clé ; un lien vers le
  recueil aussi (`?r=chaignon&n=<rang>`). Aucun rang ne bouge : rien n'est à reprendre. Un recueil personnel garde sa propre clé.
- Les œuvres propres à ces entrées (`illustrations.json`) suivent les nouvelles clés.
- Essai : `meditations.test.ts`, sur les années 2026 à 2030.

## Parcours renuméroté (branche `claude/chaignon-renumerotation`)

Dix méditations retrouvées reviennent à leur place imprimée. Contrôle sur l'image des tables (t. I, p. 481-492 ; t. II, p. 553-560) : première partie, I à
LV ; seconde partie, I à LI ; **106 méditations, mêmes numéros et mêmes pages, sans trou ni doublon** (essai dans `meditations.test.ts`).

**Les clés S: citées plus haut, et dans les scripts et décisions de relecture, sont les anciennes.** Correspondance :

| Ancienne | Nouvelle | | Ancienne | Nouvelle |
|---|---|---|---|---|
| S:1 à S:10 | inchangées | | S:41 à S:52 | + 6 (S:47 à S:58) |
| L:131 (XI) | S:11 | | L:138 (IV) | S:59 |
| S:11 à S:15 | + 1 (S:12 à S:16) | | S:53 à S:83 | + 7 (S:60 à S:90) |
| L:132 (XVII) | S:17 | | L:141 (XXXVI) | S:91 |
| S:16 à S:32 | + 2 (S:18 à S:34) | | S:84 à S:92 | + 8 (S:92 à S:100) |
| L:133, L:134 (XXXV, XXXVI) | S:35, S:36 | | L:142, L:143 (XLVI, XLVII) | S:101, S:102 |
| S:33 à S:40 | + 4 (S:37 à S:44) | | S:93 à S:96 | + 10 (S:103 à S:106) |
| L:135, L:136 (XLV, XLVI) | S:45, S:46 | | | |

- Restent hors du parcours : `L:137`, `L:139`, `L:140`.
- Outil : `engine/recueils/relecture/chaignon/renumeroter.py` (une seule fois). Seules les clés changent, et `partie` pour les dix ; textes et
  rangs sont identiques.
- Suivent : quinze règles d'œuvres (`illustrations.json`), les essais. Le programme et le jardin ne citent aucune clé S:. Sur
  l'appareil, corrections et liens tiennent au rang : rien à reprendre.
- Effet en 2026-2027 : rien ne change jusqu'au 24 mai 2027 (S:10) ; ensuite la suite se décale, et le parcours recommence au 107e jour
  ordinaire au lieu du 97e.

## Second regard sur toutes les pages du parcours (branche `claude/chaignon-second-regard`)

Demande : ne plus s'en tenir à un échantillon. **Les 708 pages du parcours (S:1 à S:106, clés nouvelles) sont comparées en entier à l'image**,
notes comprises, par des lecteurs indépendants, un lot de six à neuf méditations chacun. `L:139` et `L:140` (20 pages), qui n'avaient pas eu
de second lecteur, le sont aussi : aucune faute.

| Méditations | Pages | Mots | Chiffres | Signes, accents | Alinéas | Notes mal rangées | Fautes par page |
|---|---|---|---|---|---|---|---|
| S:1 à S:55 (t. I, 1<sup>re</sup> partie) | 372 | 9 | 0 | 21 | 6 | 0 | 0,10 |
| S:56 à S:68 (t. I, 2<sup>e</sup> partie) | 84 | 3 | 0 | 8 | 1 | 0 | 0,14 |
| S:69 à S:106 (t. II) | 252 | 3 | 1 | 3 | 1 | 2 | 0,04 |
| **Total** | **708** | **15** | **1** | **32** | **8** | **2** | **0,08** |

Soit **58 écarts avec l'imprimé, un pour douze pages** (dont les huit coquilles ci-dessous) ; tous traités. La première lecture est donc assez sûre pour le sens, mais pas sans faute.

- **Sept vraies fautes de mot** : « 2° » perdu (S:29), « et » perdu (S:32), « approche » pour « rapproche » (S:35), « le » perdu (S:39), « avez »
  pour « ayez » (S:42), « axiome » pour « axiôme » et « omnis » pour « omnia » (S:58).
- **Huit coquilles évidentes de l'imprimé**, que la première lecture avait corrigées en silence : « éloigne » (S:8), « la duré de l'éternité » (S:12),
  « dammé » (S:16), « jusfier » (S:28), « Les niclinations naturelles » (S:58), « en fasant ce sacrifice » (S:79), « Contempter les personnes »
  (S:80), « la salle du consil » (S:95). Règle de la bibliothèque : la forme juste est affichée, la forme imprimée est gardée dans `note_interne`. De
  même pour « cnm aliis » (S:45) et le « o » non venu d'« obéissance » (S:83). La liste `second_regard_29dec.tsv` les compte, car elle suit l'imprimé.
- **Deux notes étaient sous la méditation voisine** : « Ama nesciri… » passe de S:71 à S:70, « Mandavit unicuique… » de S:88 à S:89. Les 103 jonctions
  entre méditations ont ensuite été contrôlées sur l'image : il n'y en a pas d'autre.
- Les mots corrigés ont été revus une seconde fois sur l'image par un autre regard que celui de leur lecteur.

**Mots signalés par la session principale**, vus sur l'image : l'imprimé les porte bien ainsi, ils sont gardés. « fondamentum » (S:30), « pecasse »
(S:23), « constraverat » (S:17), « misserrimos » (S:53), « Cumpuncti » (S:52), « Theccl » (S:42), « propitiato » (S:50), « contempsisse » (S:41).

**Restent douteux, texte laissé tel quel** :

- S:102, p. 238 du PDF, « Il monté au ciel » : un point rond au-dessus du « e », accent mal venu ou tache.
- S:90, p. 158, « pour [le] salut des âmes » : le mot manque à l'impression, un blanc le remplace.
- S:83, p. 110, « obéissance » : le « o » n'a pas marqué. S:45, p. 354, « cum aliis » : le « u » est retourné.
- S:104, p. 257, note 11, « convers[…]s » : lettres détruites, toujours illisibles.
- S:4, p. 73, après « saint Anselme », et une trentaine de notes : un point du texte ne se voit pas ou ressemble à une virgule usée. Il est gardé ; seules les virgules
  nettes sont reprises.

Liste complète, page par page : `engine/recueils/relecture/chaignon/second_regard_29dec.tsv` (appliquée par `second_regard.py`). Aucun rang ne change.

## Second regard sur toute l'année liturgique (30 décembre)

Demande : l'échantillon de 13 % ne suffisait pas. Les 813 pages (méditations I à CXXXIII, introduction de l'Avent comprise) ont été comparées en
entier à l'image, notes comprises, par des lecteurs qui n'avaient pas fait le texte. Corrections : `engine/recueils/relecture/chaignon/second_regard_annee_30dec.tsv`
(119 lignes), portées par `second_regard_annee.py`. Les corrections de mots, et la plupart des coquilles, ont été revues une seconde fois sur l'image.

| Faute | Nombre |
|---|---|
| Mot (« et » perdu, « continué », « Il a entendu », « Jesus », « cæteri », « pélerins ») | 6 |
| Chiffre (S. Cyp. Ep. 54, et non 84) | 1 |
| Signe | 50 |
| Alinéa | 8 |
| Note rangée dans la méditation voisine | 3 |
| Coquille de l'imprimé que le texte reproduisait | 36 |

Soit 68 fautes de transcription, une pour douze pages, comme dans le parcours, presque toutes de ponctuation. Les coquilles corrigées gardent leur forme
imprimée dans `note_interne`.

- **Notes déplacées** : « Fortis est ut mors… » revient à saint François de Sales ; « Ecce venio… » à la Purification (XVI) ; « Sapientiæ solium… » à saint
  François Xavier. Les notes suivantes sont renumérotées.
- **Date corrigée** : saint Bernard, « l'an 1191 » devient 1091 ; la page suivante le fait mourir en 1153 à soixante-trois ans.
- **Préambule de l'année liturgique** (t. II, p. 253) transcrit, ajouté à la fin (`L:141`), hors de la journée.

### Laissé tel quel

- Références qui paraissent fausses dans le livre : t. II, p. 500 (Rom. 89) ; t. III, p. 69 (Jean 10. 11), p. 220 (Jean. 19. 26), p. 297 (Ps. 84. 90), p. 395 (Luc. 2. 41 ;
  Ephes. 4. 3), p. 422 (Eccli. 4. 81), p. 503 (Ps. 30. 20).
- Dates qui paraissent fausses, sans preuve dans la page : naissance de saint Augustin le 13 octobre 354 (p. 439), canonisation de sainte Térèse en 1621 (p. 484).
- T. III, p. 165, note « Ps. 67 » : verset effacé. P. 506, note : « acceptabili altaris suffragia juvari », latin fautif dans le livre.
- T. III, p. 163, « que fut la transformation » ; p. 352, « revêtus de ses droits » ; p. 358, « insensible à tout !. » : imprimé ainsi.
- Non repris : l'avis en italique qui suit la dernière méditation (t. III, p. 516, Société de saint Michel) et les annexes du tome III (à partir de la p. 517).

