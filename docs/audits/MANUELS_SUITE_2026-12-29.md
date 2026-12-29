# Manuels de confréries : suite du dépouillement (29 décembre 2026)

Branche `claude/manuels-suite`. **131 pièces ajoutées** à `data/prieres/sources.json`, **non branchées** sur la journée
(bibliothèque seulement). Suite de `ARCHICONFRERIES_LOT_A_2026-11-25.md`. Transcriptions et script d'insertion :
`engine/recueils/manuels_suite/` (`*.txt`, `inserer.py`).

## Ouvrages

| Ouvrage | Scan | Pièces nouvelles |
|---|---|---|
| Manuel du Saint Nom de Jésus, 1899 | archive.org `cihm_26544` | 1 |
| *Petit manuel des adorateurs…* de Notre-Dame du Chemin, Québec, 1920 | archive.org `cihm_78894` | 3 |
| Lefebvre, *La science de bien mourir*, 1870 | archive.org `lasciencedebienm00lefeuoft` | 1 |
| *Nouveau manuel du Très-Précieux Sang… ou le Livre des élus*, Saint-Hyacinthe, 1890 (approbation du 18 déc. 1889) | archive.org `cihm_92923` | 126 |

Correction de l'audit du lot A : le petit manuel de 1920 **porte bien un imprimatur**. Les huit pièces `ndchemin1920:*`
déjà livrées l'indiquent maintenant dans `source.edition` (`revision` augmentée ; aucun mot des prières n'a changé).

## Méthode et contrôle

- Chaque page a été lue sur l'image, puis la transcription comparée mot à mot aux deux lectures OCR (couche d'archive.org et
  Tesseract). Pour les p. 336-392 du Précieux-Sang, seuls les écarts notables ont été revus une seconde fois sur l'image.
- **Second regard**, par un lecteur qui n'avait pas transcrit les pages, sur 48 pages du Précieux-Sang (39 pages de tout le
  livre, puis p. 255-257, 297-299, 312-314). Ce lecteur avait conclu à **aucun mot fautif**. La relecture de la PR a pourtant
  trouvé **deux mots faux**, dont l'un sur une de ces pages (p. 208) : « prêtre éternel » pour « pontife éternel » (p. 208) et
  « leurs pauvres mérites » pour « leurs propres mérites » (p. 533). Les deux étaient des mots effacés, rétablis d'après le
  sens. Le premier contrôle ne valait donc pas pour ces mots-là.
- **Mots effacés relus à l'aveugle** : 143 bandes de lignes agrandies, portant les lettres rétablies du Précieux-Sang et de
  Notre-Dame du Chemin, lues par deux lecteurs (chacun la moitié) qui n'avaient pas la transcription. Règle : un mot rétabli
  se prouve par les traces, la largeur et le même mot imprimé ailleurs ; sinon « […] ». Résultat, outre les deux mots
  ci-dessus : un « Jusqu'au ciel » ramené à « […]qu'au ciel » (p. 447), un « ferez » établi (p. 490), aucun autre mot
  contredit. **Quatre derniers mots relus à l'aveugle le 29 déc.** (cinq bandes, un lecteur sans la transcription) :
  « sai[nt A]ugustin » et « Jésus-[Chr]ist » (p. 429), « s[y]mpathie », « co[m]me » et « t[o]ut » (p. 465), tous établis par
  les traces et la largeur ; dans « comme », le premier m tient surtout à la largeur. Le trait d'union de « Jésus-Christ »
  n'est pas visible, la place y est. Le Saint Nom et l'*Adoro te* de Lefebvre ont été relus en entier à la relecture de la PR.
- **« Pontife éternel » (p. 208), gardé** : le mot est très abîmé, et l'un des lecteurs à l'aveugle penchait pour « prêtre ».
  Mesures : environ 187 px de large, contre 138 pour « prêtre » sur la même page et 180 pour « pontife » d'après
  « pontificat » ; le t est à 102 px du p (109 dans « pontificat »). La même prière est à chercher dans un autre livre
  (`A_FOURNIR.md`).
- **Doublons** : chaque pièce comparée, par suites de sept mots, à toute la bibliothèque et au *Jardin de l'âme*. Retirées :
  la prière de sainte Gertrude à Marie (p. 381-382, = `lefebvre1870:priere-sainte-gertrude-ave-candidum`) et les trois offrandes
  à la sainte Trinité (p. 365, = `beringer:trinite-trois-offrandes`, autre traduction). Gardées malgré des passages communs : la
  messe du dimanche (profession de foi et préface de sainte Gertrude) et les sept offrandes (p. 204-206, autre rédaction que
  celle du *Jardin*).
- Indulgences imprimées dans ces manuels : citées dans le champ `indulgence`, avec la mention « non comptée » (seul l'Enchiridion de 1952
  compte).

## Mots illisibles ou douteux

- **Laissés « […] »** : `tendre-effusion-et-convention` (p. 560, un mot), `priere-pour-les-pretres` (p. 447, le début de deux
  vers : « […] béni », « […]qu'au ciel »).
- **Rétablis, à revoir sur un autre exemplaire s'il s'en trouve un** : « pontife éternel » (p. 208, très abîmé, lu d'après les
  traces), « vos consolations » (p. 254, ou « nos »), « vénère » (p. 257, il ne reste que l'accent), « revête comme » (p. 262),
  « à vous visiter » (p. 302), « perte de Dieu » (p. 317), « Jésus-Christ » (p. 344, suivi de traces d'environ trois lettres
  non expliquées), « perte de leur vocation » (p. 445), « ferez » (p. 490), « c'est vous » (p. 502), « le salut du monde »
  (p. 523), « très-grande » (p. 610) ; petit manuel de 1920 : « votre adoration » (p. 33), « Vierge après » (p. 37).
  Le champ `note_interne` de chaque pièce les signale.
- **Ajouts et retraits déclarés** : p. 339, une virgule ; p. 459, « à Marie » dans le titre ; p. 263, une note sur sainte
  Gertrude non reprise ; Saint Nom p. 18, « T. P. » devant « Quæsumus » ; Notre-Dame du Chemin p. 33, « les acclamations
  suivantes : » (le texte qui suit est la pièce `ndchemin1920:acclamations-adoration`).
- Coquilles corrigées et signalées : « Vir-vine » (Virgine), « Dimini » (Domini), « le cœur chante » (chœur), Saint Nom ;
  « faites-la » (faites-le), p. 291.
- Coquilles gardées : « Nunc » (Saint Nom), « De long jours », « insignes faveur » (Précieux-Sang).
- Pièce qui rapporte une révélation sans autre preuve : `plaie-de-l-epaule` (révélation à saint Bernard) ; l'usage le dit.

## Laissé, à la décision de l'utilisateur

- **Précieux-Sang** : offices « prophétiques » (p. 537-549, 589-602, et Petites Heures p. 384-392, déjà transcrites dans
  `precieuxsang1890-office.attente`, non insérées) ; lectures et considérations (« Les paroles de Jésus crucifié » p. 393-414,
  p. 473-485, « Pieuse exhortation », « Amour de Dieu » p. 562-565, extraits de Perreyve, « Jésus-Hostie » p. 586-588, notes
  « Jérusalem moderne ») ; sept douleurs et sept allégresses de saint Joseph (p. 182-184 env.) ; courtes prières prises dans
  la prose (p. 414, 440, 483) ; instructions et prières communes.
- **Lefebvre 1870** : messe des morts, cantiques, neuvaines à saint Joseph en prose (p. 293-392). Les *Prières pendant la
  messe* sont celles de `bonaventure1846:prieres-pendant-la-messe`.
- **Saint Nom** : litanies, *Veni Creator*, *Te Deum* (déjà présents) et formulaire de réception.
- **Notre-Dame du Chemin** : offrandes du rosaire (= `montfort:methode-rosaire`), lectures du P. Eymard.

## Pièces ajoutées

| Pièce | Pages | Identifiant |
|---|---|---|
| Hymne au Saint Sacrement (Adoro te supplex), attribuée à saint Thomas d’Aquin | 422-423 | `lefebvre1870:hymne-adoro-te` |
| Prière à Notre-Dame du Très Saint Sacrement (« O Vierge Marie, … qui êtes la gloire du peuple chrétien ») | 3 | `ndchemin1920:notre-dame-du-tres-saint-sacrement` |
| Amende honorable au Cœur agonisant de Jésus | 6-8 | `ndchemin1920:amende-honorable-coeur-agonisant` |
| Heure d’adoration selon les quatre principaux devoirs de la religion : adoration, action de grâces, réparation, supplication (Vénérable P. Eymard) | 31-47 | `ndchemin1920:adoration-quatre-devoirs-de-la-religion` |
| Hymne et oraison de la procession mensuelle en l’honneur du saint Nom de Jésus (Jesu, nostra redemptio) | 16-19 | `saintnom1899:procession-mensuelle-saint-nom` |
| Chemin de la Croix pour obtenir le pardon de ses péchés | 501-515 | `precieuxsang1890:chemin-de-la-croix-pardon-des-peches` |
| Chemin de la Croix pour glorifier la Très-Sainte Trinité par la douloureuse Passion de l’Homme-Dieu | 516-517 | `precieuxsang1890:chemin-de-la-croix-tres-sainte-trinite` |
| Chemin de la Croix en usage chez les Adoratrices du Précieux-Sang depuis leur fondation | 517-524 | `precieuxsang1890:chemin-de-la-croix-de-l-institut` |
| Chemin de la Croix pour les âmes du purgatoire | 524-528 | `precieuxsang1890:chemin-de-la-croix-ames-du-purgatoire` |
| Chemin de la Croix pour les agonisants de chaque jour | 529-534 | `precieuxsang1890:chemin-de-la-croix-agonisants` |
| Pieuse prière pour obtenir la grâce de mourir saintement (« Mon Seigneur Jésus-Christ, par cette amertume ») | 536 | `precieuxsang1890:priere-pour-mourir-saintement` |
| Aspirations aux Plaies sacrées de Jésus, en faveur des âmes du purgatoire | 551-554 | `precieuxsang1890:aspirations-plaies-sacrees-defunts` |
| Prière allégorique au Précieux-Sang (L’âme comparée au froment) | 554 | `precieuxsang1890:priere-allegorique-froment` |
| Prière pour les défunts (« O Dieu si bon et si miséricordieux ») | 555 | `precieuxsang1890:priere-pour-les-defunts` |
| Hommage à la plaie du Sacré-Cœur (« O mon Seigneur, ô mon doux Jésus ») | 559-560 | `precieuxsang1890:hommage-plaie-du-sacre-coeur` |
| Tendre effusion du cœur et convention avec le Cœur de Jésus | 560-562 | `precieuxsang1890:tendre-effusion-et-convention` |
| Consécration au Sacré-Cœur (« Je vous adore, sacré-cœur de Jésus, source de la vie éternelle ») | 565 | `precieuxsang1890:consecration-au-sacre-coeur` |
| Litanies de la Tristesse chrétienne | 566-567 | `precieuxsang1890:litanies-de-la-tristesse-chretienne` |
| Prière pour les pécheurs (« Quand je serai élevé de terre ») | 568 | `precieuxsang1890:priere-pour-les-pecheurs` |
| Le très-saint Rosaire, moyen de glorifier le Très-Précieux Sang | 570-576 | `precieuxsang1890:rosaire-pour-glorifier-le-precieux-sang` |
| Rosaire, méthode plus courte (« Permettez-moi de vous louer, Vierge sainte ») | 577-578 | `precieuxsang1890:rosaire-methode-plus-courte` |
| Actions de grâces aux sept Effusions du Précieux-Sang, source des sept Sacrements | 582-586 | `precieuxsang1890:actions-de-graces-sept-effusions` |
| Amende honorable en union avec Marie désolée, par l’offrande du Sang-Précieux de Jésus | 604-605 | `precieuxsang1890:amende-honorable-marie-desolee` |
| Les sept joies que la sainte Vierge, Mère de Dieu, a reçues ici-bas | 609-611 | `precieuxsang1890:sept-joies-de-la-sainte-vierge` |
| Les sept douleurs de Marie (« Divine Marie, Mère de miséricorde ») | 611-613 | `precieuxsang1890:sept-douleurs-de-marie` |
| Les sept allégresses de Marie (« Réjouissez-vous, Epouse du Saint Esprit ») | 613-615 | `precieuxsang1890:sept-allegresses-de-marie` |
| Prières du matin de l’Adorateur du Précieux-Sang | 142-143, 147, 149-151, 153 | `precieuxsang1890:prieres-du-matin` |
| Pacte avec Notre-Seigneur, par les effusions de son Sang rédempteur | 149-150 | `precieuxsang1890:pacte-avec-notre-seigneur` |
| Prière pour se recommander à Jésus (« O Jésus, qui avez versé tout votre Sang ») | 150 | `precieuxsang1890:priere-pour-se-recommander-a-jesus` |
| Prières avant, pendant et après le travail | 170-171 | `precieuxsang1890:prieres-pour-le-travail` |
| Pieuses invocations au Précieux Sang de Jésus et à Notre-Dame du Précieux Sang | 173-175 | `precieuxsang1890:pieuses-invocations-precieux-sang` |
| Oraisons jaculatoires au Précieux Sang, selon les circonstances de la journée | 176-178 | `precieuxsang1890:oraisons-jaculatoires-precieux-sang` |
| Offrandes du Très-Précieux Sang aux trois Personnes divines, en action de grâces des privilèges de Marie | 185-186 | `precieuxsang1890:offrandes-a-la-sainte-trinite` |
| Les sept offrandes du Précieux-Sang au Père éternel | 204-206 | `precieuxsang1890:sept-offrandes-du-precieux-sang` |
| Prière du soir aux pieds du Crucifix | 207-209 | `precieuxsang1890:priere-du-soir-aux-pieds-du-crucifix` |
| Demande de pardon à Jésus crucifié, en baisant ses plaies | 211-213 | `precieuxsang1890:demande-de-pardon-aux-plaies-du-crucifix` |
| Prière à saint Hyacinthe | 214 | `precieuxsang1890:priere-a-saint-hyacinthe` |
| Prières du coucher (« Que Jésus de Nazareth… me préserve d’une mort subite ») | 214-217 | `precieuxsang1890:prieres-du-coucher` |
| Prière pour purifier son âme au début de l’adoration (« O Précieux Sang de Jésus-Christ, répandu pour faire miséricorde ») | 229 | `precieuxsang1890:priere-purifier-ame` |
| Prière à Notre-Dame du Précieux Sang, pour l’heure d’adoration (« Auguste Mère du Dieu Crucifié ») | 230-231 | `precieuxsang1890:priere-notre-dame-precieux-sang-adoration` |
| Communion spirituelle « Sitio ! » | 237-238 | `precieuxsang1890:communion-spirituelle-sitio` |
| Messe pour le dimanche (« Dieu tout-puissant et éternel, puisque, selon la vraie foi de la Sainte Eglise ») | 248-263 | `precieuxsang1890:messe-dimanche` |
| Messe du lundi, pour obtenir la délivrance des âmes du Purgatoire (« Je vous adore, ô Jésus, Rédempteur des âmes ») | 264-274 | `precieuxsang1890:messe-lundi-ames-du-purgatoire` |
| Ardente supplication en faveur des défunts par les sept effusions du Précieux Sang | 270-273 | `precieuxsang1890:supplication-defunts-sept-effusions` |
| Messe du mardi, selon les quatre fins du sacrifice (« Mon Dieu, mon créateur et mon Maître, je vous adore, par la Victime sacrée ») | 274-281 | `precieuxsang1890:messe-mardi-quatre-fins` |
| Prière préparatoire ou offrande à faire avant la sainte Messe, ou quand elle commence (« Seigneur, Dieu tout puissant, me voici prosterné en votre présence ») | 275-276 | `precieuxsang1890:offrande-avant-la-messe` |
| Messe du mercredi, en l’honneur de saint Joseph (« Le sacrifice va commencer : entrons, ô mon âme ») | 282-289 | `precieuxsang1890:messe-mercredi-saint-joseph` |
| Prière à saint Joseph pour des besoins pressants (« Chaste époux de Marie, je recours à vous, au nom de ces sept douleurs ») | 283-284 | `precieuxsang1890:priere-saint-joseph-besoins-pressants` |
| Prière à saint Joseph du Précieux-Sang (« Par les prémices du Sang très-précieux que Jésus a répandu au jour de la Circoncision ») | 288-289 | `precieuxsang1890:priere-saint-joseph-du-precieux-sang` |
| Prière à saint Joseph pour obtenir la conversion d’une personne chère | 290 | `precieuxsang1890:priere-saint-joseph-conversion` |
| Prière à saint Joseph pour les agonisants (« Glorieux Saint Joseph, qui avez eu le bonheur de mourir ») | 290 | `precieuxsang1890:priere-saint-joseph-agonisants` |
| Dernière instante supplique à saint Joseph (« Grand saint Joseph, je ne puis rien obtenir de Dieu par moi-même ») | 291 | `precieuxsang1890:priere-saint-joseph-derniere-supplique` |
| Messe du jeudi, en réparation des sacrilèges (« O Jésus, quelle n’est pas la profondeur de votre miséricorde ») | 291-300 | `precieuxsang1890:messe-jeudi-reparation-sacrileges` |
| Amende honorable à Jésus-Hostie, en réparation des sacrilèges (« O Jésus, Pontife et Victime, je vous adore, sur l’autel de votre sacrifice ») | 300-303 | `precieuxsang1890:amende-honorable-messe-du-jeudi` |
| Fervent appel à Marie, pour obtenir la conversion des profanateurs (« O Marie, Vierge clémente, vous dont le cœur a été abreuvé d’amertume ») | 303-304 | `precieuxsang1890:fervent-appel-a-marie-profanateurs` |
| Prière pour obtenir le saint Viatique à l’heure de notre mort (« O divine Eucharistie, venez, à l’heure suprême, m’apporter ») | 304 | `precieuxsang1890:priere-obtenir-saint-viatique` |
| Messe du vendredi, en s’unissant à la Passion de Notre-Seigneur (« O mon Dieu, voilà le calvaire mystique ») | 305-320 | `precieuxsang1890:messe-vendredi-passion` |
| Prière pour obtenir la grâce d’aimer Dieu d’un amour qui le préfère à tout | 309 | `precieuxsang1890:priere-aimer-dieu-par-dessus-tout` |
| Prière pour ses ennemis (« Seigneur Jésus, qui, dans l’extrémité de tous vos maux, avez prié pour vos ennemis ») | 315-316 | `precieuxsang1890:priere-pour-ses-ennemis` |
| Prière pour obtenir la conversion des personnes qui abusent des boissons enivrantes | 317-318 | `precieuxsang1890:priere-conversion-boissons-enivrantes` |
| Consécration au très-précieux Sang (« Sang infiniment précieux, infiniment adorable de mon Sauveur ») | 318 | `precieuxsang1890:consecration-tres-precieux-sang-vendredi` |
| Souvenez-vous à Notre-Dame du Précieux-Sang (« Souvenez-vous, ô Notre-Dame du Précieux Sang, des effusions douloureuses ») | 319-320 | `precieuxsang1890:souvenez-vous-notre-dame-precieux-sang` |
| Messe du samedi, en l’honneur de la Très-sainte Vierge, pour obtenir une bonne mort (« O mon âme, pourquoi êtes-vous triste ») | 320-334 | `precieuxsang1890:messe-samedi-bonne-mort` |
| Prière pour être préservé d’une mort imprévue (« O très-miséricordieux Seigneur Jésus, par votre agonie, par votre sueur de Sang ») | 323-324 | `precieuxsang1890:priere-contre-mort-imprevue` |
| Prière pour les agonisants (« Seigneur Jésus, nous vous conjurons, par les douloureuses effusions de votre Précieux Sang ») | 324 | `precieuxsang1890:priere-pour-les-agonisants` |
| Prière à Notre-Dame du Précieux-Sang, pour la bonne mort (« Souvenez-vous, ô Marie, que vous êtes notre Mère, par le Sang de Jésus ») | 324-325 | `precieuxsang1890:priere-notre-dame-precieux-sang-bonne-mort` |
| Trois prières très-efficaces pour les agonisants (« Seigneur Jésus-Christ, par votre sainte agonie ») | 330-332 | `precieuxsang1890:trois-prieres-efficaces-agonisants` |
| Prière à Jésus mourant (« Adorable Sauveur qui avez vécu sur la terre pour nous apprendre à bien vivre ») | 332-333 | `precieuxsang1890:priere-a-jesus-mourant` |
| Prière pour inviter la sainte Vierge à notre mort (« Très-sainte Vierge Marie, en vertu de cette fidélité et de cet amour ») | 334 | `precieuxsang1890:priere-inviter-la-sainte-vierge-a-notre-mort` |
| Prière à Notre-Dame du Carmel, pour obtenir une sainte mort et la prompte délivrance du purgatoire | 334-335 | `precieuxsang1890:priere-notre-dame-du-carmel-sainte-mort` |
| Hommage au Père éternel : adoration, réparation, supplication (Mon Dieu, puisque, sans avoir égard à mon indignité) | 336-339 | `precieuxsang1890:hommage-pere-eternel` |
| Actions de grâces au Père éternel pour le don qu’il nous a fait d’un Rédempteur | 339-340 | `precieuxsang1890:actions-de-graces-pere-eternel` |
| Fiat ! Abandon entre les mains de Dieu (O mon Dieu, mon Créateur et mon Père) | 340-341 | `precieuxsang1890:fiat-abandon-createur` |
| Invocations aux perfections de Dieu et au Verbe-Sauveur | 341-342 | `precieuxsang1890:invocations-perfections-divines` |
| Prière universelle par laquelle l’Adorateur implore la miséricorde de l’auguste Trinité, au nom du Très-Précieux Sang | 342-347 | `precieuxsang1890:priere-universelle-trinite` |
| Hommage affectif au Sang de Jésus versé au jour de sa Circoncision (O Verbe incarné descendu du ciel) | 348-349 | `precieuxsang1890:hommage-sang-circoncision` |
| Une mère consacre son enfant au Précieux-Sang (Permettez, ô mon Jésus, que je consacre) | 349-350 | `precieuxsang1890:mere-consacre-son-enfant` |
| Hommage affectif au Nom de Jésus (O vous qui êtes à la fois mon Messie, mon Emmanuel) | 357-358 | `precieuxsang1890:hommage-nom-de-jesus` |
| Invocations très-efficaces dans toutes sortes de tribulations et de calamités (Jesus-Christus, Rex gloriæ, venit in pace) | 358-359 | `precieuxsang1890:invocations-tribulations-labre` |
| Prière à Jésus pour les agonisants (O Jésus, la couronne de tous les saints) | 359-360 | `precieuxsang1890:priere-jesus-agonisants` |
| Instante supplication pour obtenir une grâce quelconque ardemment désirée (Vous voulez, Seigneur, quand je vous prie) | 360-361 | `precieuxsang1890:instante-supplication-grace` |
| Prière à Marie pour une mort semblable à la sienne (O glorieuse Mère de mon Sauveur) | 361 | `precieuxsang1890:priere-marie-mort-semblable` |
| Grâces importantes sollicitées par le Précieux-Sang de Jésus | 361-362 | `precieuxsang1890:graces-importantes-precieux-sang` |
| Prière au Précieux Sang en réparation de ces paroles des Juifs : « Que son Sang tombe sur nous et sur nos enfants ! » | 362-363 | `precieuxsang1890:reparation-sang-sur-nous` |
| Prière pour les temps de calamités ou pour les prévenir (Miséricorde de mon Dieu, couvrez-nous de votre protection) | 363-364 | `precieuxsang1890:priere-temps-de-calamites` |
| Hommage affectif à la deuxième effusion du Sang de Jésus : la sueur de Sang (Les apôtres vous ont délaissé) | 366 | `precieuxsang1890:hommage-sueur-de-sang` |
| Ame pour Ame ! Offrande de son âme à Jésus agonisant (Rédempteur adoré, qui avez voulu que votre âme fut « triste jusqu’à la mort ») | 366-367 | `precieuxsang1890:ame-pour-ame` |
| L’Heure-Sainte : colloques de l’âme avec Jésus agonisant (Le calice ; Fiat ; La sueur de Sang ; L’Ange ; La plainte et le conseil de Jésus) | 369-371, 373-374, 376-380 | `precieuxsang1890:heure-sainte-colloques` |
| Acte d’abandon pour les religieuses et les âmes qui sont tout à Dieu (Mon Dieu, vous m’avez tout demandé) | 374-376 | `precieuxsang1890:acte-abandon-religieuses` |
| A Jésus agonisant, pour obtenir une sainte mort (O Jésus, mon Sauveur bien-aimé, triste jusqu’à la mort) | 380-381 | `precieuxsang1890:priere-jesus-agonisant-sainte-mort` |
| Prière d’un pécheur recommandée par Blosius (Mon Seigneur et mon Dieu, je suis ce pauvre pécheur) | 381 | `precieuxsang1890:priere-pecheur-blosius` |
| Prière à Marie et aux anges pour être préservé d’accidents (O bonne Mère, repoussez loin de vos enfants) | 382 | `precieuxsang1890:marie-anges-contre-accidents` |
| A saint Joseph, à saint Michel et à sainte Barbe, pour obtenir une sainte mort | 382-383 | `precieuxsang1890:joseph-michel-barbe-bonne-mort` |
| Prière au Précieux-Sang pour la conversion des pécheurs (Miséricordieux Jésus, accordez aux pécheurs les larmes de Pierre) | 415-416 | `precieuxsang1890:priere-conversion-pecheurs` |
| Prière d’un pécheur que la grâce presse de revenir à son Dieu (Père souverain de la grande famille) | 416-417 | `precieuxsang1890:pecheur-presse-par-la-grace` |
| Offrande des larmes de Marie pour la conversion des pécheurs (O Jésus, au nom des larmes sacrées de votre très-sainte Mère) | 422-424 | `precieuxsang1890:offrande-larmes-de-marie` |
| Prière d’une mère pour la conversion de son fils (O Jésus, je ne puis confier ma tristesse) | 424-425 | `precieuxsang1890:mere-conversion-de-son-fils` |
| Prière à Notre-Dame de Pitié pour lui demander la conversion d’une personne chère (O Marie, souvenez-vous des angoisses de votre cœur) | 425 | `precieuxsang1890:notre-dame-pitie-conversion` |
| Prière du Père Bouhours pour demander à Dieu une bonne mort, composée des sept paroles de Jésus en croix | 425-426 | `precieuxsang1890:bonne-mort-pere-bouhours` |
| A Marie, pour obtenir une sainte mort (O Marie, refuge des pécheurs, ô Mère des agonisants) | 426 | `precieuxsang1890:marie-mere-des-agonisants` |
| Prière à Jésus flagellé (O chair virginale, née d’une Vierge immaculée) | 428-429 | `precieuxsang1890:priere-jesus-flagelle` |
| Pensées et sentiments de saint Augustin sur les plaies de Jésus-Christ (Par les Plaies sanglantes de son corps lacéré) | 429-430 | `precieuxsang1890:augustin-plaies-de-jesus` |
| Prière du Trisagion sous forme d’amende honorable, en réparation des outrages faits au Dieu trois fois saint | 430-431 | `precieuxsang1890:trisagion-amende-honorable` |
| Prière pour triompher des tentations dangereuses (Jusques à quand m’oublierez-vous, Seigneur ?) | 432 | `precieuxsang1890:triompher-tentations-dangereuses` |
| Prière d’une vierge à Marie, reine des vierges (O Marie, lis d’Israël) | 435-436 | `precieuxsang1890:vierge-a-marie-reine-des-vierges` |
| A Marie protectrice de l’innocence ; Elle est ma Mère et je suis son enfant (vers) | 436-437 | `precieuxsang1890:marie-protectrice-innocence` |
| Prière à sainte Catherine de Sienne (O lys éblouissant, fleuri dans la cité de Sienne) | 438 | `precieuxsang1890:sainte-catherine-de-sienne` |
| Prière à sainte Rose de Lima (O sainte Rose, aimable épouse de Jésus) | 438-439 | `precieuxsang1890:sainte-rose-de-lima` |
| Hommage à Jésus couronné d’épines (Seigneur Jésus, nous vous contemplons dans le mystère de votre couronnement douloureux) | 440-442 | `precieuxsang1890:hommage-jesus-couronne-epines` |
| Invocations à la très-sainte Trinité pour le triomphe de l’Eglise | 442-443 | `precieuxsang1890:invocations-trinite-triomphe-eglise` |
| Le Sacerdoce (vers : Le Christ venu de Dieu, va monter vers son Père) | 444-445 | `precieuxsang1890:sacerdoce-vers` |
| Prière pour les Prêtres par le Très-Précieux Sang de Jésus-Christ (Mon bien-aimé Jésus, par le Précieux Sang) | 445-448 | `precieuxsang1890:priere-pour-les-pretres` |
| La Couronne du divin époux : prière à Jésus couronné d’épines (Jésus, mon Roi, combien j’aime à vous contempler) | 449-450 | `precieuxsang1890:couronne-du-divin-epoux` |
| Visite au Saint-Sacrement : adoration, amour, communion spirituelle, réparation, supplication | 452-458 | `precieuxsang1890:visite-saint-sacrement` |
| Visite à la sainte Vierge (Ame de Marie, sanctifiez-moi) | 458-459 | `precieuxsang1890:visite-sainte-vierge` |
| Prière d’une âme tiède à Marie (O Marie, mon cœur est triste et malade) | 459-460 | `precieuxsang1890:priere-ame-tiede-marie` |
| Visite à saint Joseph : Souvenez-vous, ô bon saint Joseph, que vous avez eu votre glaive de douleur au jour de la circoncision | 460 | `precieuxsang1890:souvenez-vous-joseph-circoncision` |
| Hommage affectif et effectif à Jésus allant à la mort (Permettez, ô douce Victime, que ma compassion) | 462-464 | `precieuxsang1890:hommage-jesus-allant-a-la-mort` |
| Litanies du Précieux-Sang pour les affligés (Sang précieux, qui êtes l’océan des miséricordes divines) | 465-467 | `precieuxsang1890:litanies-precieux-sang-affliges` |
| Prière à la plaie de l’épaule de Notre Seigneur (C’est de tout cœur, ô Jésus, que je vénère cette plaie cruelle) | 467-468 | `precieuxsang1890:plaie-de-l-epaule` |
| Hommage à Marie allant au Calvaire (O Reine ! pourquoi, vous aussi, allez-vous vous immoler pour nous ?) | 468-470 | `precieuxsang1890:hommage-marie-allant-au-calvaire` |
| Prière efficace pour le temps de la tribulation intérieure et extérieure, tirée des psaumes (De ma voix, je crie vers le Seigneur) | 470-471 | `precieuxsang1890:tribulation-interieure-exterieure` |
| Prière pour obtenir la persévérance dans le bien (O Jésus, j’entends votre apôtre défier toutes les créatures) | 471-472 | `precieuxsang1890:perseverance-dans-le-bien` |
| Hommage à Jésus crucifié (O Jésus ! qui m’avez tant aimé, qui m’aimez jusqu’à souffrir pour moi) | 486-487 | `precieuxsang1890:hommage-jesus-crucifie` |
| Amende honorable à Jésus crucifié (Adorable Victime, bien-aimé Jésus, quand je vous considère attaché) | 488-489 | `precieuxsang1890:amende-honorable-jesus-crucifie` |
| Des âmes ! des âmes ! Prière à la Mère immaculée au pied de la croix | 489-490 | `precieuxsang1890:des-ames-mere-immaculee` |
| Prière en l’honneur de la Sainte Face, pour obtenir la grâce du salut (O Jésus, si vous me cachez ce visage resplendissant de gloire) | 490-491 | `precieuxsang1890:sainte-face-grace-du-salut` |
| Litanies de la Croix (O Croix sainte de notre Sauveur ! sanctifiez les justes et convertissez les pécheurs) | 491-492 | `precieuxsang1890:litanies-de-la-croix` |
| Hommage à la Croix (O Croix vénérable, ouvrage à la fois et de l’amour d’un Dieu) | 493 | `precieuxsang1890:hommage-a-la-croix` |
| Mon crucifix ! (vers : Oh ! viens, viens sur mon cœur, toi ma seule richesse) | 493-494 | `precieuxsang1890:mon-crucifix-vers` |
| Prière à Marie désolée pour obtenir la force dans les épreuves (O Mère du divin Rédempteur, en vous contemplant au pied de la Croix) | 494-495 | `precieuxsang1890:marie-desolee-force-epreuves` |
