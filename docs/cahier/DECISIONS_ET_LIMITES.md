# Décisions prises et limites connues

## Calendrier 2026-2027 (calcul)

- **Précédence** : par les rangs numériques de Divinum Officium (champ `[Rank]` des fichiers latins, variante « divino » quand il y en a une). Le plus élevé l’emporte ; le perdant est commémoré, sauf les féries ordinaires.
  - Pas de commémoraison pendant la Semaine sainte ni pendant les octaves de Pâques et de Pentecôte, sauf le dimanche.
- **Translations 2027** :
  - Annonciation → lundi 5 avril (le 25 mars est le jeudi saint) ;
  - Reine de la Vierge (31 mai) → 5 juin ;
  - 3e dimanche après l’Épiphanie anticipé au samedi 23 janvier ;
  - vigile de la Toussaint anticipée au samedi 30 octobre ;
  - dimanche dans l’octave de Noël 2026 → mercredi 30 décembre (*Additiones*, tit. IV, n. 2 : les dimanches du 25 au 28 décembre suivent
    leur rubrique propre ; jour donné par la table `Transfer/d.txt`, « 12-30=Tempora/Nat1-0 »). De même en 2025 et 2027. L’app l’explique
    sous le titre et y montre le rang « semi-double » (Rubriques générales, tit. IV, n. 8 : « Officium Dominicæ fit Semiduplex ») ; le
    calendrier garde `dim.`.
- **Couleurs** : règles en Python (`build.py`, fonction `color`). Exemples : les Saints Innocents en violet (sauf le dimanche) ; la vigile de Noël en violet ; la vigile de la Pentecôte en rouge.
- **Samedis libres** : « Office de la Sainte Vierge le samedi ».
- **Limite** : le calcul n’a pas été comparé à un ordo imprimé de 1954. Les rangs et les couleurs de quelques jours peuvent être discutables. **À valider avec un ordo**, ou avec l’utilisateur pour les cas douteux.

## Occurrences rares, 2025-2031 (24 décembre)

Références : rubriques latines reproduites par Divinum Officium (commit `454a86ea`, `web/www/horas/Help/Rubrics`) et tables
`Tabulae/Transfer`, version « Divino Afflatu - 1954 ». Test : `engine/tests/test_occurrences_1954.py`.

- **Annonciation un dimanche des Rameaux (25 mars 2029) → lundi 9 avril 2029**, sans commémoraison le dimanche.
  - *Duæ tabellæ ex rubricis generalibus Breviarii juxta constitutionem « Divino afflatu » reformatis excerptæ* : « Dominicæ I classis
    quæ in occurrentia, etiam accidentali, Festis quibuslibet præferuntur : […] Palmarum […] » ; règle 6 : « Officium de
    secundo, Translatio de primo ».
  - *Additiones*, tit. IV, n. 1 (« De Dominicis majoribus I classis, quodvis Festum in eis occurrat, semper faciendum est
    Officium ») et n. 3 (translation au premier jour libre).
  - Rubriques générales du Bréviaire, tit. X, n. 1, et tit. VII, n. 3 : rien « in tota majori Hebdomada, et infra Octavam Paschæ ».
  - Table `401.txt` : « 04-09=03-25 ». Cause : le lecteur ignorait les lignes sans étiquette de version, qui valent pour toutes.
  - La préparation de Montfort suit la fête, comme en 2027 : 7 mars – 8 avril 2029, consécration (renouvellement) le 9 avril.
- **9 décembre un lundi (2030)** : 2e jour dans l’octave de l’Immaculée Conception, Introït *Gaudens gaudebo* (table `f.txt`,
  « 12-09=12-09-da;;DA » ; `Sancti/12-09bmv`, « De II die infra Octavam Concept. Immac. », « vide Sancti/12-08 »). Cause : fichier DO réduit
  à un renvoi, dont le moteur affichait la clé. Même cause : 24 décembre 2028 (vigile de Noël, violet), 8 janvier 2029
  (3e jour dans l’octave de l’Épiphanie), 3 novembre 2031 (Commémoraison des défunts, noir).
- **30 décembre libre (2028 et 2030)**, quand Noël tombe un lundi ou un mercredi : 6e jour dans l’octave de Noël, semi-double,
  blanc, Introït *Puer natus* (*Additiones*, tit. III, n. 2 : « ut de eis semper fiat aut Officium aut Commemoratio » ;
  `Tempora/Nat30`). Donc pas d’office de la Sainte Vierge le samedi 30 décembre 2028.
- **2 novembre un dimanche (2031)** : on commémore l’octave de la Toussaint, et non les défunts, remis au 3 (*Additiones*, tit. IV, n. 6).
  Le 3, aucune commémoraison : « In Officio Commemorationis Omnium Fidelium Defunctorum nulla fit Commemoratio » (tit. VII, n. 3).
- **Petit dimanche et fête de 1re ou 2e classe, ou fête du Seigneur à neuf leçons** : office de la fête, commémoraison du dimanche
  (*Additiones*, tit. IV, n. 2 ; *Notanda*, n. 10). 18 novembre 2029 (Dédicace des basiliques des Ss. Pierre et Paul), 10 août 2031
  (S. Laurent), 14 septembre 2031 (Exaltation de la Croix), 9 novembre 2031 (Dédicace du Latran). Un autre double majeur (S. Pierre
  aux Liens) cède toujours au dimanche. DO marque les fêtes du Seigneur « Festum Domini » (`[Rule]`).
- **Dimanche anticipé au samedi en année bissextile (12 février 2028)** : 6e dimanche après l’Épiphanie (Rubriques générales, tit. IV,
  n. 5). En janvier et février d’une année bissextile, la table est celle de Pâques du lendemain (DO, `Directorium.pm`, `load_transfers`).
  Les quatre samedis de ce genre portent la mention « (anticipé au samedi) », comme le 23 janvier 2027.
- **Samedi libre où tombe un saint de rite simple** (15 samedis) : office de la Sainte Vierge, le saint commémoré : « De Festo autem
  Simplici, in Sabbato occurrente, fit tantum commemoratio » (tit. VIII, n. 1). Pas en Avent, en Carême, aux Quatre-Temps, une vigile
  ou une octave, même simple. Dans l’app, « Le saint du jour » ne paraît donc plus ces samedis : il ne vaut que pour le saint dont on
  fait l’office (décision du 22 décembre).
- **Commémoraisons** (*Additiones*, tit. VII, n. 1, 2 et 5 ; Rubriques générales, tit. VI, n. 2 et tit. VII, n. 3) :
  - ajoutées : le 4e dimanche de l’Avent sous la vigile de Noël (24 décembre 2028) ; S. Sylvestre ou S. Thomas et l’octave de Noël sous
    le dimanche (31 décembre 2028, 29 décembre 2030) ; la vigile de l’Épiphanie et S. Télesphore sous le Saint Nom (5 janvier 2031) ; le
    jour de l’octave de l’Épiphanie sous la Sainte Famille mise par la table (7 janvier 2029, 12 janvier 2030) ;
  - retirées : la Sainte Famille le 13 janvier 2030 (célébrée la veille) ; les jours dans une octave commune sous un double de 1re ou 2e
    classe (octave de S. Joseph : 25 avril 2026, 4 mai 2028, 1er et 3 mai 2031 ; octave de S. Jean-Baptiste : 28 juin 2030) ; les vigiles
    sous un double de 1re classe (Sacré-Cœur : 23 juin 2028, 28 juin 2030). Le 28 juin 2030, DO garde la vigile et l’octave, contre le
    texte des rubriques qu’il reproduit.
- **Saint du samedi où un dimanche est anticipé : commémoré, comme dans DO** (décision de l’utilisateur, 25 décembre 2026, contre le
  calendrier papier). 31 janvier 2026 : S. Jean Bosco ; 23 janvier 2027 : S. Raymond de Peñafort et Ste Émérentienne ; 12 février 2028 :
  les sept Fondateurs des Servites ; 8 février 2031 : S. Jean de Matha. Le 16 février 2030, même cas, n’a aucun saint au calendrier.
  - DO : `horascommon.pl`, `occurrence` (« winner is Tempora » : l’office du sanctoral empêché devient la commémoraison).
  - Le texte des rubriques l’appuie : *Additiones*, tit. IV, n. 4 et 5 (un double ou semi-double empêché n’est pas transféré ; « fit de
    Dominica cum Commemoratione Officii occurrentis […] Idem fit in Dominicis minoribus ») ; *Notanda*, n. 12 (aux dimanches anticipés
    « integra manent privilegia Dominicæ tam in occursu »). Les anciennes Rubriques générales (tit. IV, n. 4 et 5) voulaient au contraire un
    samedi « quod non sit impeditum Festo novem Lectionum », et sinon la seule commémoraison du dimanche : *Divino afflatu* a changé ce point, et DO
    suit *Divino afflatu*.
  - Écart avec le papier (23 janvier 2027) : valeur exacte dans `DECIDES`, `engine/tests/compare_2026.py`.
- **DO et le calendrier papier de 2026-2027 se contredisent : rien n’est changé, à trancher.** DO commémore, le papier non :
  - une octave simple sous le Saint Nom de Jésus : 3 janvier 2027 ; même cas en 2026, 2028, 2029, 2030 ;
  - l’octave de Noël les 26, 27, 28 et 30 décembre ; le dimanche dans l’octave de l’Épiphanie sous la Sainte Famille (10 janvier 2027) ; le
    1er dimanche après la Pentecôte sous la Trinité (23 mai 2027) ; l’octave de l’Ascension le dimanche (9 mai 2027) ;
  - S. Paul aux fêtes de S. Pierre et S. Pierre aux fêtes de S. Paul (18 et 25 janvier, 22 février, 30 juin, 1er août) ;
  - les saints de la Semaine sainte et des octaves de Pâques et de la Pentecôte (décision notée plus haut).

  Le papier commémore, DO non :
  - une vigile en Avent, en Carême ou aux Quatre-Temps (19 décembre 2026, où DO la garde à la messe seulement ; 23 février 2027 ; aussi le 20 septembre en 2028, 2030, 2031 et le
    19 septembre 2026) : tit. VI, n. 2, « nulla enim in his Feriis de Vigilia fit commemoratio » ;
  - un saint de rite simple ou double sous l’Ascension, la Pentecôte, la Trinité, la Fête-Dieu (6, 16, 27 mai 2027) ;
  - le 13e dimanche après la Pentecôte sous l’Assomption (15 août 2027) : ici le tit. VII, n. 1 (« de Dominica qualibet ») appuie le papier.

  Le rang du 9 novembre (Dédicace du Latran) est « dbl » dans le papier, « Duplex II. classis » dans DO.
- **Douteux, non corrigé** : 1er juillet 2030, octave du Sacré-Cœur commémorée sous le Précieux Sang. DO l’omet ; *Additiones*, tit. IV,
  n. 7, l’omet pour une même Personne « nisi agatur de mysteriis Domini diversis ».
- **Neuvaine de l’Annonciation** : elle suit la fête (décision de l’utilisateur, 25 décembre 2026). 27 mars – 4 avril 2027 (fête le
  5 avril), 31 mars – 8 avril 2029 (fête le 9 avril) ; les autres années, 16 – 24 mars. Règle du programme : `autour`, ancre
  `{ fete: 'Sancti/03-25' }`, date prise dans le calendrier du moteur. Le livre (Lévis, 1886) dit seulement « Elle commence le
  16 mars », sans parler de translation : son texte reste tel quel, et montre donc cette date aussi ces années-là. En 2027 et 2029 la
  neuvaine commence le Samedi saint et couvre l’octave de Pâques, avec la préparation de Montfort (33 jours, même fête).

## Jeûne et abstinence

- Le 1er janvier 2027 est un vendredi : la Circoncision est de précepte dans le droit commun (can. 1247), mais pas en France. On indique donc « abstinence, sauf là où la fête est de précepte ».
- Le 25 décembre 2026, Noël, est un vendredi : pas d’abstinence.
- La vigile de la Toussaint 2027 tombe un dimanche : pas de jeûne (can. 1252 §4, les vigiles ne sont pas anticipées).

## Dévotions 2026-2027 (plan accepté)

- **Dimanches** :
  - S. Thomas d’Aquin : 20 décembre – 24 janvier ;
  - S. Joseph : 31 janvier – 14 mars ;
  - S. Louis de Gonzague : 11 avril – 16 mai ;
  - S. Ignace : 23 mai – 25 juillet ;
  - Stigmates de S. François : 15 août – 12 septembre ;
  - Immaculée Conception : 10 octobre – 21 novembre.
- **Non placés**, faute de dimanches libres : S. Jean Berchmans, S. Camille, S. Stanislas.
- **Mardis** : S. Antoine du 16 mars au 8 juin ; S. Dominique du 15 juin au 21 septembre.
- **Vendredis** : François de Paule du 8 janvier au 2 avril ; Sept Douleurs du 30 juillet au 10 septembre ; neuf premiers vendredis de décembre à août.
- **Samedis** :
  - cinq premiers samedis de décembre à avril ;
  - Rosaire du 17 avril au 24 juillet ;
  - N.-D. de la Merci du 7 août au 18 septembre : la série finit le samedi qui précède la fête du 24, même s'il est aussi le premier des douze samedis (décision de l'utilisateur du 25 déc. 2026 ; le calendrier papier la finissait le 11). Même règle les autres années ; les quinze samedis du Rosaire, placés après elle, y gagnent une ou deux semaines vers le 7 octobre ;
  - Douze samedis avant l’Immaculée du 18 septembre au 4 décembre (le 12e tombe après la fin du calendrier).
- **Montfort** : préparation du 3 mars au 4 avril, consécration le 5 avril.
- **Neuvaine à S. Louis-Marie de Montfort** (19-27 avril) : sa fête du 28 avril n’est pas au calendrier universel de 1954. Elle est mentionnée sans être inscrite comme office du jour.

## Introït du jour

- **Vendredi saint et Samedi saint n’ont pas d’Introït** : la fonction du Missel d’avant 1955 commence sans lui. DO donne ces deux jours d’un seul tenant (« Full text »). Le moteur leur prêtait par défaut l’Introït du dimanche des Rameaux, comme à une férie ordinaire ; `sans_introit` (`engine/hebdo/enrich.py`) l’empêche. L’app montre alors la station seule.
- Une **férie sans messe propre** garde l’Introït de son dimanche : c’est la règle, et non un défaut. Les six années (2025-2031) ont été relues : aucun autre jour n’était atteint.
- **Samedi de la Sainte Vierge** : la messe change avec le temps (*Missale Romanum*, Pustet, 1939, p. [49]-[54]) : « Vultum tuum » de Noël à la Purification, « Salve, sancta Parens » ensuite, avec deux alléluias au temps pascal. Le moteur donnait « Salve » partout, sans le texte (29 samedis de 2025 à 2031 ; le 19 janvier 2030 reçoit depuis la messe du dimanche remis). Corrigé le 31 déc. 2026 (`introit_du_samedi`, `engine/hebdo/enrich.py`). Le français est de dom Guéranger ; il n’imprime pas les deux alléluias du temps pascal : le latin les porte, le français non, car on n’y ajoute rien.
- **Fêtes des papes** : « Si díligis me, Simon Petre », commun des Souverains Pontifes. DO le range sous la condition « communi Summorum Pontificum » (1942 et après), que le lecteur du calendrier ne connaissait pas : il donnait le commun d'avant (« Státuit », « Sacerdótes », « Intret »…), et parfois un français d'un autre Introït que le latin. Corrigé le 1er janv. 2027 (`do.py`, `_atom`) : 21 fêtes, 81 jours de 2025 à 2031. Chacune a été vue sur l'image dans un missel de 1942-1944 (`docs/audits/INTROITS_PAPES_2027-01-01.md`). Saint Clément garde sa messe propre, « Dicit Dóminus ». Le calendrier papier donnait les anciens : écarts décidés dans `compare_2026.py`.
- **Français de l'Introït** : toujours celui de l'Introït latin. DO renvoie parfois à une autre messe en français ; on lit alors le français du fichier où le latin est écrit, sinon latin seul (`docs/audits/INTROITS_DEUX_LANGUES_2027-01-01.md`).
- **11 janvier** : dans l'octave de l'Épiphanie, la messe est celle de la fête (« Infra Octavam Missa dicitur ut in Festo », même missel) ; le moteur mettait celle de la mémoire de saint Hygin.
- **Messes remises** : l’Introït suit la messe qui se dit, non l’office (`messe_du_jour`). Corrigé le 1er janv. 2027, sur les livres.
  Dimanches après l’Épiphanie repris en novembre : « Dicit Dóminus » (*Missale Romanum*, 1939, p. 446 ; *Graduale*, 1908, p. 365).
  Dimanche dans l’octave de l’Épiphanie, cédé à la Sainte Famille : « In excélso throno » au jour suivant de l’octave s’il tombe du 7 au 11 janvier, le 19 s’il tombe le 13 (Missel, p. 48) ; donc aussi le 11 janvier 2027, et le samedi 19 janvier 2030.
  Férie entre la Trinité et la Fête-Dieu : « Dómine, in tua misericórdia » (*Graduale*, 1908, p. 290). L’office de ces jours n’est pas changé.
- **Coquilles de DO** : la table `COQUILLES_INTROIT` (même fichier) les corrige à la génération. 8 mai : « qui fácitis verbum ejus », et non « tácitis ». Huit autres, trouvées le 1er janv. 2027 en comparant l’Introït au chant, sont corrigées sur *Missale Romanum*, Ratisbonne, Pustet, 1939 (pages dans le script).
- Un essai (`calendrier-introit.test.ts`) signale tout jour sans texte d’Introït, hors Vendredi et Samedi saints.

## Notices et stations du calendrier papier

- **Notices** : extraites du *Martyrologe romain* (traduction française de DO), parfois abrégées à la phrase (« […] »). Elles ne sont données que pour les fêtes de 1re et 2e classe et les doubles majeurs, quand la correspondance est sûre. On n’en a pas trouvé pour certaines fêtes de mystère : Christ-Roi, octaves, Reine.
- **Stations** : lues dans l’OCR du *Missale Romanum* de 1920. On a normalisé « Cælio » et « Panisperna ». La vigile de Noël n’a pas été relevée.

## Livret

- 84 pages, figé. Les textes y sont vérifiés.
- Les promesses des saintes Plaies sont absentes faute de source française.
- La Raccolta de 1943 et l’Enchiridion de 1952 ont servi aux indulgences.
- Le « petit chapelet de l’Immaculée » n’est pas dans l’Enchiridion de 1952 : on a gardé la concession de Pie IX (1855).

## Propre de France (1er janvier 2027)

Calculé par le même moteur, par-dessus le calendrier universel, qui reste intact : `docs/conception/PROPRE_DE_FRANCE.md`.

- **Ste Jeanne d'Arc empêchée le 30 mai** passe au premier jour libre (*Additiones*, tit. IV, n. 3) : 2 juin 2026, 7 juin 2027, 1er juin
  2030. Limite : en 2027 elle passe après Marie Reine, remise au 5 juin ; c'est notre lecture du tit. X, n. 7, sans ordo pour le vérifier.
- **Dédicace du 6 novembre** : simple mention, l'office du jour ne change pas.
- **Solennités remises au dimanche** : pas encore traitées.
- L'app ne montre pas encore cette couche.
