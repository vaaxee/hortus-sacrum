# Couronnes et médailles : étude et maquettes (janvier 2027)

État : **proposition**. Aucun code de l'app n'est écrit ; rien ne se fait avant la réponse de l'utilisateur.

Demande : revoir l'esthétique des couronnes, en ajouter beaucoup (par exemple trois ans des « cinq saluts » de sainte Gertrude, ou
les quinze oraisons de sainte Brigitte), avec une belle carte illustrée, et en garder quelques-unes cachées.

## 1. L'existant

- `app/src/lib/couronnes.ts` déduit quatre genres de l'historique (`coches`, `faits`) : série, mois, constance (40 et 365 jours
  **de suite**), lecture. La liste `couronnes-vues` (synchronisée, réunie entre appareils) dit lesquelles ont été montrées.
- Une constance recommence au premier jour manqué. Un jour compte dès la première coche, même si la prière se dit cinq fois.
- Aujourd'hui recalcule toutes les couronnes à chaque coche.

« Les cinq saluts » sont `prog:salut-plaies`, cinq coches par jour. Le livre donne lui-même le but : 5 466 saluts, « cinq fois par jour
pendant trois ans » (*Prières de sainte Gertrude*, Denis, 11e éd., p. 120-122, `gertrude:salut-plaies`). C'est un **total**, pas une
suite de jours sans manque.

## 2. Ce que je conseille

**Un jour manqué (au choix de l'utilisateur).** Les neuvaines, octaves et séries à jours fixes gardent leur règle. Pour les longues durées,
compter les jours priés **au total** : un jour sans prière n'ajoute rien et n'enlève rien. Les couronnes de 40 et 365 jours de suite
déjà gagnées restent.

**« Malade ou en voyage ».** Avec le compte total, ces jours n'ajoutent rien et ne font rien perdre. Je déconseille de s'en servir pour
prolonger une série : les trêves restent sur l'appareil et ne sont jamais synchronisées (`treve.ts`), la même série serait donc
achevée sur un téléphone et pas sur l'autre.

**Une médaille par dévotion.** La monture s'enrichit avec les paliers ; pas de bronze, d'argent ni d'or, pas de points, pas de classement.

**Couronnes déjà gagnées.** Elles gardent identifiant, date et titre. Le jour de la mise à jour, tout ce que l'historique donne déjà est
inscrit d'un coup dans `couronnes-vues`, avec un marqueur de catalogue dans la même liste, et **une seule carte** le résume. Ensuite,
une carte par jour au plus ; les autres attendent dans la page. Un réglage éteint les cartes.

**Médailles cachées.** Rien ne les annonce : ni case vide, ni point d'interrogation, ni ligne dans « En chemin ».

**Ton.** La carte rend grâce (Te Deum, Deo gratias). Rien n'est dit « manqué » ou « perdu ».

**Calcul.** Tout se déduit des tables actuelles, sans changement du serveur ni de la base. Mesure du 1er janvier sur sept ans d'historique
inventé, dans Chromium, sur l'app lancée en mode développement (médianes de trois à cinq essais ; un vrai téléphone reste à essayer) :

| Historique | Calcul actuel, **à chaque coche** | dont lecture de la base | Essai du nouveau calcul, une passe | Ajouter une coche au compte |
|---|---|---|---|---|
| 61 135 coches (25 par jour) | 2,1 s | 2,0 s | 9 ms | moins de 0,1 ms |
| le même, processeur ralenti quatre fois | 2,5 s | 2,3 s | 34 ms | moins de 0,1 ms |
| 133 045 coches (55 par jour) | 4,6 s | 4,4 s | 17 ms | moins de 0,1 ms |

Presque tout le temps va à relire les coches, pas à compter. Le défaut existe déjà dans l'app et grandit avec les années. Il faut donc lire
l'historique **une seule fois** par ouverture, après l'affichage d'Aujourd'hui, garder les comptes en mémoire et n'y ajouter ou retirer
que la ligne cochée. Lire le seul index `[date+elementId]` prend trois fois moins de temps (0,7 s au lieu de 2,0 s), mais ne gagne rien
quand le processeur est ralenti. L'essai couvre les totaux, les offices entiers et les jours de prière ; les règles du calendrier n'y sont pas
encore et seront mesurées avec le code. Une synchronisation ou une restauration doit refaire la lecture entière.

## 3. Cas délicats

- **Sainte Brigitte.** Le monitum du Saint-Office du 28 janvier 1954 (*AAS* 46, 1954, p. 64) dit que l'origine surnaturelle des promesses
  n'est nullement établie et demande aux Ordinaires de ne pas laisser éditer ou réimprimer les opuscules qui les contiennent. **Aucune promesse
  n'est affichée.** Comme ces promesses sont attachées à une année entière, la médaille a pour paliers 100 jours, 500 jours et 3 ans, sans
  palier d'un an. La couronne commune de 365 jours déjà gagnée reste, sans titre ni carte propre à cette prière.
- **Sacrements.** Ni communion, ni confession, ni messe ne donnent de médaille nouvelle. Les premiers vendredis et samedis, déjà dans
  l'app, restent : ils marquent la dévotion, pas la réception du sacrement.
- **Intimité.** Rien sur l'examen particulier, les trêves ni les notes.
- **Retour après trente jours.** « Dans la maison du Père » peut sonner comme un reproche : la carte ne dira ni l'absence ni sa durée. À
  retirer si l'utilisateur la trouve déplacée.
- **Consécration et renouvellements.** Le jardin ne calcule rien d'après les prières ; pas de médaille.
- **Hommes et femmes.** Tous les titres nouveaux conviennent à une femme comme à un homme, sans rien demander : un lieu, une chose ou une
  action (« Les roses des saintes Plaies », d'après la prière elle-même), ou un nom qui vaut pour les deux (Sentinelle, Hôte, Témoin,
  Scribe, Convive). Les maquettes montrent encore les premiers titres, au masculin. Pour ceux déjà dans l'app, voir le § 7.
- **Saints de France.** Trois médailles, à relier au propre de France que prépare la session 24 : ses dates et sa liste de fêtes feront
  foi. Le tableau de sainte Jeanne d'Arc reste à trouver et à vérifier (session 8) ; ceux de saint Martin et de saint Louis sont dans l'app.
  Elles comptent la page du saint cochée le jour de la fête.

## 4. Ce que l'app ne peut pas compter aujourd'hui

- L'Année liturgique de Guéranger : aucune coche.
- Les livres finis : seulement un marque-page.
- La Somme entière : l'app sait les jours de lecture, pas les articles lus.
- Les prières insérées dans une autre (Flèche d'or, Laudate, agonisants) : cochées avec leur hôte.
- Le nombre d'Ave, les jeûnes et les aumônes.

## 5. Les trois directions dessinées

Captures dans `docs/conception/maquettes/couronnes/` ; maquettes animées dans un artefact privé.

- **A. Le médaillier** : médailles d'or et d'émail, quatre montures, carte ouverte sur le tableau entier. **Conseillée** : elle montre le mieux
  le chemin parcouru, tient trois par ligne et reste lisible en petit.
- **B. Les retables** : petits autels dorés dont on ouvre les volets. Limite : un titre long tient mal au pied d'un petit retable.
- **C. Les images de missel** : cartes de papier dentelle, verset au verso. Limite : pas de signe des paliers pour l'instant.

Montures, cadres et dentelles sont calculés (relief et lumière), sans image générée. Tableaux : ceux de l'app, et « L'Ascension » de
Gustave Doré (1879, Petit Palais), choisie par l’utilisateur mais encore sur la branche `claude/beaux-tableaux`.

## 6. La liste : 107 médailles, 86 visibles et 21 cachées

Les **titres nouveaux sont des mots de mise en page**, à relire par l'utilisateur. Les versets viennent de la Bible de l'app
(`data/ecriture`) ; chaque référence a été vérifiée en français et en latin. Après la barre : numérotation de la Vulgate.

### Prières de chaque jour (jours priés, au total)

| Médaille | Titre | Clé | Ce qui se compte | Paliers | Verset | Tableau | Cachée | Calculable |
|---|---|---|---|---|---|---|---|---|
| Prière du matin et offrande | Sentinelle du matin | prog:priere-du-matin | jours priés | 100 jours · 1 an · 3 ans · 7 ans | Ps 5, 4 \| 5, 4-5 | `bon-pasteur-murillo` |  | oui |
| Prière du soir | Hôte d’Emmaüs | prog:priere-du-soir | jours priés | 100 jours · 1 an · 3 ans · 7 ans | Lc 24, 29 | `emmaus-velazquez` |  | oui |
| Angélus | Écho de l’Ange | prog:angelus | jours où il est dit trois fois (3 coches) | 100 jours · 1 an · 3 ans · 7 ans | Lc 1, 38 | `annonciation-murillo` |  | oui |
| Chapelet | Fidèle du Rosaire | prog:chapelet | chapelets dits | 100 · 1 000 · 3 000 · 7 000 | Lc 1, 42 | `rosaire-murillo` |  | oui |
| Petite couronne de la sainte Vierge | Au service de la Reine | prog:petite-couronne | jours priés | 100 jours · 1 an · 3 ans · 7 ans | Ap 12, 1 | `vierge-bouguereau` |  | oui |
| Chapelet de saint Michel | Sous l’étendard de saint Michel | prog:couronne-angelique | jours priés | 100 jours · 1 an · 3 ans · 7 ans | Ap 12, 7 | `michel-reni` |  | oui |
| Quinze oraisons de sainte Brigitte | Au pied du Crucifié | prog:brigitte | jours priés | 100 jours · 500 jours · 3 ans | Is 53, 4 | `crucifixion-velazquez` |  | oui |
| Salut à toutes les plaies de Jésus (« les 5 saluts ») | Les roses des saintes Plaies | prog:salut-plaies | saluts dits (5 coches par jour) | 500 · 1 825 · 5 466 (le nombre du livre, trois ans) | Is 53, 5 | `resurrection-seghers` |  | oui |
| Cordon de saint Joseph, ou prière pour la pureté | Le lis de saint Joseph | prog:cordon-gloria, prog:purete-saint-joseph, et prog:devotion-mercredi le mercredi | jours priés | 100 jours · 1 an · 3 ans · 7 ans | Mt 5, 8 | `joseph-kupelwieser` |  | oui |
| La journée entière : matin, Angélus, chapelet, soir | Du matin jusqu’au soir | les quatre lignes « praecipua » | jours où les quatre sont dites | 1 · 40 · 365 · 1 000 | Ps 113, 3 \| 112, 3 | `couronnement-velazquez` |  | oui |
| Toute prière cochée | Vers la sainte montagne | toute coche ou tout fait | jours de prière | 100 · 1 000 · 2 500 · 5 000 | Ps 84, 6 \| 83, 6 | `fuite-maratta` |  | oui |
| Jaculatoires | Priez sans cesse | jac:* | jaculatoires dites | 100 · 1 000 · 10 000 | 1 Th 5, 17 | `augustin-coello` |  | oui |

### Chaque semaine

| Médaille | Titre | Clé | Ce qui se compte | Paliers | Verset | Tableau | Cachée | Calculable |
|---|---|---|---|---|---|---|---|---|
| Dévotion du dimanche | Gloire à la Trinité | prog:devotion-dimanche | dimanches | 12 · 52 · 156 | 2 Co 13, 13 | `trinite-ribera` |  | oui |
| Dévotion du lundi : les âmes du purgatoire | Secours des âmes souffrantes | prog:devotion-lundi | lundis | 12 · 52 · 156 | Jb 19, 21 | `carmel-aguilera` |  | oui |
| Dévotion du mardi : les Anges et la sainte Face | Sous la garde des saints Anges | prog:devotion-mardi | mardis | 12 · 52 · 156 | Ps 91, 11 \| 90, 11 | `ange-gardien-murillo` |  | oui |
| Dévotion du mercredi : saint Joseph | À l’atelier de Nazareth | prog:devotion-mercredi | mercredis | 12 · 52 · 156 | Mt 13, 55 | `joseph-reni` |  | oui |
| Dévotion du jeudi : le Saint-Sacrement | Lampe du Tabernacle | prog:devotion-jeudi | jeudis | 12 · 52 · 156 | Jn 6, 35 | `hostie-ingres` |  | oui |
| Dévotion du vendredi : la Passion et le Sacré-Cœur | Sur le chemin du Calvaire | prog:devotion-vendredi | vendredis | 12 · 52 · 156 | Ga 2, 20 \| 2, 19-20 | `descente-rubens` |  | oui |
| Dévotion du samedi : la sainte Vierge | Fidèle du samedi | prog:devotion-samedi | samedis | 12 · 52 · 156 | Pr 8, 34-35 | `vierge-raphael-2` |  | oui |
| Les sept dévotions d’une même semaine | La semaine sanctifiée | les sept lignes prog:devotion-* | semaines entières | 1 · 12 · 52 | Ps 118, 24 \| 117, 24 | `trinite-balen-2` |  | oui |
| Heure sainte du jeudi | Veille à Gethsémani | prog:heure-sainte | heures saintes | 1 · 12 · 52 | Mt 26, 40-41 | `agonie-chasseriau` |  | oui |
| Récollection du mois | Le silence du désert | prog:recollection | mois différents | 1 · 12 · 36 | Os 2, 16 \| 2, 14 | `madeleine-la-tour` |  | oui |

### Offices

| Médaille | Titre | Clé | Ce qui se compte | Paliers | Verset | Tableau | Cachée | Calculable |
|---|---|---|---|---|---|---|---|---|
| Petit bréviaire du Sacré-Cœur | Cantique du Cœur de Jésus | lec:office:<heure> | jours où les huit heures sont dites | 1 · 30 · 100 · 365 | Ps 119, 164 \| 118, 164 | `cecile-raphael` |  | oui |
| Petit office de la sainte Vierge | Choriste de Notre-Dame | lec:parvum:<heure> | jours où les huit heures sont dites | 1 · 30 · 100 · 365 | Lc 1, 46-47 | `vierge-sixtine-raphael` |  | oui |
| Bréviaire romain | Voix de l’Église | lec:romain:<heure> | jours où les huit heures sont dites | 1 · 30 · 100 · 365 | Ps 150, 6 | `benoit-zurbaran` |  | oui |
| Une semaine entière d’office | Semaine de louange | les 56 heures d’un même office, du dimanche au samedi | semaines | 1 · 12 | Ps 104, 33 \| 103, 33 | `cecile-gentileschi` |  | oui |
| Complies, dans l’un des trois offices | Dans la paix du soir | lec:*:complies | soirs | 40 · 365 | Ps 4, 9 \| 4, 9-10 | `dormition-saraceni` |  | oui |

### Lectures

| Médaille | Titre | Clé | Ce qui se compte | Paliers | Verset | Tableau | Cachée | Calculable |
|---|---|---|---|---|---|---|---|---|
| Méditation du jour | Arbre planté près des eaux | lec:meditation | jours | 100 jours · 1 an · 3 ans · 7 ans | Ps 1, 3 | `vierge-sassoferrato` |  | oui |
| Évangile du jour | La Parole gardée | lec:ecriture | jours | 100 jours · 1 an · 3 ans · 7 ans | Lc 11, 28 | `matthieu-caravage` |  | oui |
| Somme théologique : un article par jour | À l’école de saint Thomas | lec:doctrine | jours de lecture | 40 · 365 · 1 000 · 3 000 | Sg 7, 7 | `thomas-aquin-zurbaran` |  | oui |
| Office et vie du saint | Dans la nuée des témoins | lec:saint | jours | 100 jours · 1 an · 3 ans · 7 ans | He 12, 1 | `toussaint-boucicaut` |  | oui |
| Évangile de saint Matthieu (déjà dans l’app) | Disciple de saint Matthieu | lecture:Mt <chap.> | 28 chapitres | entier | Mt 28, 19-20 | `matthieu-caravage` |  | oui |
| Évangile de saint Marc (déjà dans l’app) | Disciple de saint Marc | lecture:Mc <chap.> | 16 chapitres | entier | Mc 16, 15 | `marc-france` |  | oui |
| Évangile de saint Luc (déjà dans l’app) | Disciple de saint Luc | lecture:Lc <chap.> | 24 chapitres | entier | Lc 1, 3-4 | `luc-france` |  | oui |
| Évangile de saint Jean (déjà dans l’app) | Disciple de saint Jean | lecture:Jn <chap.> | 21 chapitres | entier | Jn 20, 31 | `jean-hey` |  | oui |
| Les quatre Évangiles (déjà dans l’app) | Héraut de l’Évangile | les quatre | 89 chapitres | entier | Is 52, 7 | `transfiguration-raphael` |  | oui |
| Actes des Apôtres | Témoin des premiers jours | lecture:Ac <chap.> | 28 chapitres | entier | Ac 2, 42 | `pentecote-maino` |  | oui |
| Les quatorze épîtres de saint Paul | Élève de saint Paul | lecture:Rm … He | 100 chapitres | entier | 2 Tm 4, 7 | `paul-caravage` |  | oui |
| Le Nouveau Testament | Scribe du Royaume | les vingt-sept livres | 260 chapitres | entier | Mt 13, 52 | `pierre-reni` |  | oui |
| Les cent cinquante psaumes | Harpe de David | lecture:Ps <n> | 150 psaumes | entier | Ps 108, 3 \| 107, 3 | `david-luth-bologne` |  | oui |
| Les cinq livres de Moïse | Lampe devant mes pas | lecture:Gn … Dt | 187 chapitres | entier | Ps 119, 105 \| 118, 105 | `moise-tables-mandeville` |  | oui |
| Les sept livres de la Sagesse | En quête de la Sagesse | lecture:Jb … Si | 313 chapitres | entier | Sg 6, 12 \| 6, 13 | `salomon-giraldi` |  | oui |
| Les prophètes | À l’écoute des prophètes | lecture:Is … Ml | les dix-huit livres | entier | Lc 24, 27 | `isaie-psautier` |  | oui |
| La Bible entière | Trésor de l’Écriture | tous les livres de l’app | tous les chapitres | entière | 2 Tm 3, 16-17 | `jerome-murano` |  | oui |

### Séries à jours comptés (celles du plan sont déjà suivies ; un titre propre remplace le titre commun)

| Médaille | Titre | Clé | Ce qui se compte | Paliers | Verset | Tableau | Cachée | Calculable |
|---|---|---|---|---|---|---|---|---|
| Cinq premiers samedis (déjà dans l’app) | Enfant du Cœur Immaculé | faits de la pratique du plan | 5 sur 5 | la série | Jn 19, 27 | `immaculee-murillo-prado` |  | oui |
| Neuf premiers vendredis (déjà dans l’app) | Consolateur du Sacré-Cœur | faits | 9 sur 9 | la série | Ps 69, 21 \| 68, 21 | `epines-reni` |  | oui |
| Quinze samedis du Rosaire | Les quinze mystères | faits | 15 sur 15 | la série | Lc 2, 19 | `rosaire-tiepolo-2` |  | oui |
| Douze samedis avant l’Immaculée Conception (déjà dans l’app) | Couronne de douze étoiles | faits | 12 sur 12 | la série | Ap 12, 1 | `immaculee-reni` |  | oui |
| Sept samedis de Notre-Dame de la Merci | Les captifs délivrés | faits | 7 sur 7 | la série | Is 61, 1 | `vierge-murillo` |  | oui |
| Sept vendredis des Douleurs | Au pied de la croix | faits | 7 sur 7 | la série | Jn 19, 25 | `pieta-bouguereau` |  | oui |
| Treize vendredis de saint François de Paule | Solitude avec saint François de Paule | faits | 13 sur 13 | la série | Mt 6, 6 | `francois-paule-rubens` |  | oui |
| Treize mardis de saint Antoine | Sel de la terre | faits | 13 sur 13 | la série | Mt 5, 13 | `antoine-padoue-murillo` |  | oui |
| Quinze mardis de saint Dominique | Flambeau de saint Dominique | faits | 15 sur 15 | la série | Mt 5, 14 | `dominique-coello` |  | oui |
| Sept dimanches de saint Joseph (déjà dans l’app) | Familier de saint Joseph | faits | 7 sur 7 | la série | Mt 1, 24 | `famille-murillo` |  | oui |
| Six dimanches de saint Thomas d’Aquin | Cœur pur et docile | faits | 6 sur 6 | la série | Jc 1, 5 | `thomas-aquin-daddi-2` |  | oui |
| Dix dimanches de saint Ignace | Pour la plus grande gloire de Dieu | faits | 10 sur 10 | la série | 1 Co 10, 31 | `ignace-rubens` |  | oui |
| Six dimanches de saint Louis de Gonzague | Lis parmi les lis | faits | 6 sur 6 | la série | Sg 4, 13 | `louis-gonzague-guerchin` |  | oui |
| Cinq dimanches des stigmates | Les marques de la croix | faits | 5 sur 5 | la série | Ga 6, 17 | `francois-carracci` |  | oui |
| Cinq dimanches de saint Jean Berchmans | Fidèle dans les petites choses | prog:cinq-dimanches-berchmans | 5 dimanches | la série | Lc 16, 10 | `docteurs-ingres` |  | oui, avec le calendrier |
| Dix dimanches de saint Stanislas Kostka | Vers les choses d’en haut | prog:dix-dimanches-stanislas | 10 dimanches | la série | Col 3, 1 | `assomption-reni` |  | oui, avec le calendrier |
| Trente-trois jours de préparation (déjà dans l’app) | Esclave d’amour de Jésus en Marie | faits | 33 sur 33 | la série | Jn 19, 27 | `visitation-champaigne` |  | oui |
| Trente jours à la sainte Vierge, en mai | Trente jours avec Marie | prog:trentaine-sainte-vierge | 30 jours de mai | la série | Jn 2, 5 | `vierge-bouguereau` |  | oui |
| Mois de saint Joseph | Maison de saint Joseph | prog:mois-saint-joseph | 31 jours de mars | la série | Gn 41, 55 | `joseph-kupelwieser` |  | oui |

### Neuvaines et octaves (neuf jours sans manquer)

| Médaille | Titre | Clé | Ce qui se compte | Paliers | Verset | Tableau | Cachée | Calculable |
|---|---|---|---|---|---|---|---|---|
| Neuvaine de Noël (déjà dans l’app) | Veilleur de Bethléem | faits | 9 sur 9 | la neuvaine | Lc 2, 15 | `bergers-mengs` |  | oui |
| Neuvaine au Saint-Esprit | Temple de l’Esprit-Saint | prog:neuvaine-saint-esprit et la pratique du plan | 9 ou 10 jours | la neuvaine | 1 Co 6, 19 | `pentecote-maino` |  | oui, avec le calendrier |
| Neuvaine de la sainte Face | Le voile de Véronique | prog:neuvaine-sainte-face | 9 jours | la neuvaine | Ps 27, 8 \| 26, 8 | `face-fetti` |  | oui |
| Neuvaine avant la Fête-Dieu | Convive du Cénacle | prog:neuvaine-fete-dieu | 9 jours | la neuvaine | Lc 22, 19 | `cene-champaigne` |  | oui, avec le calendrier |
| Neuvaine à sainte Anne | À l’école de sainte Anne | prog:neuvaine-sainte-anne | 9 jours | la neuvaine | Pr 1, 8 | `anne-murillo` |  | oui |
| Neuvaine à saint François-Xavier | Jusqu’aux extrémités de la terre | prog:neuvaine-saint-francois-xavier | 10 jours | la neuvaine | Ac 1, 8 | `francois-xavier-stern-2` |  | oui |
| Neuvaine à saint François d’Assise | Pauvre avec saint François | prog:neuvaine-saint-francois | 9 jours | la neuvaine | Mt 5, 3 | `francois-tura` |  | oui |
| Neuvaine de la Purification | Cierge de la Chandeleur | prog:neuvaine-purification | 9 jours | la neuvaine | Lc 2, 32 | `presentation-champaigne` |  | oui |
| Neuvaine de l’Annonciation | Témoin du Fiat | prog:neuvaine-annonciation | 9 jours | la neuvaine | Is 7, 14 | `annonciation-gentileschi` |  | oui, avec le calendrier |
| Neuvaines aux saints Auxiliaires | L’escorte des Auxiliaires | prog:neuvaine-saints-auxiliaires | les neuvaines d’une année | toutes, la même année | He 13, 7 | `georges-raphael` | cachée | oui |
| Neuvaine avant le premier vendredi | Préparer les voies | prog:neuvaine-premier-vendredi | neuvaines entières | 1 · 9 | Lc 3, 4 | `sacre-coeur-bening` |  | oui |
| Neuf neuvaines différentes menées jusqu’au bout | Persévérance au Cénacle | les précédentes et celles du plan | neuvaines différentes | 9 · 18 | Ac 1, 14 | `pentecote-orley` |  | oui, avec le calendrier |
| Octave d’actions de grâces de l’Immaculée | Huit jours d’action de grâces | prog:octave-immaculee-conception | 8 jours | l’octave | Ct 4, 7 | `immaculee-murillo` |  | oui |

### Mois et temps liturgiques

| Médaille | Titre | Clé | Ce qui se compte | Paliers | Verset | Tableau | Cachée | Calculable |
|---|---|---|---|---|---|---|---|---|
| Les douze mois de dévotion (douze titres déjà dans l’app) | (les douze titres actuels) | lec:meditation, chaque jour du mois | mois entiers | chaque mois | Ct 2, 12 | `assomption-poussin` |  | oui |
| Les douze mois, dans n’importe quel ordre | Couronne de l’année | les couronnes des mois | mois différents | 12 | Ps 65, 12 \| 64, 12 | `couronnement-angelico` |  | oui |
| L’Avent entier | Veille de l’Avent | prog:priere-du-matin et prog:priere-du-soir, avec le calendrier | chaque jour de l’Avent | un Avent | Rm 13, 11 | `nativite-barocci` |  | oui, avec le calendrier |
| Le Carême entier, des Cendres au Samedi saint | Quarante jours au désert | une prière cochée chaque jour, avec le calendrier | 46 jours | un Carême | Jl 2, 12 | `bapteme-reni` |  | oui, avec le calendrier |
| Jeudi, Vendredi et Samedi saints | Veille au tombeau | prog:priere-du-matin et prog:priere-du-soir | 3 jours | un Triduum | Mt 27, 61 | `tombeau-ciseri` |  | oui, avec le calendrier |
| L’octave de Pâques | Témoin du matin de Pâques | une prière cochée chaque jour | 8 jours | une octave | Mc 16, 6 | `saintes-femmes-bouguereau` |  | oui, avec le calendrier |
| Le Temps pascal entier | Cinquante jours de joie | prog:angelus (Regina cæli), chaque jour | de Pâques au samedi après la Pentecôte | un Temps pascal | Ph 4, 4 | `ascension-dore` |  | oui, avec le calendrier |
| Les douze jours des Quatre-Temps d’une année | Les quatre saisons offertes | une prière cochée, avec le calendrier | 12 jours | une année | Mt 9, 38 | `matthieu-caravage` | cachée | oui, avec le calendrier |
| Les trois jours des Rogations | Les semailles des Rogations | une prière cochée, avec le calendrier | 3 jours | une année | Ps 126, 5 \| 125, 5 | `prodigue-murillo` | cachée | oui, avec le calendrier |
| Du 1er au 8 novembre | Lumière des défunts | prog:devotion-lundi le lundi, prog:priere-du-soir chaque jour (prière pour les âmes) | 8 jours | une année | 2 M 12, 46 | `carmel-aguilera` |  | oui |
| Trentain pour les défunts (déjà prévu dans l’app) | Libérateur des âmes | faits | 30 sur 30 | la série | 2 M 12, 46 | `tombeau-caravage` |  | oui |
| Le jour de Noël prié, plusieurs années | Avec les bergers de Bethléem | toute coche le 25 décembre | années différentes | 3 · 7 | Lc 2, 20 | `bergers-murillo` | cachée | oui |

### Médailles cachées et niches

| Médaille | Titre | Clé | Ce qui se compte | Paliers | Verset | Tableau | Cachée | Calculable |
|---|---|---|---|---|---|---|---|---|
| Matines dites dans la nuit | Au milieu de la nuit | lec:*:matines, heure de la coche entre minuit et 4 h | nuits | 1 · 9 | Ps 119, 62 \| 118, 62 | `nouveau-ne-la-tour` | cachée | oui, par l’heure de la coche |
| Les trois chapelets le même jour | Triple tresse | prog:chapelet, prog:petite-couronne, prog:couronne-angelique | jours | 1 · 33 | Qo 4, 12 | `rosaire-tiepolo-2` | cachée | oui |
| Te Deum le 31 décembre, Veni Creator le 1er janvier | D’une année à l’autre | prog:te-deum-31-decembre, prog:veni-creator-1er-janvier | les deux à la suite | une fois · 7 fois | Ps 90, 1 \| 89, 1 | `trinite-balen-2` | cachée | oui |
| Prier un 29 février | Le jour donné en plus | toute coche le 29 février | une fois | une fois | Ep 5, 15-16 | `repos-poerson` | cachée | oui |
| Reprendre la prière après trente jours sans rien | Dans la maison du Père | toute coche | le septième jour du retour | une fois | Lc 15, 20 | `prodigue-batoni` | cachée | oui |
| Anniversaire du baptême | La robe du baptême | prog:ceremonies-bapteme-anniversaire | années différentes | 1 · 3 · 7 | Ga 3, 27 | `bapteme-bordone` | cachée | oui |
| Supplique du 27, douze mois | Rayons des mains de Marie | prog:supplique-medaille-miraculeuse | mois différents | 12 | Lc 1, 48 | `immaculee-murillo` | cachée | oui |
| Une prière à chaque fête d’apôtre de l’année | Sur les douze fondations | une prière cochée, avec le calendrier | fêtes de l’année | une année | Ap 21, 14 | `pierre-reni` | cachée | oui, avec le calendrier |
| Une heure sainte dans la nuit du Jeudi saint | Une heure avec moi | prog:heure-sainte le Jeudi saint | une fois | 1 · 3 | Lc 22, 43-44 | `agonie-delacroix` | cachée | oui, avec le calendrier |
| Livre de Job, lu en entier | Sur la cendre avec Job | lecture:Jb <chap.> | 42 chapitres | entier | Jb 1, 21 | `job-mandeville` | cachée | oui |
| Livre de Tobie | En route avec Raphaël | lecture:Tb <chap.> | 14 chapitres | entier | Tb 12, 15 | `raphael-botticini-2` | cachée | oui |
| Cantique des cantiques | Jardin fermé | lecture:Ct <chap.> | 8 chapitres | entier | Ct 4, 12 | `vierge-lochner` | cachée | oui |
| Livre de Jonas | Trois jours dans l’abîme | lecture:Jon <chap.> | 4 chapitres | entier | Jon 2, 3 | `jonas-paris` | cachée | oui |
| Les deux livres des Machabées | Pour les lois de nos pères | lecture:1 M, 2 M <chap.> | 31 chapitres | entier | 2 M 7, 2 | `machabees-mandeville` | cachée | oui |
| Apocalypse | Venez, Seigneur Jésus | lecture:Ap <chap.> | 22 chapitres | entier | Ap 22, 20 | `jean-patmos-mandeville` | cachée | oui |
| Les sept jours des grandes antiennes, du 17 au 23 décembre | Les sept appels | Vêpres, dans l’un des trois offices | 7 soirs | une année | Is 63, 19 \| 64, 1 | `david-beatus-liege` | cachée | oui |

### Saints de France

| Médaille | Titre | Clé | Ce qui se compte | Paliers | Verset | Tableau | Cachée | Calculable |
|---|---|---|---|---|---|---|---|---|
| Fête de sainte Jeanne d’Arc, patronne secondaire de la France | Sous la bannière de sainte Jeanne d’Arc | lec:saint le jour de la fête, avec le calendrier | années différentes | 1 · 3 · 7 | 1 Co 1, 27 | `(à trouver, session 8)` |  | oui, avec le calendrier |
| Fête de saint Martin, évêque de Tours | La moitié du manteau | lec:saint le 11 novembre | années différentes | 1 · 3 · 7 | Mt 25, 40 | `martin-van-dyck` | cachée | oui |
| Les saints de France, une même année | Heureuse la nation | lec:saint à chaque fête retenue au propre de France, avec le calendrier | fêtes de l’année | une année | Ps 33, 12 \| 32, 12 | `louis-signol` |  | oui, avec le calendrier |

## 7. Titres déjà dans l'app

Ces titres ne sont pas enregistrés : l'app les recalcule. Les changer dans le code renommerait donc les couronnes déjà gagnées. Je propose que
toute couronne achevée avant la mise à jour garde son ancien titre, et que les suivantes prennent le nouveau ; la date d'achèvement
suffit à trancher, sans rien stocker. Les autres (Enfant, Esclave, Disciple, Rosiériste, Hôte, Fidèle) conviennent déjà.

| Titre actuel | Titre proposé |
|---|---|
| Consolateur du Sacré-Cœur | Consolation du Sacré-Cœur |
| Libérateur des âmes | Délivrance des âmes |
| Servant de l’Immaculée | Au service de l’Immaculée |
| Adorateur du Sacré-Cœur | Adoration du Sacré-Cœur |
| Veilleur de Bethléem | Veille à Bethléem |
| Familier de saint Joseph | Dans la maison de saint Joseph |
| Héraut de l’Aurore | L’annonce de l’Aurore |
| Concitoyen des saints | Dans la cité des saints |
| Héraut du saint Nom | À la gloire du saint Nom |
| Adorateur du très saint Sacrement | Adoration du très saint Sacrement |
| Serviteur du Précieux Sang | Au prix du Précieux Sang |
| Compagnon de Notre-Dame des Douleurs | Auprès de Notre-Dame des Douleurs |
| Ami des âmes du purgatoire | Secours des âmes du purgatoire |
| Compagnon du désert | Quarantaine au désert |
| Héraut de l’Évangile | L’annonce de l’Évangile |
