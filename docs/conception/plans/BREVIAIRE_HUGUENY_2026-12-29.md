# Français du Bréviaire (Hugueny) : plan court, avant toute transcription

29 décembre 2026. Suite de `docs/audits/BREVIAIRE_FRANCAIS_2026-11-22.md` : Fillion pour les psaumes (fait), Hugueny pour tout
le reste. Le lot 0 est transcrit (31 décembre 2026, § 8). Le français ne remplace jamais le latin, et les données restent
non branchées.

## 1. Droits de la traduction (tranché le 31 décembre 2026 : § 7)

- **Étienne Hugueny, O. P.** : né le 4 novembre 1868, mort le 2 janvier 1942 (data.bnf.fr, `cb119079826`). Soixante-dix ans après la
  mort, ses droits sont éteints en France depuis le 1er janvier 2013.
- **L'abbé Obert** : l'introduction (p. XXIX*, Lyon, Noël 1933) le nomme « le principal » des collaborateurs, « ancien professeur et
  curé de campagne au diocèse de Reims », vicaire douze ans à Saint-Laurent de Paris. **Date de mort non trouvée.** S'il est coauteur et
  mort après 1955, l'œuvre peut être encore protégée.
  Cherché le 29 décembre 2026, **sans résultat, ni prénom ni date** : notices de personnes « Obert » du catalogue de la BnF (soixante premières réponses) ; recherches
  sur la toile (BnF, IdRef, nécrologies, vicaires de Saint-Laurent, curés des Ardennes et de la Marne) ; *Histoire de la paroisse Saint-Laurent*
  (archive.org, `histoiredelaparo00broc`), où le nom ne ressort pas. IdRef n'a pas répondu à la requête directe. « M. Obert », qui traduisit la *Syntaxe* de Haase (1898), n'est pas lui :
  la BnF et Brunot écrivent « Mlle Obert ». Restent les archives du diocèse de Reims et la *Semaine religieuse*, à interroger par courrier.
- Autres aides nommées : étudiants du Saulchoir, dominicaines des Tourelles (Montpellier), carmélites de Poitiers (épreuves).
- Mentions des scans : « Toute reproduction à but non lucratif est autorisée » (Bibliothèque Saint Libère) ; « Cet ouvrage est dans le
  domaine public » (canadienfrancais.org, 2020). Ce sont les dires de ceux qui diffusent les scans, pas une preuve.

Les 169 oraisons déjà livrées sont dans le même cas.

## 2. Le fascicule 8 est retrouvé

- `https://canadienfrancais.org/wp-content/uploads/editions/pdf/BreviaireRomain1947-Fascicule08-PropreDuTemps8-canadienfrancais.org.pdf`
  (196 pages, images à 600 ppi). Page de titre vue sur l'image : « Fascicule VIII, de Quasimodo au samedi de la IIIe semaine après
  Pâques, Labergerie, Paris ». Il comble exactement le trou entre les fascicules VII et IX.
- Le même site donne les fascicules I à XIV du temps, 1 à 13 des saints et les deux suppléments : second scan pour les mots douteux.
  Le fascicule 14 des saints n'y est pas (archive.org l'a).
- liberius.net répond par un contrôle anti-robot : je ne le contourne pas.

## 3. Volume

| Ensemble | Texte de machine (latin et français) |
|---|---|
| Corps : Ordinaire, Psautier, Commun | 2,06 millions de signes (psaumes compris, déjà pris chez Fillion) |
| Propre du temps, 13 fascicules sur 14 | 4,74 millions |
| Propre des saints, 14 fascicules | 5,28 millions |
| Suppléments | 0,59 million (à laisser, sauf besoin précis) |

Un fascicule fait environ 200 pages ; l'ensemble, de l'ordre de 6 000. La moitié est du latin, que l'app a déjà. Côté app, l'année
2026-2027 compte 9 257 paragraphes latins distincts, psaumes compris.

## 4. Alignement avec `data/office`

La page imprime le latin et le français en deux colonnes. Le latin imprimé sert donc de clé :

1. découpe des colonnes ; lecture de machine des deux ;
2. chaque pièce latine de la page est rapprochée du paragraphe latin de Divinum Officium, sans accents ni ponctuation ;
3. le français d'en face, **relu mot à mot sur l'image**, est rattaché à ce paragraphe.

Fichiers : `data/office/breviaire-fr/hugueny/<volume>.json`. Par pièce : empreinte du latin (`la_sha1`, comme `parvum-fr.json`), genre,
français, volume, page, `lecture` (point douteux), `note_interne`. Un paragraphe latin qui porte deux traductions selon l'office garde les
deux, chacune avec sa page. Ni les notes de l'auteur ni les résumés entre crochets ne sont repris. Une clé tirée du latin vaut aussi pour
les années suivantes.

Ne sera pas aligné de force : un latin qui diffère de l'imprimé (office changé entre 1947 et 1954, abréviation, « etc. »). La pièce
reste en latin seul et va dans `A_FOURNIR.md`.

## 5. Ordre proposé

| Lot | Contenu | Pourquoi |
|---|---|---|
| 0, essai | Ordinaire de Prime et de Complies, avec le *Quicumque* | dit chaque jour ; mesure le taux de fautes et le temps avant d'engager la suite |
| 1 | Reste de l'Ordinaire ; antiennes, hymnes, capitules et versets du Psautier | sert toutes les féries |
| 2 | Commun des saints | sert la plupart des fêtes |
| 3 | Propre du temps, dans l'ordre du calendrier à partir du Carême (fascicules 5 à 14, puis 1 à 4) | arrive avant la date où l'office se dit |
| 4 | Propre des saints, dans le même ordre (3 à 14, puis 1 et 2) | idem |

Une PR par fascicule, ou par demi-fascicule s'il est trop long à relire.

## 6. Contrôles

Second regard sur 10 % des pages au moins, taux de fautes noté ; mot effacé relu à l'aveugle, sinon « […] » ; test : chaque empreinte
existe dans le latin livré, aucune pièce sans page.

## 7. Décisions de l'utilisateur (31 décembre 2026)

1. Droits : « Transcrire quand même », sans la date de mort de l'abbé Obert.
2. Étendue : « Le commun d'abord » (Ordinaire, Psautier, Commun des saints), puis un nouveau point avant les propres.
3. Leçons de Matines : « Après les autres heures ».

## 8. Lot 0 : ce que l'essai apprend

`data/office/breviaire-fr/hugueny/ordinaire.json`, contrôlé par `engine/office/test_hugueny.py`.

- **La clé est la ligne latine, non le paragraphe** (le § 4 prévoyait le paragraphe). Divinum Officium groupe une heure en grands
  paragraphes et répète les mêmes formules : une pièce porte une ligne, ou une suite de lignes (strophe, antienne finale), avec
  l'empreinte de ce latin-là.
- `heure` distingue les deux traductions d'un même latin (« Et que mon cri arrive », Prime ; « parvienne », Complies) ; `apres`, la
  ligne qui précède, quand la même heure en a deux.
- Contrôle : 254 pièces lues sur l'image, puis comparées mot à mot à deux lectures de machine (ABBYY et Tesseract), sans faute de texte trouvée ; seconde lecture indépendante à l'œil sur 6 pages, 0 faute. Chaque désaccord a été vu sur l'image.
- Couverture de l'année 2026-2027, psaumes, Martyrologe et rubriques mis à part : Prime 96.7 %, Complies 96.8 % des lignes.
- Ne vient pas de l'Ordinaire, donc attend le Commun ou les propres : doxologies propres (*Jesu, tibi sit glória*), versets propres du
  répons bref (*Qui natus es*), leçons brèves et antiennes des fêtes, Complies du Triduum et des morts, Martyrologe.

## 9. Lot 1, premier morceau : Ordinaire des autres heures du jour

`data/office/breviaire-fr/hugueny/ordinaire-jour.json` (Laudes, Tierce, Sexte, None, Vêpres ; pp. XXX-XLV et LXII-XCVIII), un fichier à
part pour ne rien insérer dans celui du lot 0. Le même essai contrôle tous les fichiers du dossier.

- `heure` peut nommer plusieurs heures (« laudes, tierce et none ») ; la pièce qui en nomme le moins l'emporte.
- Répons brefs : le livre abrège les reprises (« Inclinez… ») ; elles sont rendues par les mots mêmes du répons.
- Le *Benedictus*, le *Magnificat* et le *Nunc dimittis* ne sont pas pris chez Hugueny : Fillion les donne déjà.
- Contrôle : pages lues sur l'image, comparaison mot à mot avec Tesseract et ABBYY, puis seconde lecture indépendante à l'œil sur
  10 pages (91 morceaux) : aucune faute de mot, d'accent ni de ponctuation, hors les points de suspension laissés de côté exprès.
- Reste des lignes sans français : antiennes, hymnes, capitules et versets du Psautier (morceau suivant), Commun (lot 2), propres.

## 10. Lot 1, deuxième morceau : Psautier des heures du jour

`data/office/breviaire-fr/hugueny/psautier-jour.json` : antiennes, capitules, hymnes et versets de Laudes, Tierce, Sexte, None et
Vêpres, du dimanche au samedi (pp. 14-301). Prime et Complies étaient au lot 0 ; les psaumes restent à Fillion.

- Une antienne a jusqu'à trois formes latines dans les données (entière, avec l'astérisque, premiers mots) : une pièce pour chacune.
  Les premiers mots français sont ceux que le livre imprime avant le psaume ; à défaut, tirés de l'antienne (`note` : extrait).
- La dernière strophe d'une hymne et sa doxologie font une pièce : la doxologie varie d'une férie à l'autre.
- Un même latin traduit de plusieurs façons selon la férie (*Nox præcéssit*, *Benedíctus Deus et Pater*, *Repléti sumus*,
  *Dirigátur*) n'a qu'une forme ; `note` donne les autres. Servir la forme de chaque férie demanderait une clé de jour.
- L'hymne de Laudes du lundi (*Splendor Patérnæ glóriæ*), d'abord mise à part, est rendue depuis le 2 janvier 2027 (§ 28).
- Suite : Matines (invitatoires, hymnes, absolutions, bénédictions, *Te Deum*, antiennes et versets du Psautier), puis lot 2.

## 11. Lot 1, troisième morceau : Matines

`data/office/breviaire-fr/hugueny/matines.json` : Ordinaire de Matines (pp. X-XXIX : invitatoires et hymnes des temps, absolutions,
bénédictions, *Te Deum*) et Psautier de Matines (pp. 1-273 : invitatoires, hymnes, antiennes et versets, du dimanche au samedi).

- Le psaume 94 de l'invitatoire n'est pas pris chez Hugueny (traduit de l'hébreu). Son latin est celui du Psautier romain, pas celui
  de la Vulgate que traduit Fillion : l'accord des cinq strophes avec Fillion reste à décider au branchement.
- La reprise « Veníte, adorémus » change de français avec l'invitatoire : elle est laissée sans français (`manquent`). Au branchement,
  la tirer de la seconde moitié de l'invitatoire du jour.
- Les versets de l'Avent, du Carême, de la Passion et du temps pascal reviennent plusieurs jours, traduits un peu autrement : la
  première forme est gardée, `note` donne les autres. De même pour l'antienne qui change après le psaume : la forme d'après prévaut.
- La bénédiction « Cujus festum » est imprimée avec ses variantes (« celui, ou celle, ou ceux, ou celles ») : quatre pièces.
- L'essai couvre maintenant les huit heures ; à Matines, leçons et répons comptent parmi les lignes sans français.
- Suite : lot 2, Commun des saints ; puis nouveau point avec l'utilisateur avant les propres.

## 12. Lot 2 : Commun des saints

Un fichier par morceau, `data/office/breviaire-fr/hugueny/commun-*.json`. Pages citées entre crochets : le Commun a sa pagination.

- **Premier morceau** (pp. [1]-[54]), `commun-apotres.json` : vigiles, Apôtres, Évangélistes, Apôtres et Martyrs au temps pascal,
  avec les leçons et les répons.
- **Deuxième morceau** (pp. [55]-[106]), `commun-martyrs.json` : un martyr, plusieurs martyrs (pontifes ou non), 324 pièces.
- **Troisième morceau** (pp. [107]-[161]), `commun-confesseurs.json` : confesseurs pontifes, docteurs, confesseurs non pontifes, abbés,
  368 pièces. Le livre a une page [140a] entre [140] et [141].
- Méthode : deux lectures de machine comparées mot à mot, écarts et lettrines tranchés sur l'image, puis relecture à part d'une
  partie des pages. Le français d'une pièce est toujours extrait du texte lu, jamais retapé.
- Garde-fou de `test_hugueny.py` contre un français tronqué : rapport de longueur français/latin, et membres de phrase latins sans
  vis-à-vis ; les cas courts mais conformes au livre sont dans `COURTES`, chacun vu sur l'image. Un français partiel dans le livre
  même est dit dans `note` (un mot omis) ou mis dans `manquent` (un membre de phrase omis).
- Hymnes : la doxologie varie avec le temps, et le Commun n'imprime que l'ordinaire. Au temps pascal, celle de la p. XX, selon sa
  rubrique. L'essai refuse un français donné à un autre latin que le sien (doxologie propre, ou même
  français pour deux latins) ; les cas voulus par le livre sont dans `MEMES`.
- Coquilles du livre gardées telles quelles (« prémisse », « régles »… ; liste dans l'audit) : au branchement, décider avec
  l'utilisateur de leur affichage.
- Le Commun donne une ligne une fois pour toutes : `heure` nomme toutes les heures où le Bréviaire livré la dit.
- Répons : la partie après l'étoile est redonnée entière, comme en latin ; le livre n'en imprime que le premier mot.
- Oraisons : le livre met « N. » là où le latin livré a déjà le nom du saint. « N. » est gardé dans `fr` et signalé dans `note` ; au
  branchement, il faudra décider s'il est remplacé par le nom.
- Temps pascal : l'« alléluia » que le livre fait ajouter par une règle (p. [3]) sans l'imprimer n'est pas ajouté.
- **Quatrième et dernier morceau** (pp. [162]-[232] et [289]-[291]), `commun-vierges.json` : vierges, saintes femmes, octave de la
  Dédicace, fêtes et samedi de la Sainte Vierge, souverains pontifes, 463 pièces.
- **Lot 2 fini.** Avant les propres : nouveau point avec l'utilisateur. Rien n'est branché.

## 13. Affichage (1er janvier 2027)

Cinq choix soumis, réponse « Aaaaa » rapportée par la session principale le 1er janvier 2027 :

1. **« N. »** : le nom du saint, au bon genre et au bon nombre. Écrit dans `a_l_ecran` (`[[imprimé, montré], …]`), 131 pièces ; `fr` ne
   change pas. Formes du calendrier de l'application, ou du Martyrologe quand elles sont plus sûres. Une pièce garde « N. » : le latin
   l'a aussi (Commun des Évangélistes, p. [5]).
2. **Temps pascal** : « alléluia » ajouté d'après la règle de la p. [3], au Commun seulement ; `temps-pascal.json`, calculé par
   `engine/office/hugueny_pascal.py`, 102 pièces marquées `regle`. L'essai le recalcule et compare.
3. **Coquilles** : liste soumise d'abord ; accord rapporté le 1er janvier 2027 (« 22 coquilles : tout corriger. »), corrigées par `a_l_ecran` :
   21 sur 22 (le signe final de « roi de gloire » n'est pas certain), 26 pièces, tableau avant/après dans l'audit.
4. **Affichage** : un fichier par heure, chargé à l'ouverture du français ; rien de plus au premier chargement.
5. **Propres** : ensuite, à partir du Carême, une PR par lot.

Part des lignes qui ont leur français, sur l'année (antiennes comprises, versets des psaumes à part) : Matines 75 %, Laudes 85 %,
Prime 98 %, Tierce 92 %, Sexte et None 93 %, Vêpres 81 %, Complies 98 %.

## 14. Propres : Carême du temps (1er janvier 2027)

`data/office/breviaire-fr/hugueny/careme-temps.json`, 630 pièces : du mercredi des Cendres au samedi avant le dimanche de la Passion
(fascicule V, pp. 28-191, `t5` ; fascicule VI, pp. 6-53, `t6`). Rien à changer dans l'application : le fichier est pris par `seed.mjs`.

- Seules sont prises les lignes que l'année 2026-2027 dit. Les propres qu'une fête de saint remplace cette année ne sont pas transcrits.
- Une même pièce imprimée deux fois avec deux traductions : la première dans l'ordre du livre, sauf si une heure précise demande l'autre
  (oraison *Concéde, quǽsumus*, fasc. VI p. 19 le jour, fasc. V p. 191 à Vêpres).
- Une antienne abrégée en latin reçoit les premiers mots de l'antienne entière, avec une `note`.
- Part des lignes du 11 février au 13 mars qui ont leur français : Matines 92 %, Laudes 96 %, petites heures 98 %, Vêpres 94 %,
  Complies 99 %. Le reste : psaume 94, conclusions abrégées par le livre, et les saints de février et mars (fascicule 3 des saints).
- Suite : temps de la Passion, puis les saints de février et mars, puis le reste de l'année ; une PR par temps liturgique.

## 15. Propres : temps de la Passion (1er janvier 2027)

`data/office/breviaire-fr/hugueny/passion-temps.json`, 358 pièces : du dimanche de la Passion au mercredi saint (fascicule VI,
pp. 53-137), et la commémoraison des Sept Douleurs le vendredi (pp. 175-179). Rien à changer dans l'application. Mêmes règles qu'au § 14.

- **Leçons de Jérémie** : le livre sépare les membres du verset par un tiret long ; ils sont rendus par un saut de ligne.
- Verset *Inténde ánimæ meæ* : trois traductions dans le livre (pp. 65, 108, 128). Chaque jour a la sienne ; celle du dimanche des Rameaux
  tient au champ `apres`.
- Part des lignes du 14 au 24 mars qui ont leur français : Matines 91 %, Laudes 96 %, petites heures 97 à 99 %, Vêpres 91 %,
  Complies 99 %. Le reste : psaume 94, conclusions abrégées par le livre, et les saints (Patrice, Cyrille, Joseph, Gabriel).
- Suite : saints de février et mars, puis Triduum et Pâques (fascicule VII, à télécharger).

## 16. Propres : saints de février et mars (1er janvier 2027)

`data/office/breviaire-fr/hugueny/saints-fevrier-mars.json`, 633 pièces : du 1er février au 24 mars (Propre des saints, fascicules II,
pp. 89-129, `s2` ; III, pp. 5-120, `s3` ; IV, pp. 4-25, `s4`). Mêmes règles qu'au § 14.

- **Alléluia** : le livre imprime avec « alléluia » sept antiennes que le latin dit sans lui depuis la Septuagésime (1er et 11 février, S. Matthias,
  Chaire de S. Pierre). `fr` garde l'imprimé ; `a_l_ecran` ôte l'alléluia, et l'essai vérifie que rien d'autre n'est ôté.
- Réclames des répons brefs de S. Joseph, abrégées dans le livre, rendues par la partie entière après l'étoile.
- Part des lignes du 1er février au 24 mars qui ont leur français : Matines 96 %, Laudes et petites heures 99 %, Vêpres 99 %, Complies 99 %.
  Le reste : leçons et répons de la Septuagésime, psaume 94, conclusions abrégées par le livre.
- Restent en latin : titre des leçons de S. Augustin sur le psaume 86 (S. Matthias) ; *Stabant juxta crucem*, mémoire des Sept Douleurs le
  19 mars.
- Suite : Triduum et Pâques (§ 17), Septuagésime, puis le reste de l'année.

## 17. Propres : Triduum et octave de Pâques (1er janvier 2027)

`data/office/breviaire-fr/hugueny/paques-temps.json`, 497 pièces : du Jeudi saint au samedi dans l'octave de Pâques (fascicule VII du
Propre du temps, pp. 4-175, `t7`). Rien à changer dans l'application. Mêmes règles qu'au § 14.

- **Lamentations** : tirets longs du livre rendus par un saut de ligne, comme les leçons de Jérémie (§ 15).
- Une antienne ou un répons redit avec une ponctuation ou un mot différent : la première impression du livre, l'autre dite dans `lecture`.
- Part des lignes du 25 mars au 3 avril qui ont leur français : Matines 97 % (59 avant), Laudes 99 % (64), Prime 100 % (98), petites
  heures 99 % (91), Vêpres 98 % (67), Complies 97 % (94).
- Restent en latin : psaume 94 ; conclusions abrégées par le livre ; les quatre alléluias de l'octave à Complies, sans français en regard ;
  *Misereátur nostri* (A_FOURNIR) ; l'oraison de S. François de Paule (2 avril) et l'antienne de S. Isidore (Vêpres du 3 avril), qui
  viendront avec les saints d'avril ; les premières Vêpres du dimanche in albis (3 avril), qui sont au fascicule VIII.
- Suite : Septuagésime (§ 18), puis le reste de l'année.

## 18. Propres : Septuagésime (1er janvier 2027)

`data/office/breviaire-fr/hugueny/septuagesime-temps.json`, 437 pièces : des Vêpres du samedi avant la Septuagésime au mardi de la
Quinquagésime (fascicules IV, pp. 116-192, `t4`, et V, pp. 4-27, `t5`, du Propre du temps). Rien à changer dans l'application. Mêmes règles qu'au § 14.

- Un même latin est parfois rendu autrement d'un jour à l'autre (*Faciámus ei adjutórium*, *Cumque obdúxero*) : la première impression sous
  le même signe (℟. ou ℣.) est donnée, sauf quand la leçon et le répons n'ont pas le même latin.
- Part des lignes du 24 janvier au 9 février qui ont leur français : Matines 95 % (83 avant), Laudes 97 % (95), Prime 100 % (99), petites
  heures 99 % (98), Vêpres 97 % (95), Complies 99 % (99).
- Restent en latin : psaume 94 ; conclusions abrégées par le livre ; *Misereátur nostri* ; les saints du 25 au 31 janvier (Propre des saints,
  fascicule II, déjà accessible).
- Suite : le reste de l'année.

## 19. Propres : saints du 14 au 31 janvier (1er janvier 2027)

`data/office/breviaire-fr/hugueny/saints-janvier.json`, 235 pièces : de S. Hilaire à S. Jean Bosco (Propre des saints, fascicule II,
pp. 4-82, `s2`). Le latin et le français y sont sur deux pages en regard. Rien à changer dans l'application. Mêmes règles qu'au § 14.

- Part des lignes du 13 au 31 janvier qui ont leur français : Matines 90 % (85 avant), Laudes 97 % (93), Prime 99 % (99), petites heures
  98 % (97), Vêpres 97 % (92), Complies 99 % (99).
- Restent en latin : l'Écriture et les répons des semaines après l'Épiphanie, les IIe et IIIe dimanches, l'octave de l'Épiphanie (13 janvier) :
  Propre du temps, fascicules III et IV ; psaume 94 ; conclusions abrégées par le livre.
- Trois lignes des leçons de la semaine (1 Cor. 6 ; 2 Cor. 12), citées aussi par le fascicule II dans une homélie ou une antienne, sont
  laissées au Propre du temps.
- Suite : § 20.

## 20. Propres : Épiphanie et temps après l'Épiphanie (2 janvier 2027)

`data/office/breviaire-fr/hugueny/epiphanie-temps.json`, 637 pièces : des premières Vêpres de l'Épiphanie (5 janvier au soir) au samedi avant
la Septuagésime (23 janvier en 2027), Sainte Famille comprise (Propre du temps, fascicules III, pp. 4-191, `t3`, et IV, pp. 6-22 et 116, `t4`). Rien
à changer dans l'application. Mêmes règles qu'au § 14 ; tirets longs entre les membres d'Isaïe rendus par un saut de ligne (§ 15).

- Part des lignes du 1er au 23 janvier qui ont leur français : Matines 91 % (71 avant), Laudes 92 % (76), Prime 99 % (97), petites heures
  96 % (86), Vêpres 91 % (71), Complies 99 % (97).
- Du 6 au 23 janvier, il ne reste en latin que le psaume 94, les conclusions abrégées par le livre, *Misereátur*, et un
  verset du Commun à Laudes (*Amávit eum Dóminus*, 15 janvier), donné au Commun pour d'autres heures seulement.
- Les 1er-5 janvier (Circoncision, Saint Nom de Jésus, 2, 4 et 5 janvier) : § 21.
- **Propre à 2027** : Septuagésime tôt (24 janvier). Les semaines III à VI après l'Épiphanie (fascicule IV, pp. 22-114) ne servent pas cette année ;
  le IIIe dimanche, anticipé au samedi 23, est transcrit.
- Suite : fascicule II (1er-5 janvier), temps pascal, ou le reste de l'année, selon l'accord.

## 21. Propres : 1er-5 janvier (2 janvier 2027)

`data/office/breviaire-fr/hugueny/circoncision-temps.json`, 344 pièces : Circoncision, Saint Nom de Jésus (3 janvier en 2027), octaves de saint Étienne,
de saint Jean et des saints Innocents, vigile de l'Épiphanie (Propre du temps, fascicule II, `t2`). La première impression du livre est donnée : ce
qui vient de Noël ou des 26-28 décembre porte la page de ces jours (pp. 43-101). Rien à changer dans l'application. Mêmes règles qu'au § 14.

- Part des lignes du 1er au 5 janvier qui ont leur français : Matines 97 % (65 avant), Laudes 99 % (66), Prime 100 % (98), petites heures
  98 % (86), Vêpres 99 % (61), Complies 99 % (99).
- Restent en latin : le psaume 94, les conclusions abrégées par le livre, *Misereátur*, et deux paragraphes de la IXe leçon du 3 janvier (octave de
  saint Jean : *Huic tantæ sublimitáti*, *Aquila ipse est Joánnes*), que le fascicule n'imprime pas : il ne donne que le premier (pp. 215-216).
- Suite : temps pascal, par lots (§ 22).

## 22. Propres : temps pascal, 1. de Quasimodo au samedi de la IIIe semaine après Pâques (2 janvier 2027)

`data/office/breviaire-fr/hugueny/quasimodo-temps.json`, 565 pièces : des premières Vêpres de Quasimodo (3 avril 2027 au soir) au samedi 24 avril, solennité
de saint Joseph et son octave comprises (Propre du temps, fascicule VIII, pp. 5-193, `t8` ; PDF de canadienfrancais.org, § 2, le fascicule étant absent
d'archive.org). Le texte d'archive.org manquant, la seconde lecture de machine est un autre réglage de Tesseract. Rien à changer dans
l'application. Mêmes règles qu'au § 14.

- Part des lignes du 3 au 24 avril qui ont leur français : Matines 96 % (77 avant), Laudes 97 % (84), Prime 100 % (99), petites heures
  98 % (93), Vêpres 95 % (89), Complies 99 % (99).
- Restent en latin : les saints d'avril (Annonciation le 5, S. Herménégilde, S. Justin, S. Anicet, S. Anselme, SS. Soter et Caius, S. Georges, S. Fidèle,
  S. Marc aux Vêpres du 24) et « O Doctor óptime », au Propre des saints, fascicule IV ; deux abrégés du samedi de la Sainte Vierge (*Regína cæli.*,
  *Dóminus tecum*) ; le psaume 94, les conclusions abrégées, *Misereátur*.
- Suite : § 23.

## 23. Propres : saints d'avril (2 janvier 2027)

`data/office/breviaire-fr/hugueny/saints-avril.json`, 149 pièces : l'Annonciation (le 5 avril en 2027), puis les saints jusqu'à sainte Catherine de Sienne (30 avril)
et les premières Vêpres de saint Philippe et saint Jacques (Propre des saints, fascicule IV, pp. 26-114, `s4`). Rien à changer dans l'application. Mêmes règles qu'au § 14.
L'alléluia du Temps pascal, entre parenthèses au livre (« T. P. »), est donné sans elles.

- Six textes viennent du Commun (`corps`) : « O Docteur des plus sages » avec le nom de S. Isidore, S. Léon et S. Anselme, comme pour les autres docteurs, et les premiers
  mots de trois antiennes ; l'alléluia y suit la règle de la p. [3]. Ils ne sont pas dans `temps-pascal.json`, faute du latin sans alléluia dans l'année.
- Part des lignes du 3 au 30 avril qui ont leur français : Matines 95 % (93 avant), Laudes 93 % (91), Prime 100 % (99,5), petites heures 99 % (98),
  Vêpres 99 % (95), Complies 99 % (99).
- Restent en latin : l'Écriture et les répons du 25 au 30 avril (fascicule IX du temps) ; les litanies du 25 ; *Gregem tuum* pour deux papes ensemble (22 et
  26 avril), le livre ne donnant que le singulier (p. [289]) ; le psaume 94, les conclusions abrégées, *Misereátur*.
- Suite : § 24.

## 24. Propre du temps : du IVe dimanche après Pâques à la veille de l'Ascension (2 janvier 2027)

`data/office/breviaire-fr/hugueny/rogations-temps.json`, 203 pièces : épîtres de saint Jacques et de saint Pierre, IVe et Ve dimanches, Rogations, premières Vêpres
de l'Ascension (Propre du temps, fascicule IX, pp. 4-66, `t9`) ; du 25 avril au 5 mai 2027. Deux pièces viennent du Commun (`corps`). Rien à changer dans
l'application.

- Part des lignes de ces onze jours qui ont leur français : Matines 93 % (83 avant), Vêpres 94 % (89), petites heures 97 % (96), Prime et Complies 99 % ; Laudes 60 % (59) à cause des
  litanies. Le texte du temps est complet.
- Restent en latin : les litanies du 25 avril ; les saints des 1er au 5 mai (Propre des saints, fascicule V) ; *Gregem tuum* pour deux papes ; le psaume 94, les
  conclusions abrégées.
- Latin : les mots sautés par Divinum Officium le 14 avril (leçon IV) sont rétablis, par `engine/office/corrections_latin.json`.
- Suite : § 25.

## 25. Propre du temps : de l'Ascension à la vigile de la Pentecôte (2 janvier 2027)

`data/office/breviaire-fr/hugueny/ascension-temps.json`, 311 pièces (Propre du temps, fascicule IX, pp. 64-203, `t9`), du 6 au 15 mai 2027. Une pièce vient du
Commun (`corps`, antienne de saint Robert Bellarmin). Rien à changer dans l'application.

- Part des lignes de ces dix jours qui ont leur français : Matines 93 % (62 avant), Laudes 94 % (66), petites heures 97 % (85), Vêpres 87 % (81), Prime 100 % (97),
  Complies 98 %. Le texte du temps est complet.
- Restent en latin : l'apparition de saint Michel (8 mai) et les autres saints de mai (Propre des saints, fascicule V) ; les premières Vêpres de la Pentecôte
  (fascicule X) ; le psaume 94, les conclusions abrégées.
- Latin : deux fautes de Divinum Officium corrigées par `engine/office/corrections_latin.json` (13 et 14 mai, leçon V).
- Suite : § 26.

## 26. Propre du temps : Pentecôte et son octave (2 janvier 2027)

`data/office/breviaire-fr/hugueny/pentecote-temps.json`, 190 pièces (Propre du temps, fascicule X, pp. 4-62, `t10`), du 15 mai au soir au 22 mai 2027, premières
Vêpres de la Trinité comprises. Rien à changer dans l'application.

- Part des lignes du 15 au 22 mai qui ont leur français : Matines 97 % (62 avant), Laudes 99 % (55), petites heures 100 % (Tierce 48, Sexte et None 74), Vêpres 99 % (47),
  Complies 99 % (94).
- Restent en latin : les oraisons des saints de mai, celle du Ier dimanche après la Pentecôte en mémoire, le psaume 94.
- Latin : une faute de Divinum Officium corrigée (19 mai, antienne du *Magnificat*).
- Coquilles du fascicule X (quatre) et trois formes déjà accordées ailleurs : corrigées à l'écran (accord du 2 janvier 2027, audit).
- Suite : § 27.

## 27. Propre des saints : mai (2 janvier 2027)

`data/office/breviaire-fr/hugueny/saints-mai.json`, 286 pièces (Propre des saints, fascicule V, `s5`, pp. 8-123 ; l'invitatoire de sainte Monique est du Commun). Rien
à changer dans l'application. Seuls sont pris les textes que l'année 2026-2027 dit : les fêtes simplifiées n'ont que leur leçon abrégée.

- Part des lignes des jours du 1er au 15, du 19 et du 20 mai qui ont leur français : Matines 98 % (92 avant), Laudes 78 % (74), petites heures 99 % (96 à 97),
  Vêpres 99 % (92).
- Restent en latin : les litanies des Rogations et leurs oraisons (Laudes des 3 au 5 mai), le psaume 94, et l'oraison des papes du 25 mai (*Deus, qui Ecclésiam tuam*),
  qui n'est pas au livre.
- Suite : la Trinité, la Fête-Dieu et la fin de mai (Propre du temps, fascicule X, pp. 60-217 ; Propre des saints, fascicule VI).

## 28. Propre du temps : Trinité et Fête-Dieu (2 janvier 2027)

`data/office/breviaire-fr/hugueny/trinite-temps.json`, 495 pièces (Propre du temps, fascicule X, `t10`, pp. 60-216 : de la Trinité au jeudi octave du Saint-Sacrement).
Rien à changer dans l'application.

- Part des lignes du 22 mai au 3 juin qui ont leur français : Matines 98 % (62 avant), Laudes 99 % (68), Prime presque 100 % (97), Tierce, Sexte et None 99 % (85 à 86),
  Vêpres 95 % (56), Complies 98 %.
- L'hymne de Laudes du lundi (*Splendor Patérnæ glóriæ*) avait été mise à part dans `hors_annee` (§ 10), comme jamais dite : l'année la dit le 24 mai et les 6 et 13
  septembre. Ses huit strophes, relues sur l'image, sont maintenant des pièces de `psautier-jour.json` ; `hors_annee` n'existe plus.
- Dix fautes du latin de Divinum Officium corrigées par `engine/office/corrections_latin.json`, année régénérée : seuls les 23, 27 et 29 mai, 1er et 2 juin changent.
- Restent en latin : les premières Vêpres du Sacré-Cœur (3 juin), les oraisons des saints des 25, 28 et 29 mai, 1er et 2 juin, le psaume 94.
- Suite : le Sacré-Cœur (fascicule XI) et les saints de la fin de mai et de juin (Propre des saints, fascicule VI).

## 29. Propre du temps : le Sacré-Cœur et son octave (2 janvier 2027)

`data/office/breviaire-fr/hugueny/sacre-coeur-temps.json`, 286 pièces (Propre du temps, fascicule XI, `t11`, pp. 4-146 : des premières Vêpres du Sacré-Cœur aux
leçons du samedi qui suit l'octave). Rien à changer dans l'application.

- Part des lignes du 3 au 12 juin qui ont leur français : Matines 94 % (67 avant), Laudes 97 % (70), Prime presque 100 % (94), Tierce, Sexte et None 96 % (78 à 79),
  Vêpres 96 % (59), Complies 99 %.
- Dix fautes du latin de Divinum Officium corrigées par `engine/office/corrections_latin.json`, année régénérée : seuls les 27, 28 et 30 mai, 3, 6, 8 et 10 juin changent.
  Cinq sont du fascicule X : la comparaison au bréviaire de 1942 a été refaite sur tout le § 28 avec un outil plus fin, qui relève aussi les mots omis. Les pièces de
  `trinite-temps.json` suivent le latin corrigé ; leur français n'a pas changé.
- Une correction du latin se porte aussi dans l'office propre à la France, qui recopie la veille de ses fêtes (ici le 6 juin) : après `breviaire.py`, relancer
  `python3 engine/office/breviaire_france.py 2026`. L'essai de `propre-de-france.test.ts` signale l'oubli.
- Restent en latin : la fête de Marie Reine (5 juin), de 1954, absente d'Hugueny ; les saints (4, 6, 9 au 12 juin) ; une phrase de la leçon III du 12 juin
  (*Addúxit autem Isai Samma…*), que le livre ne traduit pas ; le psaume 94.
- Suite : les saints de la fin de mai et de juin (Propre des saints, fascicule VI), puis les semaines après la Pentecôte (fascicules XI et suivants).

## 30. Propre des saints : fin de mai et juin (2 janvier 2027)

`data/office/breviaire-fr/hugueny/saints-juin.json`, 251 pièces (Propre des saints, fascicule VI, `s6`, pp. 6-126 : de saint Augustin de Cantorbéry, 28 mai, aux saints
Jean et Paul, 26 juin). Rien à changer dans l'application. Seuls sont pris les textes que l'année 2026-2027 dit.

- Part des lignes du 25 mai au 27 juin qui ont leur français : Matines 94 % (91 avant), Laudes 99 % (96), Prime presque 100 %, Tierce, Sexte et None 98 % (97),
  Vêpres 98 % (93), Complies 99 %.
- Huit fautes du latin de Divinum Officium corrigées par `engine/office/corrections_latin.json`, année régénérée : seuls les 9, 10, 18, 19 et 24 juin changent ; l'office
  propre à la France ne change pas.
- Marie Reine (5 juin) prend au livre les passages de l'Écriture qu'elle a en commun avec la fête de Marie Médiatrice (pp. 31-34) ; son invitatoire, ses répons propres et
  son verset *Stabat juxta crucem* restent en latin.
- Restent en latin : les semaines après la Pentecôte (13 au 27 juin : leçons des Rois, répons, antiennes du Magnificat), l'oraison des papes du 25 mai, le psaume 94.
- Suite : les semaines après la Pentecôte (Propre du temps, fascicule XI, pp. 147 et suivantes, puis XII), et les saints de la fin de juin et de juillet (fascicule VII).
