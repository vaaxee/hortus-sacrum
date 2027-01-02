# Bréviaire romain et Officium parvum : recherche d'une traduction française ancienne (22 novembre 2026)

Demande de l'utilisateur (22 nov.) : trouver une traduction française **ancienne et identifiée** du Bréviaire romain et
de l'Officium parvum B.M.V., pour afficher le français en regard du latin. Règle (REFONTE § 5.5, CLAUDE.md § 13 et
§ 15) : le français ne s'affiche que si son édition ancienne est identifiée ; aucune traduction faite par le modèle ; les
fichiers `Francais` de Divinum Officium, qui ne disent pas leur édition, restent écartés.

Ce document : les éditions examinées, la recommandation, ce qui a été transcrit, ce qui reste.

## 1. Officium parvum B.M.V.

| Édition | Accès | Approbation | Français | Scan, couche texte | Verdict |
|---|---|---|---|---|---|
| **Petit office de la Sainte Vierge et des morts, sépulture des défunts, messe, chemin de la croix, prières des quarante-heures, etc.**, Montréal, 1905 (emblème de la Congrégation de Notre-Dame de Montréal sur la page de titre) ; traducteur non nommé | archive.org `cihm_98272` (microfiche ICMH/Canadiana 98272, exemplaire de la Bibliothèque nationale du Québec ; 349 images, 300 ppi) | « Permis d'imprimer, ✠ Zotique, Év. de Pogla, V. G., Aux. à Montréal, 4 juin 1905 » (Mgr Zotique Racicot), vu sur l'image n5 | **Oui**, en regard : français page paire, latin page impaire ; les trois offices (Purification-Avent, Avent, Noël-Purification), le temps pascal, la Septuagésime, l'office des Morts | Lisible ; quelques lettres effacées ou brisées ; couche ABBYY correcte sur la plupart des pages, illisible sur une page sur dix environ (pages sombres ou de travers) | **Retenu** |
| *Petit office de la Sainte Vierge Marie avec l'office des morts…, selon le Bréviaire romain*, Tournai, Desclée, Lefebvre et Cie, 1875 | bibliotheque-catholique.com (`00/Mariologie/Petit office de la Sainte Vierge Marie selon le bréviaire romain.pdf`, scan Google) | *Imprimatur* de Mgr Dumont, évêque de Tournai | **Non** : latin seul, rubriques en français | Bon | Écarté (pas de traduction) |
| Dom Gaétan Froment, *Le Petit office de la Sainte Vierge expliqué et commenté*, édition latine-française, Ligugé, impr. Saint-Martin, 1893 | trouvé seulement sur Scribd (téléversement d'un particulier) ; ni archive.org, ni Google Livres (quota de l'API épuisé), ni Gallica (accès bloqué par Cloudflare depuis l'environnement) | Abbé de Ligugé ; *Imprimatur* de Poitiers, 12 avril 1893 | Oui, avec commentaire | Inconnu | **Piste** : meilleure édition française (bénédictine, commentée) si un scan libre est trouvé ; Scribd n'est pas une source admise |
| *Le Petit office de la très sainte Vierge noté en plain-chant*, Solesmes, 1893 | churchmusicassociation.org (PDF) | *Imprimatur* du Mans, 1893 | Non (latin noté) | — | Écarté |
| *Guide du jeune homme* (1882, `cihm_45340`) ; *Mine spirituelle* (1883, `cihm_53671` ; 1915, `minespirituelleo00sain`) ; *Office de la Sainte Vierge* (1873, `cihm_92865`) | archive.org | — | Latin seul pour l'office (les recueils traduisent les prières, pas les psaumes de l'office) | — | Écartés |
| *Paroissien romain*, Tours, Mame, 1890 (déjà dans le projet) | `paroissienromain00tour` | Archevêque de Tours | Oui, mais « Office ordinaire de la sainte Vierge » = Vêpres du commun du Bréviaire, pas le Petit office | Bon | Écarté pour le Petit office (utile pour les Vêpres du dimanche) |
| Éditions de 1947 (Roguet, sur le psautier de Bea) et 1959 (*editio amplior*, Bea, trad. Mont-César) | non numérisées | — | — | — | Hors période (psautier de Bea, rubriques postérieures) |

Recherches sans résultat : archive.org (titres « petit office », « office de la sainte vierge », « officium parvum »,
« heures », par langue fre), recherche web (Parallel Search) sur Gallica, Google Livres, HathiTrust.

### Faisabilité de l'alignement

`data/office/parvum.json` compte **224 paragraphes** latins (dédoublonnés) ; les heures en sont des listes d'indices.
L'édition de 1905 suit le même latin (texte de saint Pie V revu sous Urbain VIII ; le psautier du Petit office n'a pas
été touché par *Divino afflatu*). Écarts constatés sur les Complies :

- l'édition **abrège** ce que DO écrit en entier : « Je vous salue, Marie, etc. », « Gloire soit au Père, etc. »
  (sauf à l'ouverture de l'heure), Pater, Ave, Credo réduits à leurs premiers mots latins ; ces abréviations sont gardées ;
- un même paragraphe latin peut correspondre à **deux traductions** dans l'édition (le verset *Angelus Domini*, para. 12,
  traduit « a annoncé… a conçu » au capitule, « annonça… conçut » après l'*Alma Redemptoris*) : alignement partiel,
  signalé ;
- l'hymne est traduite en **prose**, une strophe par paragraphe (alignement strophe à strophe possible) ;
- les psaumes : un alinéa français par verset latin, alignement ligne à ligne possible ;
- une traduction de l'antienne *Spiritus Sanctus* omet l'« alleluia » du latin (para. 14) ; gardé tel qu'imprimé.

L'alignement par indice est donc faisable, avec une note par paragraphe. Une **empreinte du latin** (SHA-1, 12 caractères)
accompagne chaque entrée : si `engine/office/parvum.py` régénère `parvum.json` et déplace les indices, le contrôle
`engine/office/test_parvum_fr.py` échoue au lieu d'afficher un français en face du mauvais latin.

## 2. Bréviaire romain

| Édition | Accès | Approbation | Couverture | Texte français | Scan | Verdict |
|---|---|---|---|---|---|---|
| **P. Étienne Hugueny, O. P.** (avec l'abbé Obert), *Le Bréviaire romain, textes latins et français*, Paris, Labergerie : corps (Ordinaire, Psautier, Commun des saints), 14 fascicules du Propre du temps, 14 du Propre des saints, 2 suppléments | archive.org, mis en ligne par « oradtrad » d'après les scans de la Bibliothèque Saint Libère (liberius.net) : `le-breviaire-romain-000001439` (corps), `le-breviaire-romain-propre-du-temps-fascicule-<1-14>-…`, `le-breviaire-romain-propre-des-saints-fascicule-<1-14>-…`, `le-breviaire-romain-supplement-<1-2>-…` ; **le fascicule 8 du Propre du temps manque** sur archive.org | *Imprimatur* Paris, 8 sept. 1934 (V. Dupin, v. g.) ; lettres des cardinaux Maurin (Lyon, 1933), Verdier (Paris, 1934), Binet (Besançon, 1932). Le corps numérisé est la « nouvelle édition » achevée d'imprimer le 15 août 1947 (Desclée De Brouwer, Bruges) | **Tout** : psaumes, hymnes (traduction « rythmée »), antiennes, capitules, répons, oraisons, leçons des trois nocturnes, homélies, légendes des saints ; rubriques de *Divino afflatu* (calendrier 1933-1964 en tête) | Psaumes traduits **de l'hébreu** (« traduction critique », le sens de la Vulgate souvent préféré, et donné en note quand il diffère : « V. : qui m'a délivré du filet des chasseurs… ») ; antiennes, hymnes, leçons traduites du latin | Excellent (impression nette, 300-384 ppi) ; couche texte ABBYY bonne mais colonnes latin/français entremêlées | **Recommandé** pour le Bréviaire, sauf pour les psaumes (voir plus bas) |
| **L.-Cl. Fillion**, p. s. s., *Le nouveau psautier du Bréviaire romain, texte et traduction, avec notes succinctes*, 7e éd., Paris, Lecoffre-Gabalda, 1917 | archive.org `lenouveaupsautie00gl` (Université d'Ottawa, 558 images, 500 ppi) | *Nihil obstat* H. Garriguet ; *Imprimatur* Paris, 4 juin 1912 (P. Thomas) | Psautier de saint Pie X (*Divino afflatu*, 1911) dans l'ordre liturgique, avec les cantiques (Benedictus, Magnificat, Nunc dimittis, cantiques de Laudes) ; ni hymnes ni propre | Traduction **de la Vulgate** (« au fond, celle de Sacy », revue), versets numérotés | Bon ; couche texte correcte | **Recommandé pour les psaumes** (Bréviaire et Petit office) |
| *Les hymnes du Bréviaire romain traduites littéralement en français avec le texte latin en regard*, 4 fasc., [Ottawa, Université d'Ottawa], 1900 | archive.org `cihm_58336` … `cihm_58339`, `cihm_48265` | à vérifier | Hymnes seules | Traduction littérale | Microfiche | Complément possible pour les hymnes |
| *La Sainte Bible*, trad. Crampon, Desclée, 1923 (déjà dans le projet, `data/ecriture/ps.json`) | Wikisource relu | *Imprimatur* | Psaumes | **Traduite de l'hébreu**, numérotation hébraïque | — | **Écartée pour le Bréviaire** (voir ci-dessous) |
| Fillion, *Le nouveau psautier…*, autre exemplaire | bibliotheque-catholique.com, `_en_attente` (27 Mo) | — | — | — | — | Doublon de `lenouveaupsautie00gl` |
| Le Tourneux (1688), abbé Bayle, autres « Bréviaire romain traduit » | non trouvés en ligne ; Le Tourneux condamné par l'officialité de Paris (1688, `sentencerendu00pari`) | — | — | — | — | Écartés |

### Crampon 1923 et le psautier du Bréviaire : conclusion prudente

Les psaumes de Crampon **ne peuvent pas servir** de traduction en regard du psautier du Bréviaire :

1. **Texte traduit différent** : Crampon traduit l'hébreu massorétique, le Bréviaire chante la Vulgate (psautier gallican).
   Exemple, Ps 109 (Vulg.), 3 : « *Tecum principium in die virtutis tuæ in splendoribus sanctorum: ex utero, ante
   luciferum, genui te* » ; Crampon (Ps 110, 3) : « Ton peuple accourt à toi au jour où tu rassembles ton armée, avec des
   ornements sacrés ; du sein de l'aurore vient à toi la rosée de tes jeunes guerriers. » Le sens n'est plus le même ;
   l'antienne tirée du verset latin perdrait son appui.
2. **Numérotation décalée** (Ps 9-147 : Vulgate = hébreu − 1, avec des psaumes fusionnés ou coupés : 9-10, 113-115,
   146-147) et **découpage des versets** différent (titres comptés comme versets chez Crampon : Ps 86/87, 1).
3. Vocabulaire étranger à l'office (« Yahweh », « Séla »).

`ps.json` garde d'ailleurs en regard le latin de la Vulgate (numérotation Vulgate du côté latin) : il reste utile en
lecture biblique, pas comme traduction liturgique. Pour les psaumes du Bréviaire, **Fillion 1917** (Vulgate, ordre de
*Divino afflatu*, *imprimatur*) est la bonne source ; Hugueny traduit l'hébreu, comme Crampon, mais donne le sens de la
Vulgate en note quand il s'écarte.

### Faisabilité pour `data/office/breviaire/2026-2027/`

Les psaumes y sont des paragraphes « `[r]Psalmus N[/r]` » à un verset par ligne (867 paragraphes de `communs.json`
contiennent un psaume) : un alignement par **numéro de psaume et de verset** avec Fillion (versets numérotés) est
faisable, mais il faut d'abord découper Fillion par verset (OCR à relire, mise en page par hémistiches). Pour le reste
(hymnes, antiennes, capitules, oraisons, leçons), Hugueny couvre tout, mais l'alignement doit se faire pièce par pièce
(titres du propre, jour par jour) : c'est un chantier de l'ordre de plusieurs milliers de pièces, à mener par lots
(Ordinaire et Complies d'abord, puis psautier, puis commun, puis propres).

## 3. Recommandation

1. **Officium parvum** : édition de **Montréal 1905** (`cihm_98272`), la seule édition latin-français approuvée et
   numérisée librement trouvée ; transcrire le reste par heure, sur le modèle des Complies. Si un scan libre de **Froment,
   Ligugé 1893** apparaît (Gallica, Google Livres), le comparer : traduction bénédictine, commentée, peut-être préférable.
2. **Bréviaire romain** : **Fillion 1917** pour les psaumes et cantiques ; **Hugueny (Labergerie, 1934, rééd. 1947)**
   pour tout le reste. Point à faire trancher par l'utilisateur : Hugueny est mort en 1942 et l'abbé Obert à une date
   inconnue ; les scans portent « toute reproduction à but non lucratif est autorisée » (Bibliothèque Saint Libère) ; le
   projet demande des éditions « antérieures à 1955, domaine public ».
3. **Crampon** : ne pas l'employer pour le psautier liturgique.
4. **Indulgence** : l'Enchiridion 1952 indulgencie la récitation du Petit office ; aucune de ces éditions ne porte de
   déclaration de fidélité (can. 934 § 2) : le compteur continue de s'appuyer sur le latin.

## 4. Ce qui est fait

- `data/office/parvum-fr.json` (proposition, **non branchée** : ni chargeur, ni `seed.mjs`, ni affichage) : une entrée par
  paragraphe latin de `parvum.json` (224), avec `la_sha1`, `statut`, `page`, `fr`, `note`, `lecture`.
  - **état au 22 nov. au soir : 201 paragraphes alignés sur 224** (159 « aligné », 42 « aligné en partie »),
    11 sans équivalent (titres ou rubriques de DO que l'édition n'imprime pas, et le verset de l'Avent *Hodie scietis*,
    para. 120, absent de l'édition), **12 « à transcrire »** (voir § 5) ;
  - par heure : Complies et antiennes finales (pp. 36-58), Vêpres (pp. 10-36), Laudes (pp. 108-136), Prime, Tierce,
    Sexte, None (pp. 138-180), **Matines (pp. 60-106)** : invitatoire et psaume 94, hymne *Quem terra*, psaumes des trois
    nocturnes avec leurs antiennes, Pater et absolution, bénédictions, leçons de l'Avent (S. Luc) et « de Noël à l'Avent »
    (Ecclésiastique) avec leurs répons, *Te Deum* ;
  - « aligné en partie » : un même paragraphe latin imprimé sous plusieurs formes selon l'heure (la forme retenue et
    les autres sont dans la note), formes pascales avec *alleluia* que l'édition n'imprime pas (para. 123, 124),
    répons dont DO omet le Gloria alors que l'édition ne l'imprime qu'avec (122, 135), ouverture de Matines dont
    l'édition omet le répons « Hâtez-vous… » (89, 121, 132).
  - Écarts de l'imprimé gardés et notés (Matines) : « le Très-Haut a sacrifié son tabernacle » (Ps 45, p. 78, pour
    *sanctificavit*), « Eaint-Esprit » (p. 90), « Les fille de Tyr » (p. 76), « Rendons grâce à Dieu » (p. 92),
    « Vous. Seigneur » (p. 92), « Deuxieme », « Troisieme » sans accent ; Pater de la p. 72 « Et ne nous induisez pas
    en tentation » et de la p. 90 « Et ne nous laissez pas succomber à la tentation » (la p. 90 est retenue, l'autre
    notée). Lectures douteuses de Matines : ponctuation effacée après « Saint-Esprit » (Gloria de l'invitatoire, p. 62)
    et après « ô Dieu » (premier verset du *Te Deum*, p. 96), rendues par deux-points et virgule ; répons *Missus est*
    (p. 100) sous une impression tachée, lettres restituées par le contexte (liste dans le champ `lecture`).
- Méthode : texte ABBYY d'archive.org et Tesseract (fra, `--psm 6`) comparés mot à mot à la transcription, puis chaque
  page française (images n37 à n59) relue sur l'image. Lectures sous une impression abîmée, sûres par le contexte :
  « Que vou[s] destinez … à toutes les n[ati]ons » (p. 42), « l'hér[i]tage céleste », « temple [d]e », « chastes
  [e]ntrailles », « les n[a]tions » (p. 44), « bien[h]eureuse » (p. 46), « s'est [l]evée », « digne de v[o]us louer »
  (imprimé « veus », p. 52) ; « prît » (p. 46) vérifié à l'agrandissement. Gardés tels qu'imprimés : « Que le grâce de
  Dieu » (p. 54, renvoi), répons marqué ℣ (p. 54), « J.-C N.-S. » (p. 54), « de la grandeur » pour *agnitionis* (p. 40).
- `engine/office/test_parvum_fr.py` : contrôle de l'alignement (nombre d'entrées, empreintes du latin, statuts).

## 5. Ce qui reste

1. Petit office : **12 paragraphes restent « à transcrire »**, faute d'un scan lisible : la prise de vue de la microfiche
   coupe la marge droite ou l'impression est effacée, et il manque des mots entiers. Ouverture de Laudes (46, 63) et
   psaume 92 avec ses antiennes (47, 66, 71, 80), p. 108 (image n112) ; psaume 125 de None (137, 145, 149), p. 170
   (n174) ; psaume 126 de None (138), p. 172 (n176) ; oraison de Prime « De la Purification à l'Avent » (162), p. 146
   (n150) ; oraison de Sexte (174), p. 168 (n172). archive.org n'a pas d'autre exemplaire de cette édition ; il faut un
   autre scan (Canadiana, BAnQ) ou l'imprimé.
2. Décider comment représenter un paragraphe latin qui a deux traductions selon le contexte (para. 12) : soit une
   variante par heure dans `parvum-fr.json`, soit dédoubler le paragraphe dans `parvum.py`.
3. Brancher l'affichage (chargeur dans `app/src/lib/office/parvum.ts`, `seed.mjs`, test mot pour mot) quand l'office
   entier sera transcrit, ou heure par heure si l'utilisateur le préfère.
4. Bréviaire : Fillion + Hugueny validés par l'utilisateur (22 nov., § 6) ; psautier de Fillion en cours (§ 6) ;
   retrouver le fascicule 8 du Propre du temps d'Hugueny (liberius.net).
5. Froment 1893 : chercher un scan libre (Gallica, Google Livres).

## 6. Bréviaire : décision et psautier de Fillion (22-23 novembre)

**Décision de l'utilisateur (22 nov.)** : Fillion pour les psaumes, Hugueny pour tout le reste (REFONTE § 5.5).

### Fait : `data/office/breviaire-fr/psautier-fillion.json` (non branché)

- Source complète en tête du fichier (ouvrage, 7e édition « soigneusement revue », Lecoffre-Gabalda 1917, *Nihil obstat*
  H. Garriguet, *Imprimatur* Paris 4 juin 1912 P. Thomas, vus sur les images n8-n9 ; URL ; pages), méthode, alignement.
- Chaîne rejouable `engine/recueils/relecture/fillion/` : `prep.py` (filet des notes, zone du texte, Tesseract fra
  `--psm 6`), `brouillon.py` (lectures ABBYY et Tesseract alignées ligne à ligne et mot à mot, désaccords numérotés),
  `decisions.txt` (choix par désaccord, structure des versets, renvois, remarques ; chaque page marquée `ok` a été relue
  entière sur l'image), `appliquer.py` → `pages/p<NNN>.txt` (pages relues, versionnées), `assembler.py` → JSON.
- **Fait : l'office du dimanche entier (pp. 13-97), les Complies de toute la semaine, et le lundi de Matines à None
  (pp. 99-151)**, soit 54 psaumes et 7 cantiques, **959 versets** : Ps 1-20, 23, 26-33, 46, 50, 53, 60, 62, 69, 70,
  76, 85, 87, 90, 92, 94, 99, 102, 109-113, 116, 117, 118, 133, 148 ; cantiques des trois jeunes gens (Dan. 3, 57-88
  et 56 ; Dan. 3, 52-57), de Zacharie, de la sainte Vierge, de Siméon, de David (I Par. 29, 10-13), d'Isaïe (Is. 12).
  Les Vêpres du lundi commencent p. 151 (Ps 114, 3 versets relus sur 9 : en attente, non livré).
- Numéros des versets : ceux de la Vulgate, pris dans l'ordre du latin de DO (`Psalterium/Psalmorum/PsalmN.txt`), et
  vérifiés contre l'imprimé (même nombre de versets, sinon l'assemblage s'arrête). Fillion numérote les secondes parties
  des Ps 9 (« Ut quid, Domine », hébr. 10) et 113 (« Non nobis », hébr. 115) à partir de 1 : numéros de la Vulgate
  donnés, avec une note. Ps 94 (invitatoire) : DO chante le texte du psautier romain, Fillion traduit la Vulgate
  (11 versets contre 10) : numérotation de Fillion, sans alignement ligne à ligne. Benedicite : DO chante deux versets
  par ligne : numéros de Fillion ; la doxologie (« Bénissons le Père… ») est imprimée avec le v. 88.
- Alignement : `lignes_la` (étiquettes des lignes latines de DO, « 2a », « 2b »…) et `ligne_la` (ligne où le verset
  commence) ; `engine/office/test_psautier_fr.py` vérifie, pour chacun des 365 paragraphes « Psalmus N(a-b) » du latin
  livré qui portent un psaume fait, que le nombre de lignes latines égale le nombre d'étiquettes. Un verset que DO laisse
  au milieu d'une ligne (Ps 76, 16) est rattaché à cette ligne.
- Graphies et lectures gardées ou notées (champ `lecture` du verset, 28 versets) : « Seigueur » (Ps 23, 8),
  « environnné » (Ps 114, 3), « jusqu'a » (Ps 17, 7), « rejoui » (Ps 29, 2), « c'est elie » (Ps 26, 4 : l brisé, lu
  « elle ») ; « à » initial perdu par les deux lectures et vu sur l'image (Ps 18, 12 ; Ps 30, 20) ; notes manuscrites au
  crayon dans les marges (Ps 3, 4 ; Ps 17, 29 et 47), non reprises ; « Émigre » (Ps 10, 2), « j'ai désire »
  (Ps 118, 40), « Mon àme » (Ps 102, 2 : accent imprimé grave, circonflexe brisé ?) ; t italiques lus l par l'OCR
  (« retentit », Ps 117, 15 ; « atteint », Ps 70, 19 ; « s'étend », Ps 102, 17) ; points ou traits parasites non repris
  (« tomber,. », Ps 117, 13 ; « Seigneur,. », Ps 118, 174 ; « qui. était », Ps 112, 9 ; « pitié ?- », Ps 76, 10 ;
  « car. j'ai », Ps 85, 3 ; « -Selon », Ps 11, 9) ; note manuscrite au crayon dans la marge (Ps 3, 4), non reprise ;
  « siècles » sous une tache (Dan. 3, 53). Découpage de l'imprimé gardé quand Fillion place un numéro autrement que DO
  (Ps 60, 4 ; Ps 70, 16 et 19). Renvois typographiques (« [fin » imprimé à droite d'une ligne voisine, au-dessus ou
  au-dessous) remis à leur place.
- Mise en forme : un verset sur une ligne (les vers du parallélisme réunis) ; espace avant « ; : ? ! » uniformisée ;
  italiques (mots ajoutés pour le sens) et petites capitales non marqués ; notes de Fillion non reprises.

### Fait le 26-27 novembre : jeudi, vendredi, samedi ; psautier complet

- **Jeudi** (pp. 297-363) : Ps 61, 65, 67, 68, 97, 89, 35, 146, 22, 71-75, 132, 135-137 ; cantiques de Jérémie
  (Jer. xxxi, 10-14) et de Moïse (Exod. xv, 1-19). **Vendredi** (pp. 371-443) : Ps 77-84, 86, 88, 98, 142, 147, 21,
  138-141 ; cantiques d'Isaïe (Is. xlv, 15-26) et d'Habacuc (Hab. iii, 2-19). **Samedi** (pp. 451-519) : Ps 104-108,
  149, 91, 63, 150, 93, 101, 103, 143, 144 ; cantiques de l'Ecclésiastique (Eccli. xxxvi, 1-16) et de Moïse
  (Deut. xxxii, 1-43). Les hauts des pp. 363, 443 (Ps 141 entier) et 519 sont relus.
- Bilan : **150 psaumes, 17 cantiques, 2684 versets** ; `test_psautier_fr.py` : 867 paragraphes « Psalmus » du latin
  livré contrôlés, aucun psaume sans français. Le symbole *Quicumque* (Prime du dimanche, `Psalm234` de DO) n'est pas
  imprimé par Fillion : à prendre chez Hugueny.
- Cantiques que DO coupe autrement que Fillion (Jérémie, Moïse ×2, Isaïe xlv, Habacuc) : numéros de Fillion, sans
  alignement ligne à ligne (note dans chaque pièce) ; l'Ecclésiastique suit les 16 lignes de DO. Habacuc : Fillion titre
  « iii, 1-19 » mais numérote 2-19.
- Numérotation : Ps 132, Fillion compte 4 versets (la Vulgate 3) : numéros de Fillion, le v. 3 rattaché à la ligne
  latine « 2b » ; Ps 147, Fillion numérote 12-20 (hébreu) : numéros de la Vulgate 1-9, avec une note ; Ps 108, 22 :
  « Délivrez-moi, » (fin du v. 21 chez Fillion) compté au v. 22, comme le latin de DO (« Libera me ») ; Ps 68, 20-21,
  Ps 72, 2 et 5, Ps 88, 9 : numéros que les deux lectures avaient perdus, rétablis sur l'image ; numéros
  imprimés au milieu d'une ligne (Ps 97, 9 ; Ps 89, 12 ; Ps 82, 12) : découpage de l'imprimé gardé.
- Lectures notées (champ `lecture`, 83 versets en tout) : « evanouis » sans accent (Ps 89, 9) ; « langue à parcouru »
  (Ps 72, 9) ; « il » brisé (Ps 71, 12) ; « avez » brisé (Ps 73, 15) ; trace au-dessus de « votre » (Ps 73, 11) ;
  « fleuves » sous une tache (Ps 88, 26) ; « voi[-]sins » sans trait d'union (Ps 79, 7) ; ponctuation effacée après
  « instruit » (Ps 93, 12 : virgule retenue) ; « humiliation. car » (Ps 135, 23) ; « les fabricants ; [d'erreurs. »
  (Is. xlv, 16 : point-virgule non repris) ; « extrêmement » sans ponctuation en bout de ligne (Ps 106, 38) ; accents
  et traits parasites non repris (Ps 77, 39 ; Ps 78, 1 ; Ps 107, 11 ; Ps 103, 33 ; Ps 138, 8). Graphies modernisées sur
  l'image seulement quand l'imprimé porte l'accent (« Égypte », « instruisît », « apprît », « nourrît ») ; « Il » lu
  « ]l » ou « II » par l'OCR rétabli.
- `assembler.py` : nouveaux cantiques (`CANTIQUES`), Ps 132 (`DECOUPE`), Ps 147 (`NOTES`).

### Reste (psautier)

- ~~Brancher le psautier~~ : **fait** le 27 nov. (`app/src/lib/office/psautier-fr.ts`, REFONTE § 5.5) ; sur toute
  l'année calculée, tous les psaumes sont alignés ligne à ligne sauf la seconde partie du Ps 144 (13b-21, dont la première
  ligne latine continue le v. 13, imprimé dans la partie précédente : latin seul en face) ; 12 cantiques et le Ps 94 de
  l'Épiphanie en bloc ; l'invitatoire de chaque jour (texte du psautier romain, sans titre « Psalmus 94 ») et le
  *Quicumque* restent en latin seul. Hugueny pour le reste.
- Relire, si l'utilisateur le souhaite, les versets marqués `lecture` (points douteux ci-dessus et au § 6).

Renvois typographiques : `appliquer.py` remet chaque « [fin » à la ligne qu'il complète (règle écrite dans la fonction
`renvois`), vérifiée sur chaque page relue ; les cas ambigus (`AMBIGUS=1`) ont été revus (renvoi « [du chaume. » du
cantique de l'Exode corrigé à la main).

### Hugueny : table des fascicules (archive.org, scans de la Bibliothèque Saint Libère, 2014)

Pages de titre lues sur la couche texte, et sur l'image quand elle était douteuse (Propre du temps IV, XI-XIV ; Propre
des saints 3). Toutes portent « LABERGERIE, PARIS » et la mention « © Bibliothèque Saint Libère 2014. Toute reproduction
à but non lucratif est autorisée ».

| Identifiant archive.org | Contenu |
|---|---|
| `le-breviaire-romain-000001439` | Corps du Bréviaire : Ordinaire, Psautier, Commun des saints (« Textes latins et français », « Psallite sapienter » ; *Imprimatur* Paris 1934 ; nouvelle éd. 1947) |
| `le-breviaire-romain-propre-du-temps-fascicule-1-000001180` | Propre du temps I : du Ier dimanche de l'Avent à la vigile de la Nativité |
| `…-propre-du-temps-fascicule-2-000001181` | II : de Noël (25 décembre) à la vigile de l'Épiphanie |
| `…-propre-du-temps-fascicule-3-000001182` | III : de l'Épiphanie (6 janvier) au IIe samedi après l'Épiphanie |
| `…-propre-du-temps-fascicule-4-000001183` | IV : du IIIe dimanche après l'Épiphanie au samedi avant la Quinquagésime (comprend la Septuagésime) |
| `…-propre-du-temps-fascicule-5-000001184` | V : de la Quinquagésime au samedi avant le IVe dimanche de Carême |
| `…-propre-du-temps-fascicule-6-000001185` | VI : du samedi avant le IVe dimanche de Carême au mercredi de la Semaine sainte |
| `…-propre-du-temps-fascicule-7-000001186` | VII : du Jeudi saint au samedi de la semaine de Pâques |
| — | **VIII : absent d'archive.org**, retrouvé le 29 déc. sur canadienfrancais.org (par déduction : du dimanche *in albis* au samedi avant le IVe dimanche après Pâques) |
| `…-propre-du-temps-fascicule-9-000001188` | IX : du IVe dimanche après Pâques au samedi, vigile de la Pentecôte |
| `…-propre-du-temps-fascicule-10-000001189` | X : du dimanche de la Pentecôte au jeudi, octave du Saint-Sacrement |
| `…-propre-du-temps-fascicule-11-000001190` | XI : de la fête du Sacré-Cœur au samedi de la VIe semaine après la Pentecôte |
| `…-propre-du-temps-fascicule-12-000001191` | XII : du VIIe dimanche après la Pentecôte au samedi avant le IIIe dimanche d'août |
| `…-propre-du-temps-fascicule-13-000001192` | XIII : du IIIe dimanche d'août au samedi avant le IIIe dimanche d'octobre |
| `…-propre-du-temps-fascicule-14-000001193` | XIV : du IIe dimanche d'octobre au samedi de la Ve semaine de novembre (titres tels qu'imprimés, XIII et XIV se chevauchent) |
| `le-breviaire-romain-propre-des-saints-fascicule-1-000001194` | Propre des saints 1 : de S. Clément Ier (23 novembre) à S. Thomas apôtre (21 décembre) |
| `…-propre-des-saints-fascicule-2-000001195` | 2 : de S. Hilaire (14 janvier) à S. Jean de Matha (8 février) |
| `…-propre-des-saints-fascicule-3-000001196` | 3 : de S. Cyrille d'Alexandrie (9 février) à S. Benoît abbé (21 mars) |
| `…-propre-des-saints-fascicule-4-000001197` | 4 : de S. Gabriel archange (24 mars) à Ste Catherine de Sienne (30 avril) |
| `…-propre-des-saints-fascicule-5-000001198` | 5 : de S. Philippe et S. Jacques (1er mai) à S. Bède le Vénérable (27 mai) |
| `…-propre-des-saints-fascicule-6-000001199` | 6 : de S. Augustin de Cantorbéry (28 mai) à SS. Jean et Paul (26 juin) |
| `…-propre-des-saints-fascicule-7-000001200` | 7 : du IVe jour dans l'octave de S. Jean-Baptiste (27 juin) à S. Alexis (17 juillet) |
| `…-propre-des-saints-fascicule-8-000001201` (et doublon `…_202302`) | 8 : de S. Camille de Lellis (18 juillet) à la Transfiguration (6 août) |
| `…-propre-des-saints-fascicule-9-000001202` | 9 : de S. Gaétan (7 août) à S. Joseph Calasanz (27 août) |
| `…-propre-des-saints-fascicule-10-000001203` | 10 : de S. Augustin (28 août) aux Stigmates de S. François (17 septembre) |
| `…-propre-des-saints-fascicule-11-000001204` | 11 : de S. Joseph de Cupertino (18 septembre) au Saint Rosaire (7 octobre) |
| `…-propre-des-saints-fascicule-12-000001205` | 12 : de Ste Brigitte (8 octobre) à la vigile de la Toussaint (31 octobre) |
| `…-propre-des-saints-fascicule-13-000001206` | 13 : de la Toussaint (1er novembre) à son octave, et l'office des morts |
| `…-propre-des-saints-fascicule-14-000001207` | 14 : offices des dédicaces et saints du 9 au 22 novembre |
| `le-breviaire-romain-supplement-1-000001208` | Supplément I : bulles de Pie V et Pie X, divisions de l'année liturgique, rubriques générales du Bréviaire |
| `le-breviaire-romain-supplement-2-000001209` | Supplément II : sept psaumes de la pénitence, litanies des saints, bénédiction de la table, prières pour le voyage, préparation à la messe et action de grâces, litanies approuvées, bénédictions diverses |

Le Propre des saints du 1er au 13 janvier (S. Hilaire ouvre le fascicule 2) est sans doute dans le fascicule 2 du Propre
du temps (Noël à l'Épiphanie), à vérifier. Couche texte : Tesseract (`fra+Latin`), colonnes latin et français
entremêlées : la transcription demandera le même travail que pour Fillion (découpe des colonnes, relecture sur l'image).

## Hugueny, lot 0 : Prime et Complies (31 décembre 2026)

254 pièces lues sur l'image, puis comparées mot à mot à deux lectures de machine (ABBYY et Tesseract), sans faute de texte trouvée ; seconde lecture indépendante à l'œil sur 6 pages, 0 faute. Couverture : Prime 96.7 %, Complies 96.8 % des lignes de l'année
(`python3 engine/office/test_hugueny.py --manques` liste le reste). Points douteux, gardés dans la donnée (`lecture`, `note`) : trace de
virgule après « m'insultent » (p. LX) ; « Sauve-moi » p. 95 mais « Sauvez-moi » p. 97 ; « péchés.. » (p. LII). Le plan
`docs/conception/plans/BREVIAIRE_HUGUENY_2026-12-29.md` porte les décisions et la suite.

## Hugueny, lot 1 : Ordinaire de Laudes, Tierce, Sexte, None et Vêpres (31 décembre 2026)

`data/office/breviaire-fr/hugueny/ordinaire-jour.json`, même méthode et même essai que le lot 0. Points douteux, gardés dans la donnée
(`lecture`) : « Seigneur.. à quand donc » (p. XL), « qui régles » (p. LXIX), « prémisse de ceux qui dorment » pour « prémices »
(p. LXXIV), « Puissance. honneur » (p. LXXXV), « o très simple Unité » (p. LXXXVI), « gardez sauf, le roi » (p. XCIV). Manquent, faute
d'être imprimées en entier : les conclusions « Per eúmdem », « Qui vivis » et « Qui tecum vivit ».

**Psautier des heures du jour** (31 décembre 2026), `hugueny/psautier-jour.json`. Points douteux, gardés dans la donnée (`lecture`) :
« Réveillez, Seigneur, notre puissance » pour « votre » (p. 245), « Régnant de tous les siècles » (p. 94). Sans français : les premiers
mots « Illúmina, Dómine », communs à deux antiennes traduites autrement.
Contre-lecture à part de quinze pages sur l'image (78 morceaux) : aucun mot faux, une virgule finale (p. 279, notée).

**Matines** (31 décembre 2026), `hugueny/matines.json`. Points douteux, gardés dans la donnée (`lecture`) : guillemet ouvert et jamais
fermé (p. XV), « Règnant » (p. 55), « Daignez » dans un *Te Deum* qui tutoie (p. XXVIII), deux versets du *Te Deum* sans ponctuation
finale. Sans français : le psaume 94 de l'invitatoire, la reprise « Veníte, adorémus », l'absolution et les bénédictions du samedi de la
Sainte Vierge. Toutes les pièces propres à Matines relues sur l'image ; contre-lecture à part de 31 pages (176 morceaux) : aucun écart.

**Commun des Apôtres, des Évangélistes et du Temps pascal** (31 décembre 2026), `hugueny/commun-apotres.json`. Contre-lecture à part de
13 pages sur l'image (95 textes) : aucun mot fautif, trois signes de ponctuation perdus ; la cause (un appel de note avalant le point, un
signe en fin de vers) a été corrigée dans l'outil et tout le morceau revu, ce qui a fait trouver un mot tronqué (« le Midi », p. [32]) et une
virgule. Formes surprenantes gardées telles qu'imprimées : « croyez-en la lumière » (p. [12]), « Trinité toute entière » (p. [17]).

**Commun d'un martyr et de plusieurs martyrs** (31 décembre 2026), `hugueny/commun-martyrs.json`. Contre-lecture à part de 15 pages sur
l'image (136 textes) : une faute, un mot coupé entre deux pages mal recollé (« maintenant », p. [79]) ; cause corrigée dans l'outil, seul
cas du morceau. Douteux, gardés dans la donnée (`lecture`) : « abreuvée » pour « abreuvé » (p. [67]), « cnemin » pour « chemin » (p. [90]),
peut-être « réssuscitons » (p. [79]). Deux répons sans étoile dans le livre (p. [97]) : la réclame en donne la place (`note`).

**Confesseurs pontifes, docteurs, confesseurs non pontifes, abbés** (31 décembre 2026), `hugueny/commun-confesseurs.json`. Contre-lecture
à part de 10 pages sur l'image (54 textes) : aucun écart de texte ; elle a fait voir un décalage d'une page après la page [140a], corrigé
(les morceaux précédents ne sont pas touchés). Gardé tel qu'imprimé : « convoîté » (p. [157]).

**Vierges, saintes femmes, octave de la Dédicace, Sainte Vierge, souverains pontifes** (1er janvier 2027), `hugueny/commun-vierges.json`.
Contre-lecture à part de 11 pages sur l'image (66 textes) : aucun écart. Gardés tels qu'imprimés : « Yahwéh » pour « Dóminum » dans
une leçon (p. [183]), « Ezéchiel », « Moyse », « Au milieu de la nuit… * L'époux qui vient » sans « Voici » (p. [170] ; « Voici » est
à la p. [187]). Non repris : la doxologie de l'hymne de Laudes de la Sainte Vierge, imprimée « au Père et au Fils » (p. [220]) ; la
strophe « Pour une vierge non martyre », où le livre répète celle de la martyre (p. [163]) ; l'oraison coupée de la p. [289]. Les
leçons du livre que l'année 2026-2027 ne dit pas (plusieurs mois du samedi, sermon de saint Jean Chrysostome) ne sont pas dans les données.

**Garde-fou de longueur** (1er janvier 2027) passé sur tous les fichiers d'Hugueny : une seule coupure due à la transcription, l'homélie
de la p. [22], complétée. Omissions du livre lui-même : signalées dans `note` (pp. [87], XXXII, CIV) ou dans `manquent` (pp. [22], [164],
[205]).

**Latin livré fautif** (relevé le 1er janvier 2027, non corrigé) : Commun d'un confesseur pontife, sermon de saint Maxime, tel que
Divinum Officium le donne pour saint Grégoire le Thaumaturge (17 novembre, `Latin/Sancti/11-17.txt`). Il porte « scutum timoris Dei
tamdiu, donec ad victoriam perveníret », sans verbe ; Hugueny imprime, page latine en regard de la p. [129], « scutum timoris Dei
támdiu infatigabíliter ténuit, donec ad victóriam perveníret », et traduit « Il a tenu infatigablement le bouclier de la crainte de
Dieu » (p. [129]). Les mots « infatigabíliter ténuit » manquent donc au latin livré.

**Seconde contre-lecture du Commun** (1er janvier 2027) : 32 pages tirées au sort (8 par morceau), 388 textes, aucun mot faux ni
manquant par rapport aux images. Elle a montré un autre défaut : un français juste, mais donné à un autre latin. Trois hymnes du temps
pascal portaient la doxologie ordinaire (pp. [73], [99], [189]) ; l'essai cherche maintenant ce défaut partout et en a trouvé cinq
autres : deux évangiles du samedi de la Sainte Vierge (p. [215]), l'oraison de sainte Thérèse (p. [172]) et la strophe des Stigmates
de saint François (p. [107]), passés dans `manquent` ; l'oraison de sainte Sabine, prise maintenant à la p. [190].

**Affiché** (1er janvier 2027), sur la réponse « Aaaaa » aux cinq choix, rapportée par la session principale. Droits de l'abbé Obert
toujours non établis, date de mort inconnue : la session principale dit l'avoir redit avant la réponse. Noms des saints : le
calendrier écrit « Remi », « Sabba », « Menne » et « Apollonie » ; l'affichage suit le Martyrologe (« Rémi », « Sabbas »,
« Mennas », « Apolline »). « Lucien Ier » (pape, 4 mars, *S. Lucii I*) n'est pas une faute du calendrier : Hugueny imprime
« S. Lucien I, Pape et Martyr » (Propre des saints, fasc. 3, p. 67, vu sur l'image) ; l'affichage dit « Lucien », le Martyrologe
« saint Lucius Ier ». Le double alléluia du *Benedicámus* pascal n'est pas dans la règle de la p. [3] : il reste en latin.

**Coquilles du livre corrigées à l'écran** (1er janvier 2027). Accord de l'utilisateur, rapporté par la session principale : « 22 coquilles :
tout corriger. » Vingt et une sont corrigées, et elles seules, soit 26 pièces ; la n° 21 ne l'est pas (relecture de la session principale). La forme imprimée reste dans `fr` et dans `lecture` ; la forme montrée est dans
`a_l_ecran`. Pages du corps du Bréviaire.

| N° | Imprimé | Montré | Page | Raison |
|---|---|---|---|---|
| 1 | notre puissance | votre puissance | 245 | latin *poténtiam tuam* |
| 2 | votre Martyre | votre Vierge | [172]-[173] | latin *Vírginis tuæ* ; cinq saintes vierges non martyres (Praxède, Marthe, Claire, Pudentienne, Pétronille). Sainte Sabine, p. [190], reste « Martyre », comme en latin |
| 3 | prémisse | prémices | LXXIV | latin *primítiæ* |
| 4 | revêtues | revêtus | LXXXIX | latin *amícti* |
| 5 | abreuvée | abreuvé | [67] | latin *illum* |
| 6 | Régnant de tous | Régnant dans tous | 94 | « dans » partout ailleurs |
| 7 | régles | règles | LXIX | orthographe |
| 8 | Règnant | Régnant | 55 | « Régnant » aux autres jours |
| 9 | rengaîne | rengaine | 21 | orthographe |
| 10 | convoîté | convoité | [157] | orthographe |
| 11 | célèbrerai | célébrerai | [188] | deux fois dans le capitule |
| 12 | croyez-en la | croyez en la | [12] | latin *crédite in lucem* |
| 13 | toute entière | tout entière | [17], [140], [230] | orthographe |
| 14 | o très simple | ô très simple | LXXXVI | orthographe |
| 15 | Fais nous | Fais-nous | 55 | trait d'union partout ailleurs |
| 16 | délivrez nous | délivrez-nous | XCIII | orthographe |
| 17 | Seigneur gardez sauf, le roi | Seigneur, gardez sauf le roi | XCIV | ponctuation |
| 18 | Gardez, saufs, mon Dieu | Gardez saufs, mon Dieu | XCV | ponctuation |
| 19 | Seigneur.. | Seigneur... | XL | deux points de suite |
| 20 | « Par nos péchés | Par nos péchés | XV | guillemet jamais refermé |
| 21 | roi de gloire | **inchangé** | XXVII | signe final absent, mais la phrase continue (« Toi qui es le Fils éternel du Père… ») : le signe tombé n'est pas certain |
| 22 | nous te bénissons | nous te bénissons ; | XXVIII | signe final absent ; latin du livre en regard : « benedícimus te ; » |

**Propre du temps, Carême** (1er janvier 2027), `hugueny/careme-temps.json`, 630 pièces. Contre-lecture à part de **toutes** les pages sur
l'image, en deux moitiés. Elle a trouvé deux fins de texte perdues (homélie de la p. 67 du fasc. V, oraison de la p. 82), un mot oublié
(« il refuse », p. 161), une dizaine de signes et une quinzaine de pages mal données : chaque point revu sur l'image et corrigé. Gardés
tels qu'imprimés : « hairas » et « hair » (pp. 37-38), « bienvaillance » (p. 41), « ariver » (p. 42),
« ténebres » (p. 50), « S l'on peut » (p. 65), « cobombe » (p. 72), « gué- / les Tyriens » (p. 78), « biens-aimés » (pp. 52, 92), « semble-il »
(p. 100), « pourpre de byssus » (p. 127), et au fasc. VI « Voici ce dit » (p. 8) et « ténètres » (p. 47). Un point ou une cédille mal
venus au tirage (« souvenir. et », « facon », p. 102 ; « vigne. dont », p. 134) sont lus comme virgule et « ç ». Le répons *Líbera me* est
pris p. 125 (« postérité ») et non p. 107, où le livre imprime « prospérité ». Syllabe répétée au bout d'une ligne
(« re- / recommandons », p. 49) : non reprise, dite dans la `lecture` de la pièce.

**Coquilles du Carême : corrigé, accord du 1er janvier 2027** (« 19 coquilles du Carême et de la Passion : tout corriger. », rapporté par la
session principale). Retenues seulement si le latin du livre ou l'usage les rend certaines ; les treize le sont. Forme juste dans
`a_l_ecran`, `fr` inchangé.

| N° | Imprimé | Montré | Fasc., page | Raison |
|---|---|---|---|---|
| 1 | tu hairas ton ennemi | haïras | V, 37 | usage |
| 2 | ne pas hair les ennemis | haïr | V, 38 | usage |
| 3 | votre bienvaillance | bienveillance | V, 41 | usage ; latin *benígno favóre* |
| 4 | d'ariver au repos | d'arriver | V, 42 | usage ; latin *perveníre* |
| 5 | les ténebres | ténèbres | V, 50 | usage |
| 6 | Mes biens-aimés ; Or, mes biens-aimés | bien-aimés | V, 52 et 92 | usage, deux pièces |
| 7 | S l'on peut parvenir | Si l'on | V, 65 | latin *Si* |
| 8 | en forme de cobombe | colombe | V, 72 | latin *in colúmba* |
| 9 | pour gué- / les Tyriens | pour guérir les Tyriens | V, 78 | latin *ut… curáret* ; fin du mot tombée à la ligne |
| 10 | de manière, semble-il, | semble-t-il | V, 100 | usage |
| 11 | vêtu de pourpre de byssus | pourpre et de byssus | V, 127 | latin *púrpura et bysso* ; bien imprimé p. 126 |
| 12 | Voici ce dit le Seigneur | Voici ce que dit le Seigneur | VI, 8 | le même répons est bien imprimé p. 39 |
| 13 | dans les ténètres | ténèbres | VI, 47 | latin *in ténebris* |

**Propre du temps, Passion** (1er janvier 2027), `hugueny/passion-temps.json`, 358 pièces. Contre-lecture à part de **toutes** les pages,
en deux moitiés : aucun mot à changer. Parce que c'était peu, chaque texte a été recomparé signe à signe à la lecture de machine : aucun mot
ne diffère, et les ponctuations divergentes ont été revues sur l'image (elles y sont comme transcrites). Un verset que le livre traduit
autrement le dimanche des Rameaux (p. 108) a été ajouté. Lu autrement qu'imprimé : p. 105, « ℟. » pour « ℣. » devant « Souvenez-vous »
(dit dans la `lecture`). Guillemets sans vis-à-vis pp. 102-105 : gardés. Non rendus par le livre, dits dans la `lecture` : *éripe me* (p. 65), *profíciunt et fáciunt
fructum* (p. 127).

**Coquilles de la Passion : corrigé, accord du 1er janvier 2027** (même réponse). Forme juste dans `a_l_ecran`, `fr` inchangé.

| N° | Imprimé | Montré | Fasc., page | Raison |
|---|---|---|---|---|
| 1 | à l'Église toute entière | tout entière | VI, 60 | usage ; déjà corrigé ailleurs (n° 13 des vingt-deux) |
| 2 | Notre Seigneur Jésus Christ | Jésus-Christ | VI, 78 | trait d'union ailleurs dans les propres ; l'Ordinaire (pp. CVIII, CX, 33) et le Psautier (p. 50) l'impriment aussi sans lui : corrigés ensuite (n° 17 des saints) |
| 3 | toux ceux qui croient | tous ceux | VI, 98 | usage |
| 4 | qui espérent en lui | espèrent | VI, 98 | usage |
| 5 | celui auquel frappe ceux qui entrent | frappent | VI, 112 | sujet « ceux qui entrent » ; latin *pulsátur ab ingrediéntibus* |
| 6 | ce bois […] avaient été aussi la chaire | avait été | VI, 176 | sujet « ce bois » ; latin *lignum illud… cáthedra fúerit* |

**Propre des saints, février et mars** (1er janvier 2027), `hugueny/saints-fevrier-mars.json`, 633 pièces. Première lecture sur l'image, comparée
mot à mot à deux lectures de machine ; écarts tranchés sur l'image (une virgule, p. 9). Contre-lecture à part de **toutes** les pages : un écart,
corrigé, le verset *Accípiens Símeon* de la Purification, que le livre traduit de deux façons (pp. 95 et 100). Puis chaque français revu face au
début et à la fin de son latin. Non rendus par le livre, dits dans la `lecture` : l'année et l'âge de la mort de S. Gabriel (p. 62), *a Galilǽa*
(p. 111).

**Coquilles des saints de février et mars : corrigé, accord du 1er janvier 2027** (« 17 coquilles des saints de février et mars : tout
corriger. », rapporté par la session principale). Forme juste dans `a_l_ecran`, `fr` inchangé.

| N° | Imprimé | Montré | Fasc., page | Raison |
|---|---|---|---|---|
| 1 | aux enfants d'Israel ; joie d'Israel | d'Israël | II, 97 ; III, 13 | tréma partout ailleurs |
| 2 | de remèdit humain | remède | II, 115 | bien imprimé p. 114 |
| 3 | Jésus-Christ que d'une seule parole | qui, d'une seule parole, | II, 115 | latin *qui* ; bien imprimé p. 114 |
| 4 | la Vierge immaculée (sans point) | immaculée. | III, 17 | point à la reprise |
| 5 | Qu'elle est celle-ci | Quelle | III, 27 | latin *Quæ est ista* ; bien imprimé p. 19 ; deux pièces |
| 6 | Fréderic II | Frédéric | III, 32 | usage |
| 7 | Bonajuneta Manetto | Bonajuncta | III, 32 | bien imprimé p. 34 |
| 8 | mont Senar | Sénar | III, 33 | bien imprimé pp. 31 et 37 |
| 9 | pendant quelques temps | quelque temps | III, 53 | usage |
| 10 | la prison destinée aux aux fous | aux fous | III, 79 | mot répété d'une ligne à l'autre |
| 11 | jusqu'à ce qu'il eut arraché | eût | III, 79 | usage |
| 12 | Gregoire le Grand | Grégoire | III, 90 | petites capitales sans accent |
| 13 | tant que vécut Constantin | Constance | III, 98 | latin *Constantius* ; « l'empereur Constance » à la leçon suivante. Erreur du livre plutôt que coquille |
| 14 | Léon XIII1 | Léon XIII | III, 99 | signe parasite |
| 15 | saint Athanase, Evêque | Évêque | III, 99 | usage |
| 16 | de toute le terre d'Égypte | la terre | III, 107 | latin *terræ* |
| 17 | Notre Seigneur Jésus Christ | Jésus-Christ | Ordinaire, CVIII, CX et 33 ; Psautier, 50 | trait d'union ailleurs ; même cas que la n° 2 de la Passion |

**Triduum et octave de Pâques** (1er janvier 2027), `hugueny/paques-temps.json`, 497 pièces (fascicule VII, pp. 4-175). Première lecture sur
l'image, comparée mot à mot à deux lectures de machine ; écarts tranchés sur l'image. Contre-lecture à part de **toutes** les
pages où un texte est pris : aucun écart. Puis chaque
français revu en entier, ou au début et à la fin pour les longues leçons, face à son latin. Le livre glisse « ne discernant pas le corps du
Seigneur » un verset trop tôt (p. 40, I Cor. 11, 27) et le redit à sa place : gardé, dit dans la `lecture`. De même, revus sur
l'image après relecture face au latin et gardés tels quels : p. 19, « nos iniquités » pour *dolóres nostros* ; p. 89, *et éfficax* non rendu ; p. 157,
« d'après Jean, ils auraient reçu l'ordre de rester dans la ville », où le livre saute *Spíritum Sanctum accéperint* et donne à Jean ce que
le latin dit de Luc.

**Coquilles du Triduum et de Pâques : corrigé, accord du 1er janvier 2027** (« 14 coquilles de Pâques : tout corriger. », rapporté par la
session principale). Forme juste dans `a_l_ecran`, `fr` inchangé.

| N° | Imprimé | Montré | Fasc., page | Raison |
|---|---|---|---|---|
| 1 | il a alourdi ma chaine | chaîne | VII, 68 | usage |
| 2 | s'ils ne les avait pas fortifiés | s'il ne les avait | VII, 77 | sujet « le Seigneur » |
| 3 | Hatons-nous d'entrer | Hâtons-nous | VII, 89 | petites capitales sans accent |
| 4 | par ce qu'ils a souffert | qu'il a souffert | VII, 92 | latin *passus est* |
| 5 | à la mort de la Croix (sans point) | Croix. | VII, 94 | point à la reprise |
| 6 | ces desseins mèmes | mêmes | VII, 109 | usage |
| 7 | toi qui […] en es arrivé à cette défaite | arrivée | VII, 112 | s'adresse à « ô malheureuse astuce » ; « tu t'es endormie » juste avant |
| 8 | et du jugement. il a été enlevé | jugement, il | VII, 112 | point pour une virgule |
| 9 | Moise, en effet | Moïse | VII, 119 | petites capitales sans tréma |
| 10 | lorsqu'il s'agit d'un testament ; il est nécessaire | testament, il | VII, 119 | ponctuation |
| 11 | Un Ange du Seigneur, descendit du ciel | du Seigneur descendit | VII, 133 | ponctuation ; deux pièces |
| 12 | vos concitoyens ? (guillemet ouvert à « Qu'ils s'effraient », jamais fermé) | vos concitoyens ? » | VII, 136 | fin des paroles de l'Ange |
| 13 | jusqu'à ce qu'ils aient revêtus de la force d'en haut | soient revêtus | VII, 157 | latin *induántur* |
| 14 | les fêtes pascales nous méritions | pascales, nous | VII, 175 | ponctuation |

**Septuagésime** (1er janvier 2027), `hugueny/septuagesime-temps.json`, 437 pièces (fascicules IV, pp. 116-192, et V, pp. 4-27). Même
méthode ; contre-lecture à part de **toutes** les pages où un texte est pris : aucun écart. Le livre ne rend pas *Et factum est ita* (p. 119), *meritóque exívit, quemádmodum locútus est illi Dóminus* (V, 9-10) ni
*qui creávit cælum et terram* (V, 27) ; p. 176, il nomme Cham avant Sem ; p. 174, il imprime et traduit *Dixit Dóminus ad Noë* : gardé, dit dans la
`lecture`.

**Coquilles de la Septuagésime : n° 1 à 14 corrigées à l'écran** (accord du 1er janvier 2027, chaque endroit revu sur l'image) ; `fr` garde la forme imprimée,
`a_l_ecran` donne la forme montrée. **Le n° 15 est laissé tel quel.**

| N° | Imprimé | Montré | Fasc., page | Raison |
|---|---|---|---|---|
| 1 | il entretient la vicacité de leurs sens | vivacité | IV, 125 | latin *vegetáre sensus* |
| 2 | comme un maître a ses serviteurs | à ses serviteurs | IV, 126 | accent |
| 3 | maudit sur la terre. qui a ouvert sa bouche | la terre, qui | IV, 148 | point pour une virgule |
| 4 | Cain sera vengé sept fois | Caïn | IV, 151 | tréma partout ailleurs |
| 5 | trois cent coudées | trois cents | IV, 160 | accord |
| 6 | vous désirez êtres riches | être riches | IV, 172 | verbe |
| 7 | le six-septième jour du mois | dix-septième | IV, 175 | latin *séptimo décimo* |
| 8 | il couvrirent la nudité | ils couvrirent | IV, 184 | sujet « Sem et Japhet » |
| 9 | ce qu'on dit les sages | ce qu'ont dit | V, 10 | latin *sapiéntum dicta* |
| 10 | le chemin par oû il était descendu | où | V, 21 | accent |
| 11 | comme la poussière de la terre. (guillemet ouvert à « Lève les yeux », jamais fermé) | de la terre. » | V, 23 | fin des paroles du Seigneur dans la leçon |
| 12 | les ennemis en tes mains .» | en tes mains. » | V, 27 | point détaché |
| 13 | engendra Heber (deux fois) | Héber | IV, 189 | « Héber » quelques lignes plus bas |
| 14 | Arioch roi d'Ellasor | Ellasar | V, 25 | nom de la ville (Genèse 14, 1) ; la Vulgate dit *regem Ponti* |
| 15 | au faîte du véritable bonheur | (inchangé ; « honneur » proposé) | IV, 167 | latin *veri honóris* ; peut aussi être une traduction libre |

**Latin corrigé d'après le livre** (même accord). Le bréviaire imprimé diffère à trois endroits de Divinum Officium ; son français suit son
latin. Table versionnée `engine/office/corrections_latin.json`, appliquée par `breviaire.py` dans ce passage seul ; année régénérée : ces trois
mots changent, rien d'autre. `vendor/do` n'est pas touché.

| Jour, leçon | Avant (Divinum Officium) | Après (livre) | Fasc., page |
|---|---|---|---|
| Septuagésime, leçon VI | *Mélius enim judicáre* | *judicávit* | IV, 125 |
| Sexagésime, leçon VIII | *cum illæ pugnant* | *pungant* | IV, 166 |
| Quinquagésime, leçon VI | *quadam commemoratióne égredi* | *commoratióne* | V, 10 |

**Saints du 14 au 31 janvier** (1er janvier 2027), `hugueny/saints-janvier.json`, 235 pièces (Propre des saints, fascicule II, pp. 4-82). Même
méthode ; contre-lecture à part de **toutes** les pages où un texte est pris : aucune faute. « alléluia » imprimé à la fin de la 1re antienne
de Laudes de la Conversion de S. Paul (p. 62), absent de notre latin : omis, dit dans la `lecture`.

**Coquilles des saints de janvier : n° 1 à 11 et 13 à 15 corrigées à l'écran** (accord du 2 janvier 2027 : « Coquilles du bréviaire et de Guéranger : tout
corriger. ») ; `fr` garde la forme imprimée, `a_l_ecran` donne la forme montrée. **Le n° 12 est laissé tel quel** : il n'a pas été soumis.

| N° | Imprimé | Montré | Page | Raison |
|---|---|---|---|---|
| 1 | Martin qui, plus tard fut préposé au siège | Martin qui, plus tard, fut | 5 | ponctuation |
| 2 | C'est d'après ses exhortations que, Lucine, matrone Romaine | que Lucine, matrone | 12 | ponctuation |
| 3 | Nous ne pensons pas que ce fut celui | que ce fût | 24 | subjonctif |
| 4 | jusqu'à ce qu'il rendit son âme | rendît | 30 | subjonctif |
| 5 | dont les chants raisonnent pour moi | résonnent | 34 | latin *modulátis vócibus cantant* |
| 6 | C'est à lui seul, que je garde ma foi | à lui seul que | 35 | sans virgule p. 39 |
| 7 | J'ai reçu de sa bouche, le miel et le lait | bouche le miel | 35 | sans virgule p. 36 |
| 8 | un nom prophétique de Martyre. qui présageait | Martyre, qui | 35 | point pour une virgule |
| 9 | Ecoutez, Seigneur, nos supplications | Écoutez | 43 | lettrine sans accent |
| 10 | il les conduisit enchaînés à Jérusalem | conduisît | 55 | « conduisît » p. 53 |
| 11 | Seigneur que voulez-vous que je fasse ? | Seigneur, que | 55 | ponctuation ; latin *Dómine, quid* |
| 12 | était prédit ce qui arrive en Paul | (inchangé ; « arriva » possible) | 57 | latin *cóntigit* ; peut être un présent voulu |
| 13 | aux prêtres pour être punis. (guillemet ouvert à « Saul, dit l'Écriture », jamais fermé) | punis. » | 58 | fin de la citation dans la leçon |
| 14 | sous le règne de Marc Antoine | Marc Antonin | 65 | latin *Marco Antoníno* |
| 15 | le dix des Calendes de Février | le six | 69 | latin *sexto Kaléndas* ; 27 janvier |

Douteux : p. 45, « frappé de la hache » : un trait partiel au-dessus du *a* (accent ou tache) ; transcrit « hache », comme p. 46 ; p. 57, « le trône des douze » pour *thronum duodécimum*
(le douzième) : peut être une traduction libre.

**Latin vérifié** (2 janvier 2027, branche `claude/latin-janvier`). Sept différences entre le latin du livre et le latin livré (Divinum Officium),
contrôlées sur l'image d'un second bréviaire : *Breviarium Romanum*, editio juxta typicam amplificata, *Pars hiemalis*, Rome-Tournai-Paris, Desclée
(approbation de Tournai, 6 juin 1942 ; archive.org, `breviarium-romanum-1942-pars-hiemalis`).

| Jour | Hugueny | Livré jusqu'ici | Bréviaire de 1942 | Suite |
|---|---|---|---|---|
| 18 janvier, leçon V | *turbulentíssimæ profunditátis* | *turbullentíssimæ* | p. 768, comme Hugueny | corrigé |
| 18 janvier, leçon VII | *dícerent ; et adjécit* | *ut adjécit* | p. 769, comme Hugueny | corrigé |
| 18 janvier, leçon VII | *quid de se ipsi séntiant quærit* | *ipse* | p. 769, comme Hugueny | corrigé |
| 18 janvier, leçon VIII | *sit in cælo ; ut quæ in terris aut ligáta sint aut solúta, statúti ejúsdem conditiónem obtíneant et in cælo.* | la leçon finit à *sit in cælo !* | p. 769-770, comme Hugueny | fin ajoutée, avec son français (Hugueny, p. 25) |
| 28 janvier, leçon VI | *Cujus festivitátem Alexánder séptimus die trigésima prima Januárii celebrári præcépit.* | *Ejus autem festum Alexánder séptimus ad univérsam exténdit Ecclésiam.* | p. 821, comme le livré | laissé : Hugueny garde la phrase d'avant le transfert de la fête |
| 29 janvier, leçon VI | *cœpítque statim miráculis claréscere* | *statis* | p. 824, comme Hugueny | corrigé |
| 30 janvier, hymne | *sánguinis hóstium* | *hósticum* | p. 829, comme le livré (*hósticum robur*) | laissé |

Les cinq corrections passent par `engine/office/corrections_latin.json` ; accord de l'utilisateur le 2 janvier 2027 (champ `accord`).
Les leçons IV à VI de `data/recueils/breviaire.json` suivent la même table.

**Épiphanie et temps après l'Épiphanie** (2 janvier 2027), `hugueny/epiphanie-temps.json`, 637 pièces (fascicules III, pp. 4-191, et IV, pp. 6-22 et
116). Même méthode ; contre-lecture à part de **toutes** les pages de la liste : aucune faute. Quatre pièces ajoutées après elle (pp. 101, 157 et 177 ; IV, 116),
avec deux antiennes abrégées : lues une seule fois, sur l'image. Quand un texte revient avec un autre français (pp. 14, 41, 59, 66, 70 ; IV, 22), le premier est donné, l'autre est dit dans la `lecture`.

**Coquilles de l'Épiphanie : n° 1 à 12 corrigées à l'écran** (même accord du 2 janvier 2027) ; `fr` garde la forme imprimée, `a_l_ecran` donne la forme
montrée.

| N° | Imprimé | Montré | Fasc., page | Raison |
|---|---|---|---|---|
| 1 | apportetont | apporteront | III, 6 | lettre |
| 2 | les Mages vénus l'adorer | venus | III, 23 | accent |
| 3 | ofrent | offrent | III, 38 | lettre ; coupé « of-/rent » |
| 4 | apportant l'or, de l'encens | l'or, l'encens | III, 41 | latin *aurum et thus* ; « l'or et l'encens » p. 24 |
| 5 | que Dieu lui à départie | lui a départie | III, 83 | accent |
| 6 | Soyez aimant sans dissimulation | aimants | III, 85 | « vous » pluriel dans tout le passage |
| 7 | de ne pas retourner près d'Hérode ils sont retournés | d'Hérode, ils | III, 129 | ponctuation |
| 8 | Le Baptiste ne veut par le recevoir | ne veut pas | III, 132 | lettre |
| 9 | J'ai besoin, dit-il d'être par toi baptisé | dit-il, d'être | III, 132 | ponctuation |
| 10 | une femme paienne | païenne | III, 154 | tréma quelques lignes plus bas |
| 11 | un mari paien | païen | III, 154 | tréma quelques lignes plus bas |
| 12 | l'avait intitué | institué | III, 170 | latin *diábolus eas fecísset* ; « a institué » plus haut |

Douteux, **non proposés** : « nous » suivi d'un singulier, pour un seul homme qui parle (« consolé », « encouragé », III, 164 ; « accablé » et « nous-même », III, 165 ; « délivré »,
III, 166 ; « attaché », III, 167 ; « nous-même », IV, 7) : paraît voulu, mais « en nous-mêmes » est au pluriel III, 165 ; « détruira l'un comme les autres » (III, 150) ;
« Béni soit Dieu et Père » (III, 164) ; « Apollon » pour *Apóllo* (III, 139) ; « salut » (IV, 6), sans mot latin.

**Latin à vérifier** (rien de changé) : Sainte Famille, répons bref de None (III, 68-69). Le livre a *Pauper sum ego, et in labóribus * A juventúte mea* ; le
latin livré a l'étoile après *ego,*. La reprise change de même (*A juventúte mea* au livre, *Et in labóribus a juventúte mea* chez nous). Le français suit la place imprimée de l'étoile ;
la reprise suit le latin livré, avec les mots du répons entier.

**1er-5 janvier** (2 janvier 2027), `hugueny/circoncision-temps.json`, 344 pièces (fascicule II du temps, pp. 43-239). Double lecture et contre-lecture de
toutes les pages, sans écart de texte ; doutes tranchés sur l'image.

**Coquilles des 1er-5 janvier : n° 1 à 13 corrigées à l'écran**
(accord de l'utilisateur du 2 janvier 2027, rapporté par la session principale : « Coquilles du bréviaire : tout corriger. ») ; `fr` garde la forme imprimée, `a_l_ecran` donne la forme montrée.

1. P. 206, hymne de Laudes du Saint Nom : « Seigneur, baignez-vous de votre lumière » (*nos illústra lúmine*) → « baignez-nous ».
2. P. 213, antienne de l'octave de saint Jean : « Celui-ci. est Jean » → « Celui-ci est Jean ».
3. P. 207, capitule de Sexte : « Dieu le Pére » → « Dieu le Père ».
4. P. 233, évangile de la vigile : « En ce temps là » → « En ce temps-là ».
5. P. 169, leçon de saint Léon : « Celui-la seul » → « Celui-là seul ».
6. P. 169, même leçon : « et que, nos yeux illuminés par la foi, rejettent » → « et que nos yeux, illuminés par la foi, rejettent ».
7. P. 169, verset : « les fils de l'homme » → avec le point final.
8. P. 161, répons : « la courroie de sa chaussure, » → point final.
9. Pp. 202-203, leçon VIII, de saint Bernard : « ne nous atteste-t-il pas (…) avant même la conception. » → point d'interrogation ; et, à la fin, « dans l'Évangile, » → point.
10. P. 181, antienne : « Jacob ; La Vierge » → « la Vierge ».
11. P. 207, verset de Tierce : « alléluia, alléluia. » → un seul « alléluia », comme le latin en regard.
12. P. 189 et 207, versets : « à jamais alléluia », « avec moi alléluia » → virgule avant « alléluia ».
13. Pp. 194-195, discours de saint Pierre : guillemet ouvert, jamais refermé → le refermer à la fin.


**Temps pascal, 1. De Quasimodo au samedi de la IIIe semaine après Pâques** (2 janvier 2027), `hugueny/quasimodo-temps.json`, 565 pièces (fascicule VIII du
temps, pp. 5-193). Double lecture et contre-lecture de toutes les pages, sans écart de texte ; doutes tranchés sur l'image.

**Coquilles du fascicule VIII : n° 1 à 19 corrigées à l'écran** (même accord du 2 janvier 2027).

| n° | imprimé | proposé | page | raison |
| --- | --- | --- | --- | --- |
| 1 | en laquelle nous prégrinons | pérégrinons | 12-13 | lettre |
| 2 | aux pieds des Apôtres Mais Pierre | Apôtres. Mais | 35 | point absent |
| 3 | Saint Esprit | Saint-Esprit | 51 | trait d'union ailleurs |
| 4 | non d'une fois chancelante | foi | 53-54 | lettre |
| 5 | morts au péché ; nous vivions pour la justice | péché, nous | 59 | latin *ut peccátis mórtui, justítiæ vivámus* |
| 6 | je fait paître mes brebis | je fais | 60 | lettre |
| 7 | à tout égards | à tous égards | 64-65 | lettre |
| 8 | votre Dieu règnera | régnera | 89 | accent ; « régnera » p. 104 |
| 9 | tu es calomniée par ceux | calomnié | 102 | l'ange de Smyrne ; « tu es riche » |
| 10 | Dieu tout puissant | tout-puissant | 113 | trait d'union |
| 11 | des cheveaux blancs | chevaux | 119 | lettre |
| 12 | le premier et le dernier. le commencement et la fin, Heureux | le dernier, le commencement et la fin. Heureux | 122 | point et virgule intervertis |
| 13 | quelque condition élevé | élevée | 133 | accord |
| 14 | la sainte Église toute entière | tout entière | 134 | **déjà corrigé à l'écran** : même coquille qu'aux n° 13 des vingt-deux et n° 1 de la Passion, accord du 1er janvier |
| 15 | Trés-Haute | Très-Haute | 142 | accent |
| 16 | ayant la connaissance du mystère | avant | 158 | latin *ante notítiam* |
| 17 | Jacob (…), fils de Nathan | Mathat | 178 | latin *fílium Mathat*, au livre aussi |
| 18 | à la renvoyer, Pierre fut effrayé | renvoyer. Pierre | 181 | point en latin |
| 19 | Voila donc pourquoi | Voilà | 182 | accent, sur des capitales |

Douteux, **non proposés** : « nous serions bien aise » (81) ; « contre le Temple » pour *advérsus plebem* (80) ; *aut argénto* (66) et *quátuor animália* (110) non
rendus ; « sans l'ouvrir, du sein de la Vierge. » (14), point pour un « ? » latin ; « là le Dieu de majesté (…) tandis qu'ici c'est Joseph » (193), à l'inverse
de *hic* et *illic*.

**Latin vérifié** : 14 avril, leçon IV, saint Bernardin. Le livre a *ad áliquam grátiam **singulárem, seu ad áliquem** sublímem statum* (p. 133) ;
Divinum Officium n'a pas les mots en gras, et la phrase ne tient pas sans eux.
Seconde attestation : *Breviarium Romanum*, Pars verna, Ratisbonne, Pustet, approbation de janvier 1927, p. 835, mêmes mots qu'au livre, vus sur l'image
(archive.org, `breviarium_romanum_pars_verna_1927`, vue n444). Corrigé le 2 janvier 2027 par `engine/office/corrections_latin.json` : faute de la transcription, non du livre.

**Saints d'avril** (2 janvier 2027), `hugueny/saints-avril.json`, 149 pièces (fascicule IV des saints, pp. 26-114). Double lecture et contre-lecture de toutes les pages ; la
contre-lecture a retrouvé un verset sauté (Isaïe, XI, 3-4, à cheval sur les pp. 27-28) et un guillemet fermant, ajoutés d'après l'image.

**Coquilles des saints d'avril : n° 1 à 9 corrigées à l'écran** (même accord du 2 janvier 2027).

| n° | imprimé | proposé | page | raison |
| --- | --- | --- | --- | --- |
| 1 | Isaie | Isaïe | 27 | tréma, présent dans le titre |
| 2 | il règnera éternellement | régnera | 27, 33, 35 | accent ; même cas que VIII, 89 |
| 3 | il possèdera son royaume | possédera | 29 | accent |
| 4 | les prémisses des Martyrs | prémices | 88 | **déjà corrigé à l'écran** : même coquille que p. LXXIV, accord du 1er janvier |
| 5 | quatre-vingt dix-sept ; soixante dix-septième | quatre-vingt-dix-sept ; soixante-dix-septième | 98 | traits d'union |
| 6 | la joie en Notre-Seigneur | la foi | 100-101 | latin *fidem* |
| 7 | la Passion de son fils | Fils | 104 | majuscule, comme ailleurs |
| 8 | d'un feu insupportable. » et, poussé | insupportable », et, poussé | 106 | la phrase continue |
| 9 | On l'a vu quelques fois jeûner | On l'a vue quelquefois | 110 | accord et orthographe |

Douteux, **non proposés** : « l'héritage paternel » (103) et « par son père » (107), où le latin dit *pátrui*, *a pátruo* (l'oncle) : traduction, non coquille.

**Du IVe dimanche après Pâques à la veille de l'Ascension** (2 janvier 2027), `hugueny/rogations-temps.json`, 203 pièces (fascicule IX du temps, pp. 4-66). Double
lecture et contre-lecture de toutes les pages : aucun écart. Les versets de saint Pierre et de saint Jacques déjà transcrits ailleurs gardent le français de leur
première place.

**Coquilles du fascicule IX, pp. 4-66 : n° 1 à 4 corrigées à l'écran** (même accord du 2 janvier 2027).

| n° | imprimé | proposé | page | raison |
| --- | --- | --- | --- | --- |
| 1 | D'ou viennent les guerres | D'où | 29 | accent, sur des petites capitales |
| 2 | les gloires postérieures du Chirst | Christ | 38 | lettres |
| 3 | Jusqu'a présent | Jusqu'à | 47 | accent, sur des petites capitales |
| 4 | qu'il glorifie Dieu en ce monde | en ce nom | 59 | latin *in isto nómine* |

**De l'Ascension à la vigile de la Pentecôte** (2 janvier 2027), `hugueny/ascension-temps.json`, 311 pièces (fascicule IX du temps, pp. 64-203). Double lecture et
contre-lecture de toutes les pages : aucun écart de mot. Un répons pris p. 107 avec deux *alléluia* a été remplacé par celui de la p. 85, qui en a trois comme le latin.

**Coquilles du fascicule IX, pp. 64-203 : corrigées à l'écran** (accord de l'utilisateur du 2 janvier 2027 : « Treize coquilles du bréviaire : tout corriger. »). `fr` garde la forme imprimée.

| n° | imprimé | proposé | page | raison |
| --- | --- | --- | --- | --- |
| 1 | le monde créé (…) fléchissent le genou | fléchisse | 67 | accord |
| 2 | toute vérité, alléluia, | alléluia. | 133 | fin du répons, point p. 202 |
| 3 | Par la se font connaître | Par là | 142 | accent |
| 4 | nous obtiendront plus tard | obtiendrons | 174 | accord |
| 5 | mes bien aimés | bien-aimés | 184 | trait d'union, comme ailleurs |
| 6 | cent-vingt personnes | cent vingt | 188 | trait d'union |

**Mêmes formes que celles déjà accordées, à d'autres endroits : corrigées à l'écran** (même accord) : « par le Saint Esprit envoyé du Ciel » (IX, 38) ;
« le Père et le Saint Esprit » (III, 5) ; « Dieu tout puissant » (Carême, 116). « Saint Esprit » dans les hymnes en vers (XIV et 3) n'est pas proposé.
Trouvée depuis : « ses ordres par le Saint Esprit, aux Apôtres » (IX, 73), **corrigée à l'écran** en « Saint-Esprit » (accord « Dix-sept coquilles du bréviaire : tout corriger. »).

Douteux, **non proposés** : « il vous enverra » (84) pour *dabit* ; « du Père » (122), que le latin n'a pas à cet endroit. P. 97, « ℟. Vous qui montez » est un
verset : le signe suit le latin.

**Latin corrigé** : deux fautes de Divinum Officium, et non du livre, par `engine/office/corrections_latin.json`. Jour octave de l'Ascension, leçon V : *interúntur*
pour *inferúntur* (Hugueny, p. 175 ; Pustet, 1927, p. 602). Le lendemain, leçon V : *In illo ítaque (…) impósuit* donné deux fois de suite (Hugueny, p. 185 ; Pustet,
1927, p. 606). Les deux livres sont vus sur l'image.

**Pentecôte et son octave** (2 janvier 2027), `hugueny/pentecote-temps.json`, 190 pièces (fascicule X du temps, pp. 4-62). Double lecture et contre-lecture de toutes
les pages : aucun écart.

**Coquilles du fascicule X, pp. 4-62 : corrigées à l'écran** (même accord). `fr` garde la forme imprimée.

| n° | imprimé | proposé | page | raison |
| --- | --- | --- | --- | --- |
| 1 | quelqu'ami | quelque ami | 24 | élision fautive |
| 2 | le jour où l'esprit Paraclet | l'Esprit | 26 | majuscule, comme ailleurs |
| 3 | nous les avons entendu célébrer | entendus | 29 | accord |
| 4 | puisque le Christ lui-même attire. | attire ? | 42 | latin *trahat?* |

Douteux, **non proposés** : « une multitude s'assembla, qui disaient » (23), accord selon le sens ; « mon Père vous enverra » (32) pour *Pater*.

**Latin corrigé** : mercredi des Quatre-Temps de la Pentecôte, antienne du *Magnificat*. Divinum Officium y répète *dicit Dóminus*, qui n'est qu'à celle du *Benedictus*.
Hugueny (fascicule X, p. 45) et Pustet (1927, p. 631) ne l'ont pas, vus sur l'image. Corrigé par `engine/office/corrections_latin.json`.

**Saints de mai** (2 janvier 2027), `hugueny/saints-mai.json`, 286 pièces (Propre des saints, fascicule V, pp. 8-123 ; deux du Commun). Double lecture et
contre-lecture de toutes les pages : aucun écart.

**Coquilles du fascicule V des saints : corrigées à l'écran** (accord de l'utilisateur du 2 janvier 2027, rapporté par la session principale : « Dix-sept coquilles du bréviaire : tout corriger. »). `fr` garde la forme imprimée, `a_l_ecran` donne la forme montrée.

| n° | imprimé | proposé | page | raison |
| --- | --- | --- | --- | --- |
| 1 | pour leur donner à manger ? | à manger ? » | 8 | guillemet non fermé |
| 2 | sans qu'il parut aucune trace | parût | 50 | subjonctif |
| 3 | je suis venu à cause de tes paroles. | paroles. » | 56 | guillemet non fermé |
| 4 | Le Fils de l'Homme. est venu | l'Homme est venu | 67 | point de trop |
| 5 | souvenez-nous de nous | souvenez-vous | 71 | latin *esto memor nostri* |
| 6 | refusé de sacrificier | sacrifier | 79 | faute de lettre |
| 7 | auprès du fils du Seigneur | du seigneur | 81 | latin *réguli* ; « le fils d'un seigneur » plus haut |
| 8 | Grégoire X le porta | Grégoire XV | 121 | latin *décimus quintus* |

Douteux, **non proposés** : « et c'est témoignage de Jésus-Christ » (51 et 68), fautif, mais sans correction sûre ; « sans trève » (116) ; le répons IV de saint Michel (60)
n'a pas d'*alléluia*, et le verset du VIe (62) en a un que le latin n'a pas.

**Trinité et Fête-Dieu** (2 janvier 2027), `hugueny/trinite-temps.json`, 495 pièces (fascicule X du temps, pp. 60-216). Double lecture et contre-lecture de toutes les
pages : une fin de leçon oubliée (Trinité, leçon III, p. 66-67), ajoutée ; aucun autre écart.

**Coquilles du fascicule X, pp. 60-216, et du Psautier, p. 74 : corrigées à l'écran** (accord de l'utilisateur du 2 janvier 2027, rapporté par la session principale : « Dix-sept coquilles du bréviaire : tout corriger. »). `fr` garde la forme imprimée, `a_l_ecran` donne la forme montrée.

| n° | imprimé | proposé | page | raison |
| --- | --- | --- | --- | --- |
| 1 | éclaira le cœurs des disciples | les cœurs | 143-144 | latin *corda* |
| 2 | Voila | Voilà | 170 | accent ; capitales après la lettrine |
| 3 | Il nous ont amené | Ils nous ont amené | 176 | pluriel |
| 4 | Aussi, mes bien aimés, veillons | mes bien-aimés | 155 | même forme que celle déjà accordée (IX, 184) |
| 5 | quelqu'autre vice | quelque autre vice | 155 | même élision que « quelqu'ami » (X, 24) |
| 6 | pourra-t-il demeurer ? | demeurer ? » | 197 | guillemet non fermé |
| 7 | au milieu du pays. | du pays. » | 67 | guillemet non fermé |
| 8 | Pénètre nos sentiments | sentiments. | Psautier, 74 | point final manquant |

Douteux, **non proposés** : « que tu sais être homme » (157) pour *quo constas ut homo sis* ; « fiat, fiat » non traduit (66) ; « et exaltons-le » absent du répons bref (84).

**Latin corrigé** : dix fautes de Divinum Officium, et non du livre, par `engine/office/corrections_latin.json`. Hugueny (fascicule X) et le *Breviarium Romanum*, Pars
æstiva (Tournai, Desclée, 1942) s'accordent, vus tous deux sur l'image.

| jour et leçon | Divinum Officium | les deux livres | Hugueny | Desclée |
| --- | --- | --- | --- | --- |
| Trinité, hymne de Matines | Exsúrgat et mens… repéndet | Exsúrgat ut mens… repéndat | 63 | 276 |
| Trinité, leçon I | Dóminus exercítuum | Dóminus Deus exercítuum | 64 | 278 |
| Fête-Dieu, leçon IX | ita dictus est | ita dictum est | 132 | 308 |
| samedi, leçon I | Factus est ergo in quadam die | Factum est ergo in die quadam | 149 | 314 |
| samedi, leçon I | nec póterant vidére | nec póterat vidére | 149 | 314 |
| samedi, leçon I | et dixit: Non vocávi | et dixit: Ecce ego; vocásti enim me. Qui dixit: Non vocávi | 149 | 314 |
| samedi, leçon VI | talíque cogitátio | talísque cogitátio | 155 | 316 |
| mardi, leçon II | quæ exsolvétis | quæ exsolvístis | 187 | 331 |
| mardi, leçon VI | sacerdótem posset rite | sacerdótem benedíctio circa Abraham posset rite | 192 | 333 |
| mercredi, leçon V | Cælum non erat, terra non erat | Cælum non erat, mare non erat, terra non erat | 202 | 337 |

La même phrase d'Isaïe sans *Deus* se lit aussi chez Divinum Officium le 4 décembre : laissée, faute d'avoir vu les livres à ce jour.

**Sacré-Cœur et son octave** (2 janvier 2027), `hugueny/sacre-coeur-temps.json`, 286 pièces (fascicule XI du temps, pp. 4-146). Double lecture et contre-lecture de
toutes les pages : aucun écart.

**Coquilles du fascicule XI, pp. 4-146 : corrigées à l'écran** (règle du 2 janvier 2027 : fautes évidentes du livre corrigées sans être soumises). `fr` garde la forme imprimée, `a_l_ecran` donne la forme montrée.

| n° | imprimé | proposé | page | raison |
| --- | --- | --- | --- | --- |
| 1 | Christ, Rédemteur de tous | Rédempteur | 13 | lettre tombée à la coupure « Rédem-/teur » |
| 2 | des témoinages insignes | témoignages | 31 | lettre tombée à la coupure « témoi-/nages » |
| 3 | Il lui precrivit | prescrivit | 32 | lettre manquante ; latin *præcépit* |
| 4 | frappez Amalac | Amalec | 132 | latin *Amalec* ; « Amalec » quatre lignes plus haut et p. 133 |
| 5 | le Seigneur regarde le cœur. | le cœur. » | 144 | guillemet non fermé |

Douteux, **non proposés** : guillemet fermé sans avoir été ouvert (« suivant le Seigneur votre Dieu. », 100) ; deux guillemets ouverts, un seul fermé (132) ; « Saul » sans
tréma dans les capitales après la lettrine (68) ; « prètre » (123), accent mal venu à l'impression, lu « prêtre » comme cinq lignes plus haut.

Non traduit par le livre : *Addúxit autem Isai Samma, de quo ait: Etiam hunc non elégit Dóminus* (145).

**Latin corrigé** : dix fautes de Divinum Officium, même table, mêmes deux livres, vus tous deux sur l'image. Les cinq premières complètent le lot de la Trinité.

| jour et leçon | Divinum Officium | les deux livres | Hugueny | Desclée |
| --- | --- | --- | --- | --- |
| Fête-Dieu, leçon IV | reconcilatióne | reconciliatióne | X, 120 | 303 |
| vendredi, leçon IV | institútum solémnia | institútum, inter Missárum solémnia | X, 142 | 311 |
| dimanche, leçon VII | in istis appetítus saturitátem | in istis appetítus vilis est, et experiéntia magis placet. In illis appetítus saturitátem | X, 169 | 323 |
| octave, leçon IV | in nocta | in nocte | X, 210 | 340 |
| octave, leçon VIII | Sicut enim si quis | Sícuti enim si quis | X, 214 | 342 |
| dimanche dans l'octave du Sacré-Cœur, leçon I | locútus est mihi | locútus es mihi | XI, 69 | 369 |
| même jour, leçon VIII | condescéndunt: quo | condescéndunt, et quo | XI, 78 | 372 |
| mardi, leçon V | Reparatiónis caritátem | Reparatóris caritátem | XI, 103 | 382 |
| jeudi, leçon II | statióni Philísthiim | statióni Philisthinórum | XI, 121 | 389 |
| jeudi, leçon II | ostendámus vobis | ostendémus vobis | XI, 121 | 389 |

Laissé : *typho supérbiæ* (6 juin, leçon VII), *typo* dans les deux livres : simple graphie.

**Saints du 28 mai au 26 juin** (2 janvier 2027), `hugueny/saints-juin.json`, 251 pièces (fascicule VI des saints, pp. 6-126). Double lecture et contre-lecture de
toutes les pages : aucun écart dans le corps des textes ; une virgule finale rétablie (105).

**Coquilles du fascicule VI des saints : corrigées à l'écran, sauf les n° 4 et 5** (règle du 2 janvier 2027 : fautes évidentes du livre corrigées sans être soumises). `fr` garde la forme imprimée, `a_l_ecran` donne la forme montrée.
Les n° 4 et 5 changent le sens (un mois pour un autre) : **à soumettre, rien de corrigé**.

| n° | imprimé | proposé | page | raison |
| --- | --- | --- | --- | --- |
| 1 | le seize des Calendes de Décembre Au même instant | Décembre. Au même instant | 59 | point tombé |
| 2 | et de prières, Dès sa tendre enfance | et de prières. Dès | 67 | virgule pour un point |
| 3 | Grégoire de Naziance | Nazianze | 76 ; X du temps, 76 | « Nazianze » p. 74 et dans la leçon abrégée |
| 4 | le quatorze des Calendes de Juin | Juillet | 82 | latin *Kaléndas Júlii* ; il s'agit du 18 juin |
| 5 | le onze des Calendes de Juin | Juillet | 94 | latin *Kaléndas Júlii* ; il s'agit du 21 juin |
| 6 | C'est de façon toute extraordinaire. / Que Dieu te console | extraordinaire / Que Dieu | 86 | point au milieu de la phrase |
| 7 | Le divin Beniti | Béniti | 88 | « Béniti » en haut de la même page |
| 8 | encore qu'il eut | eût | 92 | subjonctif |
| 9 | l'une d'elle | d'elles | 93 | pluriel |
| 10 | le désir et le recherche | la recherche | 102 | genre |
| 11 | qu'il a annoncé. Notre-Seigneur | annoncé, Notre-Seigneur | 105 | point au milieu de la phrase |
| 12 | dans l'obscureté | obscurité | 112 | lettre confondue |
| 13 | Jacob fut appelé Israel | Israël | 114 | tréma manquant |
| 14 | mieux que tu ne l'as été. | l'as été. » | 125 | guillemet non fermé |

Douteux, **non proposés** : « a mis au monde, un grand homme » (114) et « Jean, est venu en témoignage » (111), virgules ; « comme devant naître grand. / Ton nom… »
(107), ponctuation de l'hymne ; « les débuts même » (110). Le livre rend *Cýprius génere* par « fils de Cyprien » (64) et ne rend pas *Pontíficis* (6) ni *Doctóris* (71) :
traduction, laissée telle quelle. « Ut queant laxis » est imprimé deux fois avec de petites différences : la version retenue est celle de la p. 117, l'autre est en note de lecture.

**Latin corrigé** : huit fautes de Divinum Officium, même table, mêmes deux livres, vus tous deux sur l'image.

| jour et leçon | Divinum Officium | les deux livres | Hugueny | Desclée |
| --- | --- | --- | --- | --- |
| 9 juin, leçon III | Qui factum sit | Quid factum sit | 57 | 603 |
| 9 juin, leçon III | duos leónis | duos leónes | 57 | 604 |
| 10 juin, leçon V | templa pluria | templa plúrima | 58 | 605 |
| 10 juin, leçon VI | preiosa monília | pretiósa monília | 59 | 605 |
| 18 juin, leçon V | ad tantum venit claritudinem | ad tantam venit claritúdinem | 81 | 624 |
| 19 juin, leçon IV | « vel levíssima, erroris macula pura fuit, ut óculos » écrit deux fois | une seule fois | 88 | 630 |
| 19 juin, leçon IV | contremúerit. Expleto | contremúerit; immo, scéleris narratióne percúlsa, íllico prope exánimis corrúerit. Expleto | 88 | 630 |
| 24 juin, leçon VI | splendidíssimus justítiæ solem | splendidíssimum justítiæ solem | 112 | 653 |
