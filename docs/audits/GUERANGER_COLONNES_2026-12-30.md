# Guéranger : latin et français mêlés ligne à ligne (30 décembre 2026)

Branche `claude/gueranger-colonnes-melees` : tomes I à XI et XV, et saint Alban au t. XII. Branche `claude/gueranger-tomes-12-14`
(2 janvier 2027) : tomes XII à XIV, et les neuf pages du tome XV qui restaient. Toutes les
lectures **signalées** des quinze tomes sont faites ; voir « Ce qui n'a pas été relu ».

## Le défaut
*L'Année liturgique* imprime les textes de l'Eglise sur deux colonnes, latin et français. La lecture automatique de certains tomes a lu
les lignes de gauche à droite : le latin et le français se retrouvaient mêlés, parfois mot à mot. Le premier repérage a retenu 180 lectures
sur les 15 tomes (saint Alban compris). Cette tranche en corrige 68 ; les autres sont aux tomes XII à XIV.

## La méthode
- Chaque passage à colonnes est relu sur l'image de la page : français de la colonne française, latin de la colonne latine, latin d'abord, puis
  français. **Cette première lecture ne suffisait pas** : voir « Relecture du 1er janvier 2027 ».
- **Liste complète avant / après, avec la page du livre** : `engine/recueils/relecture/gueranger/colonnes/liste_avant_apres_1.tsv`
  (2 957 changements ; 114 sans page retrouvée, marqués « ? »).
- Titres courants, signatures de cahier et appels de note ôtés ; mots coupés en fin de ligne recollés ; strophes rendues à leurs alinéas.
- Notes de bas de page prises dans le texte : relues, et rangées en fin de lecture sous « Notes », avec la page, ou à la suite de l'alinéa.
- Aucune entrée ajoutée, retirée ou déplacée ; les lectures qui portent une `source` propre ne sont pas touchées.

## Relecture du 1er janvier 2027
Le premier jet laissait des mots perdus ou mal lus, des notes dans le texte et des pièces encore croisées. Trois lectures de plus ont été faites
**sur l'image**, par des lecteurs qui n'avaient pas fait le premier jet :

| Lecture | Ce qui est relu | Corrections |
|---|---|---|
| 1 | 1 333 endroits où la lecture automatique neuve et le texte ne disaient pas la même chose ; 132 suites de colonnes | 589, dont 69 suites remises dans l'ordre |
| 2 | 573 pages entières : celles corrigées par la première, et les douteuses | 1 466, dont 51 suites |
| 3 | 224 passages : mots changés, suites déplacées, doutes ; et 40 pages prises au hasard parmi les jamais relues | 256, dont 22 suites |

- Chaque correction, avec l'image du scan : `engine/recueils/relecture/gueranger/colonnes/relecture_image.tsv`.
- Les derniers doutes sont tranchés sur l'image à la main (ligne « à la main » du même fichier).
- Appels de note que la lecture automatique avait rendus par des signes sans suite (« ■' », « -. ») : 48 ôtés. Les astérisques des répons restent.
- T. XI, 8e dimanche : une page numérisée deux fois était répétée au milieu du texte ; la répétition est ôtée.

**Les pages restantes (soir du 1er janvier 2027).** Les 1 030 pages de ces lectures que personne n'avait encore comparées au livre ont été lues
en entier sur l'image (lecture 4 du même fichier), puis chaque correction proposée a été contrôlée sur l'image par un second lecteur : 275
corrections de mots, de ponctuation ou de titres, et 30 suites d'alinéas remises dans l'ordre du livre, dans 40 lectures. Une correction que le
second lecteur refusait n'a pas été faite. Les notes de bas de page restées dans le texte du tome XV y sont laissées, à leur place.

## Tomes XII à XIV (2 janvier 2027)
49 lectures, 810 pages, lues en entier sur l'image (lecture 5 du même fichier) ; chaque correction est contrôlée sur l'image par un second lecteur,
qui en a refusé deux.

- 356 suites d'alinéas récrites d'après le livre (colonnes mêlées, latin d'abord), 1 693 corrections de mots, 205 notes sorties du texte.
- Notes de bas de page de 28 lectures : 283 pages recopiées par deux lecteurs séparés ; six écarts, tranchés sur l'image.
- Contrôle par la machine : chaque mot comparé à une lecture automatique neuve. Aucun passage perdu, aucun mot sans trace dans le livre.
- T. XV, neuf pages (image du scan n231, 240, 259, 265, 283, 338, 341-343) : lues en entier, conformes.
- Appels de note restés dans ces textes : ôtés, comme dans les autres tomes.

## Ce qui n'a pas été relu
- Un lecteur peut laisser passer une faute : il reste sans doute quelques coquilles de lecture automatique, bien moins qu'avant.
- Environ 80 lectures des tomes XII à XIV n'étaient **pas signalées** par le compte ; elles n'ont eu que la relecture du 26 décembre
  (`RELECTURE_GUERANGER_2026-12-26.md`). Il y reste des bouts de colonnes mêlées et des mots abîmés (vus : saint Laurent au t. XIII, saint Louis
  au t. XIV). À relire sur l'image.
- T. XIV, p. 270 : le bord de la page est caché par la reliure ; les mots perdus sont marqués […] (`A_FOURNIR.md`).
- Quelques points mis pour des virgules peuvent rester, là où les deux lectures automatiques s'accordaient.
- **Jours collés à la veille** : dans plusieurs tomes, la lecture d'un jour (saint Laurent, saint Louis, saint Martin…) suit celle de la veille
  dans la même entrée. Rien n'est perdu, mais elle ne se montre pas à son jour. À séparer dans une PR à part.

## Coquilles imprimées, gardées telles quelles (choix)
- T. III et IV : « cemplex », « alaciter ».
- T. I : « dans ce derniers temps, de son autorités doctrinale » (p. 441).
- T. VIII : « Gloire sont donc à lui » (p. 614), « sucepit », « Resssuscité », « main perfidie », « lætitabat », « ænesi », « dextruxisti », « Deinuntius », « resurrctionis »,
  « et purgemur », « Paridisi gaudiis », « autoritate », « Christus. invictus leo ».
- T. IX : « Contorbéry », « tenant la place Christ », « aujourdh'ui ».
- T. X : « petioso », « imcommensurable », « syriennne », « un seule Dieu », « faiblssee ».
- T. XI : « cujut », « solicito », « ce tempe-là », « catulolorum leonum », « blicanus Jejuno », « lui dît » ; points finals absents.
- T. XII à XIV, **à soumettre** : « posséde », « vètement », « lorqu'en » (XII) ; « Commé Salomon », « l'eternelle Sagesse »,
  « Seignenr », « confeecrat », « gestentibus », « cœii » (XIII) ; « ramenes », « mensen », « Lovi », « résultals », « toulez » (XIV).
- T. XV : « obervasti », « anplexus », « veneratioa neet », « allégrese », « effors », « relliquias », « judica sua », « pemières », « Dédicaec »,
  « Apotolorum », « chuchottaient », « duqeul », « Josaphatum », « Clément, and his basilica », « Jésus Christ », « hic pauper et medicus » (p. 350 ;
  « modicus » p. 351).

## Coquilles imprimées, rendues par le mot juste
Le fichier portait déjà le mot juste ; il n'a pas été remplacé par la faute du livre : « louginquis », « centulit », « s'éléver », « inchouvit »,
« hortatisquæ », « prœdictæ » (IV), « de ssiècles », « parentiubs », « plûtôt »,
« auctotate » (IV), « le lien que que son bienfaiteur » (VIII, p. 130).

## Coquilles imprimées, mises en forme
Espace ou lettre manifestement déplacée : « hon nêtes », « pro noncé », « d emon », « sut l'autel » (sur), « sois gnéri » (guéri), « Qu'ilsse lève »,
« les tempétes », « otez » (ôtez), « la prie r » (XIII) ; t. XII, p. 251-252, deux fins de ligne interverties par l'imprimeur : « son épouse l'an /
que-là stérile, lorqu'en jus- / mil deux cent » rendu par « son épouse jusque-là stérile, lorqu'en l'an mil deux cent ».

## Lettres usées ou tachées, rendues d'après leur trace
« Dimanche », « qu'on », « elle ne suit point », « HONOREZ de votre bien le Seigneur », « substitué » (XI, pp. 101, 103, 227, 320) ;
« Que l'oblation » et « comedi. » (IV), « Seigneur », « Chaire de Pierre », « lumière, saint Léon », « ruisseaux », « Fille de Madeleine »,
« perductus est », « la violence », « frequentatur. » (VIII), « Pie VII inscrivit » (IX), « die », « Deo », « per », « mort ; alors »,
« est huic : », « deprecamur : », « d'affliction », « in cœlis est : », « Je vous le dis » (XI), et au t. XV : « trépas », « à ce point »,
« regarde », « travail », « aujourd'hui », « purifie », « simpliciter », « l'enfer », « SEIGNEUR », « membres. », « éclatante », « litori »,
« défenseur », « solennellement », « céleste », « Tantôt », « jouir », « la famille surtout », « Où en serions-nous », « l'Epoux. »,
« vivendi rationem » (XIII), « redevable à » (XII), « saint Epiphane », « firent voir », « l'année 1739 », « la vanité. Enseignez », « décembre. Léon XIII ».

## Manques et doublons du scan
- T. XI, p. 232-233 : absentes ; une oraison s'arrête au milieu d'un mot, en latin et en français (`A_FOURNIR.md`).
- T. XI, p. 130-131 : numérisées deux fois ; la répétition est ôtée.

## Empêcher le retour
`app/src/lib/gueranger-colonnes.test.ts` compte, dans chaque alinéa des quinze tomes, les changements de langue rapprochés. Avant : 125 alinéas
signalés aux tomes I à XI et XV ; après, pour les quinze tomes : 10, tous connus et nommés dans l'essai (quatre leçons latines d'une seule langue, six alinéas français qui citent du latin). Il
vérifie aussi cinq passages mot pour mot. Il ne voit pas un mélange court ou isolé.

## Les 68 lectures
| Tome | Lecture | Pages du livre | Changements |
|---|---|---|---|
| 1 | Le Vendredi de la Quatrième Semaine de l'Avent (`T:Adv4-5`) | 293-295, 297-299, 306 | 17 |
| 1 | L'Immaculée Conception de la Très Sainte Vierge (`D:12-08`) | 434, 437-438, 443, 447-459, 461, 465-474 | 63 |
| 3 | Saint Hilaire, évêque et docteur de l'Église (`D:01-14`) | 281-289, 291-295, 298-299 | 35 |
| 3 | Sainte Agnès, vierge et martyre (`D:01-21`) | 396, 398-403, 405-408, 410-411 | 27 |
| 4 | Le Cinquième Dimanche après l'Epiphanie (`T:Epi5-0`) | 115-121, 123-127, 129, 131-132, 134-139, 141-142, 144-146, 148-161, 163-166 | 108 |
| 4 | L'Apparition de l'Immaculée Vierge Marie (`D:02-11`) | 504-508, 510-511 | 11 |
| 4 | Sainte Colette, vierge (`D:03-06`) | 521-527 | 15 |
| 8 | Le Deuxième Dimanche après Pâques (`T:Pasc2-0`) | 157-159, 161-162, 165, 167, 170-174, 176-177, 179-181, 183-185, 188, 190-197, 201-206, 209-210, 212, 214, 216-231, 233, 235-236, 239-245, 248, 250-252, 255, 258-269, 272-273 | 249 |
| 8 | Saint François de Paule, confesseur (`D:04-02`) | 320-322 | 3 |
| 8 | Saint Léon le Grand, pape et docteur de l'Église (`D:04-11`) | 345-350, 352-353 | 23 |
| 8 | Saint Herménégilde, martyr (`D:04-13`) | 354-359 | 16 |
| 8 | Saint Anselme, évêque et docteur de l'Église (`D:04-21`) | 378-379, 381-388 | 23 |
| 8 | Saint George, martyr (`D:04-23`) | 397-402 | 12 |
| 8 | Saint Fidèle de Sigmaringen, martyr (`D:04-24`) | 406-410, 412, 416-417, 421-427 | 35 |
| 8 | Saint Paul de la Croix, confesseur (`D:04-28`) | 435, 438, 440-443, 446 | 16 |
| 8 | Saint Pierre, martyr (`D:04-29`) | 449-450, 452-455 | 14 |
| 8 | Sainte Catherine de Sienne, vierge (`D:04-30`) | 461-465, 467-469, 471 | 19 |
| 8 | Saint Philippe et saint Jacques le Mineur, apôtres (`D:05-01`) | 474-483 | 29 |
| 8 | Saint Athanase, évêque et docteur de l'Église (`D:05-02`) | 488-497, 499-500, 504, 506-521 | 68 |
| 8 | Saint Alexandre, pape et martyr (`D:05-02`) | 524-525 | 5 |
| 8 | Sainte Monique, veuve (`D:05-04`) | 528-536 | 17 |
| 8 | Saint Pie V, pape (`D:05-05`) | 541, 545-552 | 16 |
| 8 | Saint Jean Devant la Porte Latine (`D:05-06`) | 558-559 | 6 |
| 8 | L'Apparition de saint Michel Archange (`D:05-08`) | 570-581 | 26 |
| 8 | Saint Gordien et saint Epimaque, martyrs (`D:05-10`) | 601-602 | 5 |
| 8 | Les saints Nérée et Achillée, martyrs, et sainte Domitille, vierge et martyre (`D:05-12`) | 605-610 | 9 |
| 8 | Saint Pancrace, martyr (`D:05-12`) | 613-615 | 3 |
| 8 | Saint Jean Népomucène, martyr (`D:05-16`) | 625-629, 631 | 15 |
| 8 | Saint Pascal Baylon, confesseur (`D:05-17`) | 632-644 | 24 |
| 8 | Saint Yves, confesseur (`D:05-19`) | 655-659 | 10 |
| 8 | Saint Jean-Baptiste de la Salle, confesseur (`D:05-15`) | 661-666 | 16 |
| 9 | La Fête de Notre-Dame Auxiliatrice (`D:05-24`) | 506-507, 509, 512-514, 516-523, 525 | 23 |
| 9 | Saint Grégoire VII, pape et confesseur (`D:05-25`) | 526, 535-536, 538-540, 547, 549, 553-554, 556, 558-572 | 48 |
| 9 | Saint Philippe Néri, confesseur (`D:05-26`) | 581, 583-589 | 10 |
| 9 | Saint Bède le Vénérable, confesseur et docteur de l'Église (`D:05-27`) | 600-604 | 12 |
| 9 | Saint Augustin, évêque, apôtre de l'Angleterre (`D:05-28`) | 611-617, 619-620 | 21 |
| 9 | Saint Ferdinand III, roi de Castille, confesseur (`D:05-30`) | 630-638 | 16 |
| 9 | Sainte Angèle de Mérici, vierge (`D:05-31`) | 641-645 | 13 |
| 10 | La Fête de la Très Sainte Trinité (`T:Pent01-0`) | 127-128, 130-132, 134-135, 137, 139-141, 143-145, 147-162, 164-165, 168-172, 175-179, 181, 184, 188, 191-198, 200-207, 209, 212, 214-217, 221, 223-225, 232-234, 236-240 | 144 |
| 10 | Le Troisième Dimanche après la Pentecôte (`T:Pent03-0`) | 565-579 | 29 |
| 11 | Le Quatrième Dimanche après la Pentecôte (`T:Pent04-0`) | 101-102, 104-108, 112-114, 116-127, 131-134, 137, 139, 141-145, 147, 150-166, 168-174, 176-180, 182-183, 185-187, 189-193, 195-199, 201-202 | 188 |
| 11 | Le Huitième Dimanche après la Pentecôte (`T:Pent08-0`) | 203, 207-208, 210, 212, 214-215, 217-219, 221-235, 237-239, 241-245, 249-251, 253-263, 266-269, 271-274 | 109 |
| 11 | Le Dixième Dimanche après la Pentecôte (`T:Pent10-0`) | 275-280, 282-283, 285, 287-293, 295-302, 304-308, 310-316, 319-324 | 99 |
| 11 | Le Dix-Septième Dimanche après la Pentecôte (`T:Pent17-0`) | 443-445, 447-451, 453-464, 468-474 | 64 |
| 11 | Le Vingt-Troisième Dimanche après la Pentecôte (`T:Pent23-0`) | 583-625 | 112 |
| 11 | Le Quatrième Dimanche après l'Epiphanie (`T:Epi4-0`) | 626-636 | 24 |
| 15 | La Fête de Tous les Saints (`D:11-01`) | 53, 65-87, 89-119 | 140 |
| 15 | La Commémoration des Morts (`D:11-02`) | 114, 121-134, 136-198, 200 | 228 |
| 15 | Troisième Jour dans l'Octave de la Toussaint (`D:11-03`) | 202-223 | 49 |
| 15 | Saint Hubert, évêque et confesseur (`D:11-03`) | 224-226 | 5 |
| 15 | Saint Charles, évêque et confesseur (`D:11-04`) | 227-241, 243 | 47 |
| 15 | Cinquième Jour dans l'Octave de la Toussaint (`D:11-05`) | 245-252 | 16 |
| 15 | Sixième Jour dans l'Octave de la Toussaint (`D:11-06`) | 253-261 | 21 |
| 15 | Septième Jour dans l'Octave de la Toussaint (`D:11-07`) | 262-264, 266-271 | 25 |
| 15 | Le Jour Octave de la Toussaint (`D:11-08`) | 272-278, 280, 282-288, 290-308, 310-318 | 105 |
| 15 | La Dédicace de la Basilique du Très Saint Sauveur (`D:11-09`) | 319-337, 340-358 | 106 |
| 15 | Saint Martin Ier, pape et martyr (`D:11-12`) | 359-365 | 18 |
| 15 | Saint Didace, confesseur (`D:11-13`) | 366-382 | 38 |
| 15 | Sainte Gertrude, vierge (`D:11-15`) | 383-394 | 24 |
| 15 | Saint Grégoire le Thaumaturge, évêque et confesseur (`D:11-17`) | 395-401 | 21 |
| 15 | La Dédicace des Basiliques des Saints Apôtres Pierre et Paul (`D:11-18`) | 402-412 | 27 |
| 15 | Sainte Élisabeth de Hongrie, duchesse de Thuringe (`D:11-19`) | 413-428 | 37 |
| 15 | Sainte Cécile, vierge et martyre (`D:11-22`) | 442-462 | 55 |
| 15 | Saint Clément Ier, pape et martyr (`D:11-23`) | 463-466, 468-476 | 35 |
| 15 | Saint Jean de la Croix, confesseur (`D:11-24`) | 477-493, 495-498, 500-507 | 72 |
| 9 | Saint Bernardin de Sienne, confesseur (`D:05-20`) | 498-503 | 11 |
| 9 | Saint Jean Ier, pape et martyr (`D:05-27`) | 605-609 | 17 |
| 12 | Saint Alban, premier martyr de l'Angleterre (`D:06-22`) | 638, 641-645 | 13 |
