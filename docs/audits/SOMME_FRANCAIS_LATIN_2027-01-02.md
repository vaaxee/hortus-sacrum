# Somme, Iª q. 50 à 89 : le français relu face au latin (2 janvier 2027)

Chaque paragraphe du français de Lachat a été relu face au latin léonin (un lecteur, puis un contrôleur).
Chaque point signalé a ensuite été vu sur l'image des deux éditions, 1880 et 1855.

Règle : une erreur de recopie se corrige ; une faute de 1880 se corrige si 1855 a le bon mot ; une faute que 1855 porte aussi reste, et se note ici.

Aucun texte décalé, aucune erreur de mot dans la recopie.

## Corrigé

- Espaces autour du trait d'union (imprimées ainsi, sans valeur) : q. 73 « Jésus-Christ », « lui-même » ; q. 74 « quelques-unes », « vingt-quatre » ;
  q. 76 « au-dessus », « elle-même ».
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
