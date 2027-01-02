# Somme, Iª q. 50 à 119 et Iª-IIæ q. 1 à 17 : le français relu face au latin (2 janvier 2027)

Chaque paragraphe du français de Lachat a été relu face au latin léonin (un lecteur, puis un contrôleur).
Chaque point signalé a ensuite été vu sur l'image des deux éditions, 1880 et 1855.

Règle : une erreur de recopie se corrige ; une faute de 1880 se corrige si 1855 a le bon mot ; une faute que 1855 porte aussi reste, et se note ici.

Aucun texte décalé, aucune erreur de mot dans la recopie.

## Corrigé

- Espaces autour du trait d'union (imprimées ainsi, sans valeur) : q. 73 « Jésus-Christ », « lui-même » ; q. 74 « quelques-unes », « vingt-quatre » ;
  q. 76 « au-dessus », « elle-même ».
- Mot composé coupé en fin de ligne, mal recollé par l'outil : Iª-IIæ q. 4 a. 3, « ici-bas » ; q. 6 a. 6, « au-dehors » ; q. 17 a. 5, « dès-lors ».
- Mot coupé en fin de ligne, mal recollé par l'outil : q. 12 a. 13 et q. 62 a. 4, « quelques-uns » (et non « quel-ques-uns »).
- Faute de 1880, corrigée d'après 1855 : q. 78 a. 3, obj. 3, virgule après « du froid et du chaud ».

## Fautes du livre qui renversent ou changent le sens

Les deux éditions les portent. Décision de l'utilisateur, 2 janvier 2027 : « Fautes de la Somme : garder, avec une note. »
Le mot du livre reste ; sous le passage, une note encadrée donne les mots du livre, ceux du latin et le sens de la dernière colonne.
Les notes sont dans `engine/somme/notes_latin.tsv` (une par ligne du tableau ; deux pour q. 84 a. 5, au titre et à l'objection 1).
Une nouvelle ligne du tableau demande sa note : l'essai `somme.test.ts` le vérifie.

| Article | Page du scan | Ce que porte le livre | Ce que dit le latin |
| --- | --- | --- | --- |
| q. 51 a. 1, obj. 3 | II, 456 | la vie est plus parfaite dans l'ange que dans l'animal | que dans l'ame |
| q. 53 a. 1, sed contra | II, 477 | (le Christ) descendit aux enfers après la résurrection | descendit aux enfers selon son ame |
| q. 53 a. 3, rép. 3 | II, 490 | quand le temps est discret | quand le temps est continu |
| q. 58 a. 7, obj. 2 | II, 565 | si la connoissance vespertinale ne différoit pas de l'autre | si elle en différoit |
| q. 61 a. 2, obj. 1 | II, 600 | il paroît que les anges n'ont pas été créés de toute éternité | qu'ils ont été créés de toute éternité |
| q. 64 a. 3, rép. 3 | II, 686 | la douleur du bien perdu révèle la bonne volonté | révèle la bonne nature |
| q. 65, annonce du traité | III, 11 | les eaux au-dessus du firmament séparées des eaux « au-dessus » | des eaux au-dessous |
| q. 66 a. 1, rép. 5 | III, 31 | l'Ecriture nomme le ciel et la terre | nomme la terre et l'eau |
| q. 66 a. 1, rép. 5 | III, 32 | que le feu ait été représenté par le feu | le feu représenté par le ciel |
| q. 67 a. 3, corps | III, 50 | aucune forme substantielle n'est pas sensible | aucune n'est sensible |
| q. 70 a. 2, obj. 5 | III, 86 | la lune ne préside pas à la nuit quand elle est pleine ; créée pleine | quand elle est nouvelle ; créée nouvelle |
| q. 71 a. 1, rép. 4 | III, 97 | entre les animaux célestes et aquatiques | terrestres et aquatiques |
| q. 73 a. 2, corps | III, 108 | s'être reposé dans ses œuvres | s'être reposé de ses œuvres, non dans ses œuvres |
| q. 76 a. 3, obj. 3 | III, 164 | on est animal par l'ame nutritive | par l'ame sensitive |
| q. 76 a. 6, sed contra | III, 180 | l'accident est postérieur à la puissance | à la substance |
| q. 77 a. 5, rép. 3 | III, 206 | produit par l'être sensible | par l'être qui sent |
| q. 78 a. 4, corps | III, 231 | la puissance sensitive étant dans l'acte de l'organe | étant l'acte de l'organe |
| q. 79 a. 2, obj. 1 | III, 239 | l'intellect est passif sous le rapport de la matière | toute chose est passive selon la matière |
| q. 79 a. 4, corps | III, 249 | en traitant de l'acte possible | de l'intellect possible |
| q. 79 a. 9, rép. 1 | III, 266 | toute sorte de participation suffit | toute sorte de partage (partition) |
| q. 80 a. 2, rép. 2 | III, 284 | l'appétit naturel | l'appétit intellectif |
| q. 82 a. 4, rép. 1 | III, 306 | ces puissances s'excluent réciproquement | s'incluent |
| q. 84 a. 2, obj. 1 | III, 327 | par les images des corps le saint docteur entend les corps eux-mêmes | l'ame connoît les corps par leurs images |
| q. 84 a. 4, corps | III, 336 | les formes participent de l'ame et de la matière, et en tiennent l'intelligence et l'être | c'est l'ame et la matière qui participent des formes |
| q. 84 a. 5, titre et obj. 1 | III, 340 | les êtres immatériels | les choses matérielles |
| q. 84 a. 5, corps | III, 343 | toutes les choses ne sont pas connues dans les raisons éternelles | elles y sont connues, mais non comme si l'on voyoit ces raisons mêmes |
| q. 85 a. 3, corps | III, 372 | quelqu'un qui sait une chose distinctement est encore en puissance | qui la sait indistinctement |
| q. 85 a. 8, sed contra | III, 387 | l'indivisible est connu par abstraction | par privation |
| q. 86 a. 3, corps | III, 397 | les raisons universelles des choses sensibles | des choses qu'on peut savoir (scibilium) |
| q. 87 a. 3, rép. 2 | III, 411 | l'acte et la perfection de la nature intelligible | de la nature matérielle connue |
| q. 88 a. 1, corps (4°) | III, 419 | les moyens qui conduisent à la fin d'une espèce | les êtres de l'espèce, qui atteindroient rarement leur fin |
| q. 88 a. 1, rép. 2 | III, 421 | les ressemblances des choses, abstraction faite des images | les ressemblances tirées (abstraites) des images |
| q. 89 a. 6, rép. 3 | III, 445 | non d'une manière juste, c'est-à-dire purement par plaisir | non justement, c'est-à-dire avec plaisir (ce qui manque, c'est le plaisir) |
| q. 89 a. 8, obj. 1 | III, 448 | que Moïse avertisse mes cinq frères | pas de nom ; dans l'Evangile, c'est Lazare |
| q. 90 a. 4, obj. 1 | III, 459 | le corps a pour fin l'ornement | le corps fut fait à la fin de l'œuvre d'ornement |
| q. 90 a. 4, corps | III, 461 | l'ame, aussi bien que le corps, a été produite à part dans les œuvres | « à part » n'est pas dans le latin et va contre la suite |
| q. 91 a. 2, rép. 2 | III, 468 | ne peuvent être engendrés par l'influence d'un corps céleste | par la seule vertu d'un corps céleste |
| q. 91 a. 4, obj. 5 | III, 474 | l'ame, d'après saint Augustin, ne fut pas faite avant le corps | fut faite avant le corps |
| q. 92 a. 3, rép. 1 | III, 484 | et s'il n'y a qu'un agrandissement dans les dimensions | sans addition, sinon en ce qu'elle reçoit de plus grandes dimensions |
| q. 93 a. 6, rép. 4 | III, 505 | ni dans la vision corporelle ni dans la vision intellectuelle | ni dans la vision spirituelle (par images) |
| q. 93 a. 7, obj. 1 | III, 505 | selon que nous dirigeons notre être et notre connoissance | selon que nous aimons notre être et notre connoissance |
| q. 93 a. 7, rép. 3 | III, 508 | ne sont pas seulement trois puissances | ne sont pas trois puissances |
| q. 93 a. 8, corps | III, 510 | n'est pas spécifiquement la même chose que l'amour | l'amour non plus n'est pas de même espèce |
| q. 93 a. 8, rép. 3 | III, 512 | la mémoire, la connoissance et l'amour de Dieu n'existent en nous que par la grace | la connoissance et l'amour méritoires |
| q. 94 a. 1, corps | III, 519 | les rayons de son incommunicable vérité | de sa vérité immuable |
| q. 94 a. 4, corps | III, 528 | fuite naturelle du péché | fuite tranquille du péché |
| q. 95 a. 3, sed contra | III, 536 | revêtu de charité | resplendissant de clarté |
| q. 95 a. 3, corps | III, 537 | quoique le péché, la douleur et la misère répugnent | car le péché, la douleur et la misère répugnent |
| q. 96 a. 3, rép. 3 | III, 549 | et sans autre défaut dans la nature elle-même | sans aucun défaut de la nature |
| q. 96 a. 4, corps | III, 551 | qui a la charge de gouverner et de diriger des enfants | des hommes libres |
| q. 97 a. 2, rép. 4 | III, 557 | par les conditions mêmes de son existence, laquelle repoussoit tout objet nuisible | par sa propre raison, qui pouvoit éviter ce qui nuit |
| q. 98 a. 2, obj. 4 | III, 567 | Donc la virginité n'eût pas été altérée | donc l'union des sexes n'eût pas existé |
| q. 98 a. 2, rép. 2 | III, 569 | de cette autorité suprême qui leur donna l'empire sur toutes choses | de qui ils reçurent le commandement universel |
| q. 101 a. 2, corps | III, 585 | les puissances inférieures entravées | les puissances sensitives intérieures |
| q. 103 a. 5, corps | III, 607 | la cause non immédiate de chaque chose en particulier | la cause, non d'un seul genre de choses en particulier |
| q. 104 a. 2, corps | III, 624 | le mouvement divin | le mouvement diurne |
| q. 104 a. 4, obj. 2 | III, 627 | ne peut pas se mouvoir pendant un temps infini | ne peut pas mouvoir pendant un temps infini |
| q. 104 a. 4, rép. 2 | III, 629 | qui vient de celui à qui une puissance finie ne peut résister | c'est à l'agent contraire que la puissance finie ne peut résister |
| q. 105 a. 2, corps | III, 633 | de la forme qui le produit et qui porte par là le nom de moteur | de la forme donnée par celui qui engendre, et qui reçoit de là le nom de moteur |
| q. 105 a. 2, rép. 3 | III, 635 | qu'une telle vertu ne puisse pas mouvoir dans le temps | qu'elle meuve en dehors du temps |
| q. 105 a. 5, corps | III, 642 | puisque celui-là est toujours, dans son action, mû par l'autre | car le premier agent meut le second |
| q. 105 a. 7, rép. 2 | III, 648 | contre l'ordre de la nature, mais non contre celui de la grace | au-dessus de l'espérance de la nature, non de celle de la grace |
| q. 107 a. 3, corps | IV, 30 | quand de la considération de ce qu'ils ont en eux-mêmes ils s'élèvent | quand ils regardent au-dessus d'eux-mêmes |
| q. 108 a. 6, corps | IV, 52 | au-dessous des Puissances et au-dessus des Anges | au-dessous des Puissances et au-dessus des Archanges |
| q. 109 a. 1, obj. 3 | IV, 63 | ils ne sont pas non plus dans les autres ordres | ils ne sont dans aucun ordre |
| q. 110 a. 2, obj. 3 | IV, 75 | qu'il prenne la forme du bois coupé | qu'il prenne la forme d'un lit |
| q. 111 a. 1, rép. 3 | IV, 84 | quiconque comprend une vérité ne connoît pas l'intelligence | qui comprend une vérité ne connoît pas toujours ce qu'est l'intelligence |
| q. 112 a. 2, corps | IV, 97 | l'ordre angélique ne doit pas être considéré selon les dons gratuits | l'ordre des anges se considère selon les dons de la grace |
| q. 113 a. 3, rép. 1 | IV, 112 | des anges qui sont les premiers dans leur ordre | des premiers dans le dernier ordre des anges |
| q. 113 a. 7, rép. 3 | IV, 121 | Dans le châtiment infligé aux hommes | dans la pénitence des hommes |
| q. 114 a. 3, corps | IV, 129 | l'homme qui coupe du bois | celui qui sèche du bois |
| q. 115 a. 1, rép. 3 | IV, 141 | la quantité ajoutée n'est pas toujours une cause de pesanteur | la quantité ajoutée n'est pas une cause de pesanteur |
| q. 115 a. 1, rép. 5 | IV, 142 | Un accident peut même agir par sa propre vertu | sur un accident, elle agit par sa propre vertu |
| q. 115 a. 3, rép. 4 | IV, 148 | que les générations humaines sont à peu près partagées entre les deux sexes | que la matière d'une conception n'est pas toute disposée au sexe masculin |
| q. 115 a. 4, corps | IV, 149 | ils n'exercent qu'une influence indirecte et accidentelle sur les puissances de l'ame | sur ces puissances de l'ame, l'influence est directe, mais accidentelle |
| q. 115 a. 4, corps | IV, 150 | contraire même à la conservation de l'espèce humaine | contraire à la vie des hommes entre eux |
| q. 116 a. 3, corps | IV, 165 | que la condition à laquelle il est soumis est vraie ou nécessaire | que cette proposition conditionnelle est vraie ou nécessaire |
| q. 116 a. 4, obj. 1 | IV, 166 | les actes et les idées des hommes | les actes et les fortunes des hommes |
| q. 117 a. 1, rép. 2 | IV, 173 | elle est un principe par lequel l'homme est dirigé dans ses opérations | elle est un principe qui dirige l'homme quand il enseigne |
| q. 117 a. 3, rép. 1 | IV, 178 | Ceux qui procèdent de la puissance du Fils de Dieu | ceux qui ont le pouvoir d'être fils de Dieu |
| q. 117 a. 3, rép. 3 | IV, 179 | pour que l'ame puisse percevoir certains objets, que l'appétit sensitif soit excité | qu'à la suite de ce que l'ame perçoit, l'appétit sensitif soit excité |
| q. 118 a. 1, rép. 4 | IV, 185 | L'ame végétative et l'ame sensitive ne se trouvent d'abord dans l'animal qu'en puissance | l'ame végétative est là dès le commencement, en acte premier |
| q. 118 a. 2, rép. 5 | IV, 191 | le désordre de la volonté | le désordre de la volupté |
| Iª-IIæ q. 1 a. 5, corps | IV, 221 | Telle est la dernière fin d'un homme par rapport à un autre homme | ce que la dernière fin de l'homme est pour tout le genre humain, la dernière fin de tel homme l'est pour lui |
| Iª-IIæ q. 2 a. 1, obj. 2 | IV, 229 | pour servir comme d'un fidei-commis | pour servir comme de garant |
| Iª-IIæ q. 2 a. 1, corps | IV, 230 | ainsi les derniers, par exemple | ainsi les deniers, la monnaie |
| Iª-IIæ q. 2 a. 3, obj. 1 | IV, 234 | La béatitude paroît telle, parce qu'elle est accordée aux saints | la béatitude paroît consister en ce qui est accordé aux saints |
| Iª-IIæ q. 2 a. 6, corps | IV, 244 | les choses invisibles sont, en quelque sorte, infinies | les choses immatérielles |
| Iª-IIæ q. 2 a. 8, obj. 2 | IV, 249 | est, par rapport à l'homme, appelé le petit monde | est, par rapport à l'homme, qui est appelé le petit monde |
| Iª-IIæ q. 3 a. 2, obj. 4 | IV, 254 | est une chose qui se transmet | ne demeure pas, mais passe |
| Iª-IIæ q. 3 a. 4, rép. 4 | IV, 263 | La délectation surpasse la connoissance dans l'impulsion à donner au mouvement; mais la connoissance devance la délectation | l'amour, et non la délectation, les deux fois |
| Iª-IIæ q. 3 a. 8, corps | IV, 274 | de manière même à savoir ce qu'elle est | sans pouvoir par là connoître l'essence de la cause, ni savoir ce qu'elle est |
| Iª-IIæ q. 4 a. 3, corps | IV, 282 | la délectation parfaite qu'elle produit répond à la délectation imparfaite de la vie présente | la délectation dans la fin déjà présente répond à l'amour |
| Iª-IIæ q. 7 a. 3, rép. 3 | IV, 354 | n'est pas appelée circonstance, mais une simple condition surajoutée | n'est pas appelée circonstance; ce nom revient à une condition surajoutée |
| Iª-IIæ q. 8 a. 3, rép. 2 | IV, 364 | Quelquefois on voit, par le même acte, et la couleur et la lumière | toutes les fois qu'on voit la couleur, on voit par le même acte la lumière; de même, toutes les fois qu'on veut ce qui mène à la fin, on veut par le même acte la fin |
| Iª-IIæ q. 9 a. 4, rép. 3 | IV, 375 | comme par un moteur prochain | comme par un premier moteur |
| Iª-IIæ q. 9 a. 5, rép. 1 | IV, 377 | ont pour cause uniforme l'intelligence et la volonté d'une puissance supérieure | se ramènent à une cause uniforme, qui est au-dessus de l'intelligence et de la volonté |
| Iª-IIæ q. 10 a. 1, rép. 2 | IV, 384 | le feu ne s'élève pas toujours en l'air, il sort quelquefois de son lieu | le feu ne s'élève pas toujours, mais seulement quand il est hors de son lieu |
| Iª-IIæ q. 10 a. 2, rép. 2 | IV, 387 | Un objet meut nécessairement la volonté quand il est | un tel objet meut nécessairement l'intelligence, et non la volonté |
| Iª-IIæ q. 14 a. 1, rép. 1 | IV, 428 | la volonté qui tend vers la fin, en suivant cet ordre | la volonté qui, réglée par la raison, tend vers ces choses, celles qui mènent à la fin |
| Iª-IIæ q. 14 a. 3, rép. 2 | IV, 432 | le commandement de la loi est la seule raison pour laquelle on doive agir | le commandement de la loi est une raison d'agir |
| Iª-IIæ q. 15 a. 4, corps | IV, 446 | la raison est la puissance supérieure à laquelle il appartient de juger toutes les autres | c'est la raison supérieure qui a le pouvoir de juger de tout |
| Iª-IIæ q. 15 a. 4, rép. 1 | IV, 447 | à une puissance inférieure, puissance de laquelle dépend aussi la fin | à une puissance inférieure à celle dont dépend la fin |
| Iª-IIæ q. 15 a. 4, rép. 3 | IV, 448 | parce que ses actions sont conformes à ces raisons | parce que, d'après ces raisons, elle ne s'y oppose pas |
| Iª-IIæ q. 16 a. 1, obj. 3 | IV, 449 | en jugeant des choses qui ont été données à l'homme | c'est la raison qui a été donnée à l'homme (le latin imprimé par Lachat porte « ea quæ hominibus data sunt ») |
| Iª-IIæ q. 17 a. 6, corps | IV, 469 | ils sont soumis au commandement de la nature | ils ne sont pas soumis au commandement (le latin imprimé par Lachat porte « naturæ imperio subjacet ») |
| Iª-IIæ q. 17 a. 7, corps | IV, 471 | est subitement dirigé vers l'appréhension de l'imagination ou des sens | est excité soudain par l'appréhension de l'imagination ou des sens |

## Autres fautes du livre, gardées

Les deux éditions les portent aussi ; le sens général n'en souffre pas.

- **Renvois et noms** (livre → latin) : q. 50 a. 3 corps, Cœl. Hier. XIII → XIV ; a. 3 sed contra, Daniel VII, 11 → 10 ; q. 51 a. 1 obj. 2, saint Epiphane → saint Grégoire ;
  q. 52 a. 1 obj. 1, De Consol. → De Hebd. ; q. 57 a. 4 sed contra, Jérém. XVIII → XVII ; q. 58 a. 3 obj. 3, Part. → Poster. ; q. 61 a. 4 obj. 3, Ps. XIV → Isaïe XIV ;
  q. 63 a. 8 sed contra, Apoc. XIII → XII ; q. 64 a. 4 rép. 3, saint Matthieu VIII, 31 (le latin renvoie à saint Marc, V) ; q. 65 a. 1 obj. 3, II Cor. III → IV ; a. 1 sed contra, Ps. CXX → CXLV ;
  a. 3 rép. 2, questions 4 et 5 → 14 et 15 ; q. 66 a. 1 sed contra, Deuter. XXXII, 2 → 4 ; q. 68 a. 2 corps, Sup. Gen. ad litt. → contra Manich., Ps. CXLVIII, 14 → 4 ;
  q. 73 a. 1 obj. 3, Jérémie III, 21 → XXXI, 22 ; rép. 1, S. Jean II → I ; q. 75 a. 5 obj. 3, Arioste → Aristote ; q. 76 a. 3 corps, Métaph. III → VIII ; a. 4 obj. 1 et a. 5 sed contra,
  De anima III → II ; a. 5 corps, De div. Nom. XLV (sans numéro en latin) ; a. 7 obj. 1, Sup. Gen. III → VII ; q. 77 a. 1 obj. 1, De Trin. IX, 42 ; q. 78 a. 1 obj. 3, l'Ecclésiaste →
  l'Ecclésiastique ; a. 3 sed contra, De anima II → III.
- **Mots** : q. 50 a. 1 « le froid produit le froid » (latin : le chaud) ; a. 5 obj. 2 « par ma volonté? » ; q. 59 a. 3 obj. 2 « puisqu'il perçoit » (pour « ils perçoivent ») ;
  q. 60 a. 2 rép. 1 « l'amour naturel » (latin : intellectuel) ; q. 63 a. 3 obj. 2 « désiré » (pour « désirer ») ; q. 72 a. 1 rép. 2 « les lézards et les fourmis » (latin : les tortues) ;
  q. 73 a. 1 obj. 3 « Dieu créa » (latin : crée) ; q. 76 a. 3 « mêlé au sang », « aux nombres, lesquelles » ; q. 77 a. 3 rép. 1 « antérieure à l'action » (latin : à l'agent) ;
  q. 78 annonce « qui se lient la vertu » ; a. 4 corps « impulsions » (latin : intentions), rép. 5 « l'idée » (latin : la cogitative).
- **Guillemets ouverts et jamais fermés** : q. 51 a. 3 rép. 6 (« Si tamen… ») ; q. 58 a. 3 sed contra ; q. 59 a. 4 sed contra ; q. 64 a. 2 obj. 4.
- **Phrase du latin que Lachat n'a pas traduite** : q. 65 a. 2, corps, « Ulterius autem, singulae creaturae sunt propter perfectionem totius universi » (rien entre les deux phrases voisines, 1880 et 1855).

Sans faute, après examen : q. 54 a. 1 rép. 3, « il l'est seulement dans l'expression » dit bien le latin.

### Questions 79 à 83

- **Renvois et noms** : q. 80 a. 2 corps, Metaph. XI → XII ; q. 82 a. 1 sed contra, De Trin. XII → XIII ; a. 3 obj. 3, Corinth. II, 13 → I Cor. XIII ; q. 83 a. 1 sed contra, Eccles. XV → Eccli. XV.
- **Mots** : q. 79, annonce, 5° (le latin demande si l'intellect agent est un pour tous) ; a. 1 rép. 1 « une espèce » (latin : un esprit) ; a. 4 rép. 3 « ce qui fait l'ame toutes choses possibles », obscur ;
  a. 7 rép. 3 « comparée » (latin : égalée) ; a. 13 corps « la lumière de notre intellect » (latin : la loi) ; q. 81 a. 2 rép. 2 « non-seulement… mais encore » (latin : non… mais) ;
  q. 83 a. 3 rép. 2 « cette conclusion tient, ou bien… », phrase boiteuse.
- **Guillemet jamais fermé** : q. 83 a. 3, corps.

### Questions 84 à 86

- **Renvois et noms** : q. 84 a. 2 corps, Metaph. sans numéro (IX) ; a. 6 sed contra, la fin des Postérieurs manque ; a. 6 corps, sur la Genèse XXIV (latin : XII) ;
  q. 85 a. 3 sed contra, Metaph. I → Physic. I ; a. 8 obj. 1, Physic. III → I ; q. 86 a. 4 sed contra, Eccli. VIII → Eccle. VIII.
- **Mots** : q. 84 a. 1 rép. 3 « transmission », « transmise » (latin : changement) ; a. 2 corps « en elles-mêmes » (pour « en elle-même »), « ne reçoivent que les formes des choses matérielles »
  (latin : ne reçoivent les formes que matériellement) ; a. 6 corps, une étape omise (les choses avertissent l'ame sensitive, et les sens l'ame intellective) ;
  a. 7 corps « chaque être en particulier » (latin : la quiddité), rép. 3 « composition » (latin : éminence) ; q. 85 a. 4 rép. 1, phrase sans verbe ;
  a. 5 rép. 2 « les actes » (latin : en acte) ; q. 86 a. 4 rép. 2 « dans nos sens » (latin : l'imagination).
- **Réponses fondues** : q. 85 a. 6, Lachat met les trois réponses en un alinéa ; a. 7, les deux premières. Une note le dit sous l'article.

### Questions 87 à 89

- **Renvoi** : q. 89 a. 8 rép. 2, Eccles. XLVI → Eccli. XLVI.
- **Mots** : q. 87 a. 1 corps « par lui-même » (pour « par elle-même ») ; q. 88 a. 1 corps (1°), « l'intellect » (latin : l'intellect possible), rép. 1 « le Philosophe même » (latin : les philosophes) ;
  (5°) guillemet placé au milieu de « en tête ».
- **Réponses fondues** : q. 89 a. 1, les deux premières en un alinéa. Une note le dit sous l'article.

### Questions 90 à 95

- **Renvois** : q. 90 a. 3 obj. 3, Metaph. IV → Meteor. IV ; q. 91 a. 3 sed contra et q. 95 a. 1 corps, Eccli. VII → Eccle. VII ; q. 91 a. 4 rép. 3, IV Corinth. → I Cor. ;
  q. 92 a. 2 corps, Genèse, II, 2 (le verset cité n'est pas le 2) ; q. 93 a. 4 obj. 1, II Cor. → I Cor. ; q. 93 a. 7 sed contra, De Trin. IX → XI ; q. 94 a. 4 rép. 1, Super Gen. ad lit. XXXV → XI.
- **Mots** : q. 91 a. 3 rép. 1, la chaleur est grande « parce que » l'homme est droit (latin : pour qu'il le soit) ; q. 93 a. 2 corps « miroir » (latin : cuivre) ; q. 93 a. 3 obj. 2 « Questions quodlibétiques, LXXXIII »
  (latin : le livre des quatre-vingt-trois questions) ; q. 93 a. 4 corps « réconciliation » (latin : recréation) ; q. 94 a. 3 corps « pierres précieuses » (latin : petites pierres).
- **Ordre** : prologue de la q. 93, les questions 6°, 7° et 8° ne suivent pas l'ordre du latin.
- **Parties** : q. 91 a. 4, le latin n'a pas de corps, Lachat met une phrase ; q. 94 a. 2, la réponse 1 est imprimée à la fin du corps. Une note le dit sous chaque article.

### Questions 96 à 102

- **Renvois** : q. 97 a. 1 sed contra, Rom. VII → V ; q. 99 a. 1 corps, Eccli. VII (le verset est de l'Ecclésiaste ; le latin dit « l'Ecriture »).
  Livre ou renvoi du latin omis : q. 96 a. 2 obj. 1, De Trin. III ; q. 98 a. 2 rép. 2, Super Gen. ad litt. IX ; rép. 4, De Civ. Dei XIV.
  Numéros ajoutés par Lachat, non vérifiés : q. 98 a. 2 corps, De Civit. Dei XIV, 16 ; q. 102 a. 1 corps, Etymol. XIV, 30.
- **Mots** : q. 96 a. 1 rép. 4 « les cigognes » (latin : les grues) ; q. 100 a. 1 corps « malgré cela » (latin : en cela) ; q. 101 a. 1 corps « les concours » (pour « le concours »),
  rép. 2 « une simple privation de science » (latin : nescience) ; a. 2 corps « forces sensitives ou puissances inférieures » (le latin n'a que les premières) ;
  q. 102 a. 2 rép. 4 « soit parce que », seul (latin : et parce que).
- **Phrases du latin que Lachat n'a pas traduites** : q. 96 a. 3 sed contra, « Ordo autem maxime videtur in disparitate consistere » ; q. 98 a. 1 corps, « Est autem considerandum… quod est semper et perpetuum » ;
  q. 98 a. 2 rép. 3, « fuisset enim tanto maior delectatio sensibilis… » et « Tunc autem fuisset fecunditas absque libidine » ; rép. 4, la citation de saint Augustin, résumée : Lachat le dit lui-même entre parenthèses.
- **Réponse sans numéro** : q. 96 a. 2 et a. 4, q. 97 a. 4, q. 100 a. 1, q. 102 a. 3, rendue comme dans le livre. q. 102 a. 1, l'objection 2 n'a pas de numéro : une note le dit sous l'article.

### Questions 103 à 110

- **Renvois** : q. 104 a. 4 sed contra, Eccli. III → Eccle. III ; corps, I Cor. XII, 17 (le verset cité est le 7 ; le latin ne donne pas de verset) ; q. 105 a. 1 obj. 1, Metaph. VIII → VII ;
  q. 108 a. 1 corps, De Civit. Dei I → XII ; a. 4 sed contra, Sent. IX, 2 → livre II, dist. 9 ; a. 5 rép. 3, De cœl. Hier. V → IX ; a. 6 corps, Metaph. 52 → XII ;
  q. 110 a. 4 sed contra, Ps. XXXV (sans doute CXXXV ; le latin ne donne pas de numéro). q. 109 a. 1 obj. 1, « De Nat. bon. et mal. » (latin : De natura boni).
- **Mots** : q. 103 a. 6 rép. 1, « en trois » omis ; a. 8 corps « la divine sagesse » (latin : providence) ; q. 104 a. 1 obj. 3 « appelle » (latin : appetit) ;
  q. 105 a. 7 obj. 2, « des pierres précieuses » omis ; a. 8 corps « de la source » (latin : du seau) ; q. 106 a. 2 corps, « suffisamment » omis (la suite, « il l'incline seulement », garde le sens) ;
  a. 4 rép. 3 « laquelle » ; q. 107 a. 1 corps « perçu ou reçu » (latin : considéré ou conçu) ; a. 2 sed contra, phrase commencée par « Puisque » et jamais finie ;
  a. 3 sed contra « L'ange répondit à Dieu » (latin : l'ange du Seigneur répondit) ; q. 108 a. 3 obj. 2 « d'une manière » (latin : par un seul) ; a. 5 rép. 4, « et » déplacé ;
  rép. 5 « activité pénétrante » (latin : acuité) ; a. 6 corps « distinction » (latin : définition) ; q. 110 a. 4 obj. 2, guillemet fermé trop loin.
- **Phrase du latin que Lachat n'a pas traduite** : q. 110 a. 4 obj. 3, l'exemple « puta cum aliquis sanatur a febre, non per operationem naturae ».
- **Réponse sans numéro**, ou qui en réunit plusieurs : q. 103 a. 4, q. 105 a. 8, q. 107 a. 2 et a. 5, q. 108 a. 4, rendue comme dans le livre.

### Questions 111 à 119

- **Article laissé en latin** : q. 119 a. 2. Lachat dit pourquoi dans une parenthèse, reproduite en note avant le texte. Rien n'est traduit à sa place (`A_FOURNIR.md`).
- **Renvois** : q. 111 a. 3 obj. 1, De anim. II (le latin ne donne pas de livre) ; q. 112 a. 1 obj. 4, Luc XII → XXII ; a. 2 corps, Homil. XLIV (l'a. 3 cite la XXXIV) ;
  a. 3 sed contra, Job V (latin sans chapitre ; sans doute XXV) ; q. 113 a. 4 rép. 2, « question 85, article 4 » (le latin dit seulement : plus haut ; sans doute 95) ;
  q. 114 a. 1 rép. 2, IV Reg. VII, 15 (sans doute VI, 16) ; a. 4 obj. 2, De Civ. Dei XVIII, 8 (la rép. 2 cite XVIII, 18) ; q. 116 a. 1 corps, De Civit. Dei VI → V ;
  a. 3 corps, « question onzième, art. 5 et 6 » (le latin dit seulement : plus haut) ; q. 117 a. 1 obj. 1, « Glose interlinéaire » (latin : Glose de saint Jérôme) ;
  q. 118 a. 2 sed contra, saint Augustin nommé (le latin cite seulement le livre).
- **Mots** : q. 111 a. 2 obj. 2 « avec plus de vérité » (latin : de plus) ; a. 3 corps « souvent » (latin : parfois) ; q. 112 a. 1 corps « il retourne à Dieu » (latin : l'action) ;
  a. 2 corps « un des plus grands » (latin : le plus grand) ; a. 3 corps « les premières hiérarchies » (latin : la première) ; a. 4 rép. 2 « milles » ; q. 113 a. 2 rép. 2 « qu'il transmet » (latin : qu'ils) ;
  a. 3 corps « ou bien aux Dominations » (absent du latin) ; a. 5 rép. 1 « ultérieure » (latin : dernière) ; q. 114 a. 1 corps « bonheur » (latin : progrès) ;
  q. 115 a. 1 obj. 1 « une action » (latin : une chose mue) ; corps « substances séparées » (latin : formes substantielles séparées) ; a. 5 corps, « et » ajouté entre les nécromanciens et les corps célestes ;
  q. 116 a. 1 obj. 1 « réunion » (latin : cœurs) ; corps « n'est pas à proprement parler » (latin : n'est pas proprement un être) ; q. 117 a. 2 corps « enfants des hommes » (latin : des femmes) ;
  q. 118 a. 1 corps, fin, « ne doivent pas non plus être séparées » (latin : il est indifférent de dire) ; a. 2 rép. 2 « altération » (latin : corruption) ; a. 3 corps « en agissant sur les impressions des sens » (latin : en recevant des sens) ;
  q. 119 a. 1 corps « quelque chose » (latin : quelque chose d'autre) ; rép. 3 « sensé » (pour « censé »).
- **Ponctuation** : q. 112 a. 2 obj. 2 et 3, point d'interrogation sur une conclusion.
- **Phrases du latin que Lachat n'a pas traduites** : q. 115 a. 2 rép. 3, la fin ; q. 118 a. 1 rép. 3, depuis « Et ideo non oportet quod ista vis activa » ; rép. 4, abrégée en grande partie.
  À l'inverse, q. 119 a. 1 sed contra, il ajoute une citation des Confessions.
- **Réponse sans numéro**, ou qui en réunit plusieurs : q. 112 a. 3, q. 113 a. 6 et a. 8, q. 114 a. 2, a. 3 et a. 5, q. 116 a. 1 et a. 3, rendue comme dans le livre ; q. 114 a. 2, réponse 2, une note le dit.

### Iª-IIæ, questions 1 à 5

- **Renvois** : q. 2 a. 1 obj. 1 et obj. 3, Eccli. → Eccle. (l'Ecclésiaste) ; sed contra, Boëce, III → II ; rép. 3, Joan. VI, 13 → IV ; a. 3 rép. 1, Matth. VIII → Marc. VIII ;
  a. 5 corps, « questions 74 et 95 » (le latin dit seulement : plus haut) ; a. 6 obj. 2, « le Philosophe » (latin : le livre des Causes) ; a. 8 obj. 1, De div. Nom., IV → VII ;
  q. 3 a. 2 rép. 1, Joan. XVII, 4 (sans doute 3) ; a. 7 sed contra, Jerem. IX, 4 (sans doute 24) ; q. 4 a. 5 obj. 4, Ethic. X → VII ; a. 6 corps, De Civit. Dei XII → XXII ;
  a. 7 obj. 1, Luc. XX → XXII ; corps, Ethic. I → X ; q. 5 a. 1 rép. 2, « quest. 74 et 89 » ; a. 5 corps, « question 13 » et « quest. 2, art. 4 » (sans doute 12) ;
  a. 6 obj. 1, « quest. 100, art. 1 » (le latin dit seulement : dans la première partie).
- **Mots** : q. 2 a. 4 corps « autre chose » (latin au pluriel) ; a. 6 rép. 1 « prépositive » (sans doute « préposition ») ; a. 8 obj. 2 « dans son action parfaite » (latin : dans ce qui est sa perfection) ;
  q. 4 a. 7 rép. 3 « est désigné la hauteur ».
- **Ponctuation** : q. 5 a. 7 corps, la citation d'Aristote se ferme une phrase trop loin.
- **Réponses réunies** : q. 1 a. 8 (une seule dans le latin aussi) ; q. 3 a. 2, la cinquième et la sixième ensemble, comme dans le latin ; q. 5 a. 8, réponse 1 sans numéro.
- **q. 3 a. 8, corps** : le latin que Lachat imprime au bas de la même page porte « per quam possit cognosci », sans « non » : le contresens du français vient sans doute de là. Le texte de l'app suit la léonine, « per quam non possit ».
- Aucune phrase du latin laissée sans français.

### Iª-IIæ, questions 6 à 10

Une lecture face au latin, puis chaque passage relevé revu sur l'image des deux éditions.

- **Renvois** : q. 8 a. 1 corps, « Ethic., II » (latin : II Physic.) ; q. 9 a. 6 corps, « quest. 90, art. 2 et 4 » (le latin dit seulement : dans la première partie) ;
  q. 10 a. 4 obj. 2, « Cont. Faustin. » (latin : Contra Faustum, livre XXVI, que Lachat n'indique pas).
- **Mots** : q. 6 a. 4 rép. 2 « productions » (latin : alterationes) ; a. 6 corps « elle n'est qu'autant qu'elle existe » (latin : elle est en acte selon qu'elle se fait) ;
  q. 8 a. 2 corps « en elle » (le latin est au pluriel : en elles) ; a. 3 rép. 4 « elle est modifiée par » (latin : la solution est claire par).
- **Omis par Lachat** : q. 6 a. 2 sed contra, « Et idem dicunt Damascenus et Gregorius Nyssenus » ; a. 5 rép. 3, « etsi non sit naturalis corpori » ;
  q. 7 a. 3 corps, le « quid » du vers de Cicéron (la phrase suivante dit « ce qu'il a fait »).
- **Réponses réunies** : q. 6 a. 8, une seule, comme dans le latin.

### Iª-IIæ, questions 11 à 17

Une lecture face au latin, puis chaque passage relevé revu sur l'image des deux éditions.

- **Autre latin chez Lachat**, vu au bas de ses pages : q. 16 a. 1 obj. 3 « ea quæ hominibus data sunt » (la léonine cite cette variante) ; q. 17 a. 6 corps « naturæ imperio subjacet »
  (léonine : nec imperio subiacet) ; rép. 2 « actu rationi » (léonine : actui rationis). Son français suit ce latin ; une note le dit pour les deux premiers.
- **Renvois** : q. 11 a. 3 obj. 3, De Trinit., XX → X ; q. 12 a. 1 sed contra et a. 4 obj. 1, De Trinit., X → XI ; a. 5 obj. 1, Physic., IV → II ; q. 13 a. 6 obj. 1, Ethic., I → VII ;
  q. 16 a. 3 obj. 1, De Trin., XI → X.
- **Mots** : q. 11 a. 2 obj. 3 « il ne convient pas » (la jouissance : elle) ; q. 13 a. 1 rép. 2 « est appelé » (la conclusion : appelée) ; a. 6 obj. 2 « prémices » (prémisses) ;
  q. 15 a. 3 rép. 3 « à l'intelligence » (absent du latin) ; q. 16 a. 4 rép. 2 « les relations qui résultent de ses effets » (latin : elle a relation à plus d'effets) ;
  q. 17 a. 3 rép. 2 « a pour objet la fin » (latin : est ad finem).
- **Omis par Lachat** : q. 15 a. 3 corps, deux étapes de l'énumération (l'appétit de la fin, puis le conseil).
- **Numéro** : q. 17 a. 5, réponse 3 imprimée « 2° » (une note le dit) ; a. 6, réponse 3 sans numéro.
