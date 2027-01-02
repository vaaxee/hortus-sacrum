# Illustrations anciennes (24 décembre 2026)

Demande de l'utilisateur : « ce serait bien d'avoir plus d'illustrations, sur les cartes et sur l'appli en général ».

## Décisions (24 déc., sur pièces)

- **Style** : d'abord les trois, gravures, tableaux et enluminures. **Amendé le même jour, sur pièces** : « ne pas utiliser les
  illustrations bichromiques, genre en noir et blanc ou en rouge et blanc, parce qu'on voit rien. Le but, c'est de mettre de la
  couleur ». Donc **des œuvres en couleur seulement**. Retirées : les 68 gravures, et 15 peintures ou enluminures presque sans couleur
  ou trop sombres en petit. Ajoutées : 182. Total : 231 (124 tableaux, 107 enluminures).
  **Seule exception** (1er janvier 2027) : cinq gravures de Doré, cinq jours par an ; voir « Gustave Doré ».
- **Où** : cartes de communion ; écran d'accueil et Aujourd'hui ; pages de prière et méditation ; saint, mois et calendrier.
- **Discrétion** : une image par page, en tête, jamais au milieu du texte. **Deux exceptions : les pages d'Aujourd'hui qui réunissent
  plusieurs prières** (décision du 26 déc., voir « Pages aérées ») **et les trois bréviaires** (décision de
  l'utilisateur, 26 déc. : « il faut plusieurs illustrations à chaque fois dans ces bréviaires, pour le début, pour l'hymne et les
  autres trucs, 1 par catégorie ») : voir Bréviaires.

## Règles tenues

- **Provenance** : œuvres du domaine public, diffusées comme telles par le Cleveland Museum of Art, l'Art Institute of
  Chicago, la National Gallery of Art de Washington et le J. Paul Getty Museum (CC0). Aucune image générée. Auteur, date et numéro d'inventaire viennent de la notice du musée, jamais de mémoire.
- **Exactitude** : un saint n'a d'image que si une œuvre le montre lui, d'après sa notice. Les homonymes sont testés (S. Thomas de
  Cantorbéry a la sienne, jamais celle de l'Apôtre).
- **Convenance** : nus inutiles écartés.
- **Lisibilité** : l'image se voit en petit ; les feuillets de manuscrit sont donc cadrés sur la miniature, et les panneaux étroits sur
  les figures. `construire.py` mesure la couleur de chaque fichier (`couleur`), et un test refuse toute œuvre sans couleur.
- **Crédit** : titre, auteur et date sous chaque image, avec un lien vers la notice. Liste entière dans
  `docs/notes_sources/illustrations.md`.
- Les images ne changent **ni la liste du jour ni aucun texte** : elles ne passent pas par `journee()`.

## Données et calcul

`data/programme/illustrations.json`, lu par `app/src/lib/illustrations.ts` (fonctions pures, conditions `Quand` du programme) :

1. `fetes` : la première règle qui vaut (nom de l'office) donne les sujets ;
2. sinon `temps` (Avent, Noël, Épiphanie, Septuagésime, Carême dès le mercredi des Cendres, Passion, temps pascal) ;
3. sinon `semaine`, avec les mêmes dévotions que `cycles.json`.

`mois` et `pages` donnent les sujets propres à un mois ou à une pratique ; le chapelet suit les mystères du jour. Quand un sujet a
plusieurs œuvres, elles passent à tour de rôle selon la date : même date, même image.

**Un même jour, chaque écran a la sienne** (audit du 24 déc., M5) : `oeuvresDuJour()` range les œuvres de la fête, puis, quand
elle n'en a pas assez, celles du temps et de la dévotion du jour de la semaine ; Aujourd'hui, matin, soir, communion, accueil, méditation
et communion spirituelle y prennent chacun leur rang. Les pratiques qui ont leurs sujets propres évitent ces œuvres-là quand elles ont le
choix. Testé sur toutes les années.

| Écran | Image |
|---|---|
| Écran d'accueil | celle du jour ; Velázquez reste au choix dans Profil › Apparence (sa « gravure à l'or », en deux tons, est retirée : qui l'avait choisie retrouve l'œuvre du jour) |
| Aujourd'hui | le jour, remplissant l'arche (`ARCHE_DU_JOUR_2026-12-24.md`) ; en vignettes, l'œuvre des deux cartes |
| Pratique | ses sujets propres, sinon le jour |
| Méditation | le mois si le livre du mois est lu, sinon le jour |
| Saint | le saint ou la fête, sinon aucune |
| Calendrier, dévotion du mois | le mois (une autre chaque année s'il y en a plusieurs) |
| Cartes de communion | le jour, sur les deux vantaux ; les jours du Saint-Sacrement, les retables de Rubens et de Lombardo |

**Direction grecque** (26 déc.) : 121 fonds d'or de plus, qui lui sont réservés, et les fonds d'or d'abord ;
voir `DESSIN_GREC_2026-12-25.md`. Tout ce qui précède vaut pour les deux directions.

## Pages aérées (26 déc.)

Demande de l'utilisateur, pour les pages d'Aujourd'hui « avec plusieurs prières dedans » : « les entrecouper d'images par catégorie pour
aérer, ou d'enluminures ou d'autres trucs moins lourds ». Choisi sur pièces parmi trois essais (petites œuvres, ornements, mélange) :
**le mélange**. La règle « une image par page » est levée pour ces pages.

- **Où** (`app/src/lib/aeration.ts`, `souffles()`) : à chaque partie de la page et devant chaque prière distincte, quand assez de texte
  la sépare de la respiration d'avant. Jamais avant la première prière, ni entre deux morceaux d'un même texte, ni à une prière redite
  (fins de dizaine). Tout est déduit de la page composée : rien à déclarer dans `programme.json`.
- **Quoi** (`design/Souffle.svelte`) : aux grandes frontières, une petite œuvre du sujet de la prière qui suit, **trois au plus**, jamais
  celle de la tête ni deux fois la même ; seulement si le sujet est sûr (`sujetsDeLaPriere`, objets relus). Ailleurs, un ornement
  **dessiné pour l'app** (rinceau de vigne ou fleurs byzantines selon la direction), qui n'est pas présenté comme ancien. Crédits au pied
  de la page ; l'œuvre touchée s'ouvre en grand.
- **Titres et initiales** : titres au milieu ; la prière qui suit s'ouvre par une initiale, ornée quand la partie n'a pas d'œuvre.
  Aucun mot ne change ; l'initiale est une classe sur le paragraphe (`avecInitiale()`).
- Mode église : ni œuvre ni ornement. Impression : l'espace seul. Aucun fichier nouveau : ce sont les œuvres déjà sur l'appareil.

## Présentation

`Illustration.svelte` : niche en plein cintre à filet d'or (cadre droit pour une œuvre en largeur), dans ses couleurs, de jour comme de nuit. Masquées en mode église et à l'impression ; si le fichier manque, la niche disparaît.

**Deux tailles** (audit, G4) : 560 de large (`static/illustrations/`), et 1200 de large au plus (`static/oeuvres/`, 45 Mo), prise par
`srcset` là où l'image est grande : accueil, vantaux des cartes, plein écran. Rien n'est agrandi : 22 œuvres, dont
le musée ne donne pas plus, restent sous 1000 de large (la plus petite, `innocents-flandre`, 607). Le rognage est le même, vérifié par le rapport des côtés.

**Pendant le chargement** (audit, M2) : la teinte moyenne de l'œuvre (`fond`) emplit la niche ; en grand, la petite image attend dessous.

**Coins des œuvres rondes, cintrées ou à pignon** (26 déc.) : le fond de la photographie du musée (blanc, gris ou noir), hors du
panneau, est rendu transparent dans les deux tailles ; il prend la couleur du cadre, le jour, la nuit, en latine et en grecque.
52 œuvres, nommées une à une par `detourage` dans `illustrations.json` (points de départ, seuil), chacune contrôlée à l'œil ;
rien n'est deviné à la construction. L'œuvre n'est pas touchée, son cadre ancien compris. Derrière elles, pas de teinte d'attente
(`derriere()`), sauf sur les vantaux de la carte de communion, qui doivent couvrir la carte : la couleur du fond de la page.
Deux autres avaient une bande blanche au bord : simple recadrage.

**Cadrage** : `centre` (en %) dit quel point garder quand l'image est recadrée ; réglé à l'œil, œuvre par œuvre, sur des planches.

**Contempler** : toucher une image l'ouvre en plein écran (`Contempler.svelte`), entière, agrandie si on la touche encore, avec titre,
auteur, date, musée et lien vers la notice. Le bouton retour du téléphone, Échap et « Fermer » la referment.

## Bréviaires (26 déc.)

L'œuvre qui ouvre l'heure, à la manière des livres d'heures (`heures` dans `illustrations.json`, `oeuvreDeLHeure()`) :

| Heure | Officium parvum | Petit bréviaire du Sacré-Cœur |
|---|---|---|
| Matines | Annonciation | Agonie au jardin |
| Laudes | Visitation | Arrestation de Jésus |
| Prime | Nativité | Jésus devant Pilate |
| Tierce | Annonce aux bergers | Flagellation |
| Sexte | Adoration des mages | Portement de croix |
| None | Présentation au Temple | Crucifixion |
| Vêpres | Fuite en Égypte | Descente de croix |
| Complies | Couronnement de la Vierge | Mise au tombeau |

Les deux cycles sont ceux des livres d'heures (sources : `docs/notes_sources/illustrations.md`). Le texte du Petit bréviaire du
Sacré-Cœur change chaque jour et ne nomme pas de scène : d'où le cycle de la Passion ; la Recommandation, qui n'est pas une heure, montre
le Sacré-Cœur. Au Bréviaire romain : les autres œuvres de la fête ou du saint, puis celles du temps, du jour de la semaine et du mois, une
par heure ; une quarantaine de jours n'en ont pas huit, et l'une y revient.

Le tour change chaque jour ; dans l'heure, l'œuvre ne change pas. Jamais celle d'Aujourd'hui. Toutes en hauteur, et leur place
est gardée : rien ne bouge au chargement. Un office inséré dans une pratique garde la seule œuvre de la page : c'est une prière parmi
d'autres, et la règle « une par page » y vaut toujours.

### Une œuvre par partie de l'heure

`enluminures` dans `illustrations.json`, `app/src/lib/office/enluminures.ts`. Les parties sont trouvées aux titres que le texte porte
déjà ; aucun mot n'est changé, et une heure qui n'a pas une partie n'a pas son œuvre. Une par partie, non une par psaume.

| Partie | Bréviaire romain | Officium parvum | Petit bréviaire du Sacré-Cœur |
|---|---|---|---|
| Hymne | la fête, sinon le temps, les clercs au chœur, les anges musiciens | anges musiciens, chœur, la Vierge | anges musiciens, chœur, l'Eucharistie |
| Psaumes | l'image propre du premier psaume qui en a une (1, 26, 38, 80, 97, 109, pénitence), sinon David | de même | (pas de psaumes) |
| Leçons, capitule | le saint ou la fête, sinon la scène ou l'auteur du passage | la scène ou l'auteur du passage | |
| Cantique | Benedictus : Zacharie, naissance de saint Jean-Baptiste ; Magnificat : Visitation ; Nunc dimittis : Présentation | de même | |
| Oraison | le Christ en majesté, la Sainte Face | la Vierge | le Sacré-Cœur, le Précieux Sang, la Sainte Face |

- **Choix** : même date, mêmes œuvres. Jamais deux fois la même dans une heure, jamais celle d'Aujourd'hui ; une œuvre ne revient dans
  la journée que si son sujet n'en a plus d'autre. Tout est calculé pour l'office entier (`enluminuresDuJour()`), et vérifié sur
  chaque heure de l'année, dans les deux directions.
- **Mise en page** (`Office.svelte`) : au téléphone, la grande œuvre suit les onglets des heures ; au livre ouvert, elle tient la page
  de gauche. Les miniatures vont à droite et à gauche tour à tour, le texte autour d'elles ; le cantique de l'Évangile tient le milieu.
  Une initiale découpée n'a pas de cadre. Psaumes en regard : la miniature est au-dessus des deux colonnes, jamais dedans.
- **Crédits** : sous la grande œuvre ; pour les miniatures, « Enluminures de cette heure », au pied de l'heure.
- Mode église et impression : le texte seul, comme partout.

## Lectures (26 déc.)

Chaque page de Lecture ouvre sur une œuvre (`lectures` dans `illustrations.json`, `oeuvreDeLecture()`, `Ouverture.svelte`) :

| Page | Œuvre |
|---|---|
| Lectures du jour, Tout le spirituel | une autre œuvre du jour : fête ou saint, temps, jour de la semaine, mois |
| Écriture | la scène du passage quand elle est sûre (`episodes`, la principale d'abord pour un chapitre entier), sinon l'auteur sacré ou la figure du livre (`livres`) |
| Somme | question 1 : saint Thomas ; questions 2 à 11, sur Dieu : le Christ en majesté ; question 8, Dieu dans les choses : la Création |
| Bibliothèque des méditations | saint Jérôme ou saint Grégoire à l'étude ; un livre : son sujet (mois) |
| Entrée d'un recueil | sa fête, son temps ou son mystère, d'après sa clé, sinon le sujet du livre |
| Examen particulier | David en prière, image des psaumes de la pénitence dans les livres d'heures |
| Méditation, saint (avec Guéranger), mois | inchangé : ces pages avaient déjà la leur |

Un épisode est une référence dans la numérotation de Crampon ; les tests vérifient que les versets existent et que la scène a une
œuvre. Le Cantique montre la Vierge à l'Enfant, comme l'initiale *Osculetur* de la Bible du Getty 83.MA.60 (fol. 278). Hébreux suit la
Vulgate : saint Paul. Un recueil ajouté par l'utilisateur suit la clé de ses entrées, sinon le jour.
Jamais l'œuvre d'Aujourd'hui ; latin en regard : une seule colonne, l'œuvre reste petite.

## Prières (26 déc.)

Demande du 26 déc. : « quand j'ouvre une prière, pam, illustration ». Chaque prière ouverte (`prieres/[id]`) et chaque fiche de
dévotion (`devotions/[id]`) montre une œuvre de son sujet (`Ouverture`, prop `grande`).

Taille choisie par l'utilisateur le même jour : **grande**, comme à l'ouverture des bréviaires (`.ouvre`, app.css, commun aux deux). Au
téléphone : le titre, l'œuvre sur les deux tiers de la largeur (sous l'arche ; en grec, dans le tapis de fleurs) et son crédit, puis la
source, l'usage, l'indulgence et la prière. La place est gardée avant que l'œuvre n'arrive. Un titre de plus de 60 signes est plus petit
au téléphone, et un « usage » de plus de 200 signes (345 prières, souvent des notes sur l'édition) se déplie. À l'ordinateur : la page
de gauche du livre ouvert ; avec le latin en regard, l'œuvre (15 rem) à gauche de la source et de l'indulgence.

`sujetsDeLaPriere()` lit la section `prieres` d'`illustrations.json` ; la première table qui répond l'emporte :

| Table | Ce qu'elle dit |
|---|---|
| `propres` | cette prière-là (173 exceptions, choisies à la lecture du texte) |
| `titres` | le mystère, la fête ou la dévotion que nomme le titre |
| `adresse`, `saints`, `apres` | le saint à qui la prière s'adresse. Sans image de lui, la Toussaint : jamais un autre saint, ni un homonyme |
| `suite` | la Vierge, la bonne mort, la pénitence, l'Église… quand le titre ne nomme pas de saint destinataire |
| `objets` | la dimension « objet » du texte, **seulement relue** : une valeur devinée ne choisit pas d'image |
| `livres` | l'ouvrage (début de l'identifiant) |
| — | l'œuvre du jour (prières ajoutées par l'utilisateur, sans sujet reconnu) |

Ce ne sont pas de nouvelles étiquettes : ces tables ne disent que l'image à montrer, et la dimension « objet » reste le classement.
Les 943 prières livrées ont toutes un sujet ; la liste prière → sujet a été relue en entier. L'œuvre change chaque jour parmi celles du
sujet, avec un décalage par prière ; jamais celle d'Aujourd'hui, toujours en hauteur ; en grec, d'abord les fonds d'or.

Sans œuvre : les listes (Prières, Dévotions), les pages d'outil (réglages, import, édition, impression, historique, programme, fêtes) et
la roue, dont la rosace est déjà l'image. Une fiche en cours de modification n'en a pas non plus.

## Le tableau d'abord (1er janvier 2027)

Demande de l'utilisateur : « des beaux tableaux, des trucs purs » ; il y avait trop de médiéval. 75 tableaux, de Raphaël à
Bouguereau, montrés sur planche puis tous gardés. Ses choix :

- **Le tableau d'abord** sur les grandes images (accueil, Aujourd'hui, prières, lectures), en direction latine et française. Le
  médiéval reste d'abord dans les bréviaires ; les fonds d'or restent d'abord en grecque.
- **Aucune image de plus par jour** : les tableaux prennent la place d'œuvres là où il y avait déjà une image.
- **Peintres catholiques seulement** pour ce lot : Rembrandt et Carl Bloch écartés ; Le Greco aussi, car sa religion est discutée
  (deux œuvres de lui, entrées avant, restent).

`classique` marque ces tableaux et 33 plus anciens dans l'app (haute Renaissance, baroque, classique, romantique). `ORDRES`, dans
`illustrations.ts`, donne le rang de chaque œuvre selon la direction ; `pourLeBreviaire()` l'ordre des bréviaires. En française, le
tableau fait en France passe avant les autres tableaux.

**Un sujet qui revient** (octave, temps, dévotion de la semaine, prières) et qui a moins de trois tableaux les alterne, un jour sur
deux, avec ses autres œuvres : sinon le même tableau resterait huit jours. Le jour même de la fête, c'est toujours le tableau.

**L'Ascension de Gustave Doré** (1879, Petit Palais), ajoutée le même jour sur la réponse de l'utilisateur. Doré était catholique :
« Je suis catholique, j'ai été baptisé dans l'église catholique », à son ami le chanoine Harford ; obsèques à Sainte-Clotilde,
Paris, le 25 janvier 1883 (BnF, *Les Essentiels*, « Gustave Doré, peintre religieux » et chronologie). Dans ce même propos, il
met sa « véritable religion » dans la charité de saint Paul (1 Co 13), et se dit peu attaché aux rites (Jerrold, *Life of
Gustave Doré*, 1891, ch. XVI). Les marques de pinceau, en haut à gauche, sont sur la toile : rien n'est retouché.

### Gustave Doré : trois autres peintures et cinq gravures (1er janvier 2027)

Réponse de l'utilisateur, sur planche : « Peintures de Doré : ajouter les trois. Gravures de Doré : oui, cinq jours par an. »

- **Peintures** : *Le Christ quittant le prétoire* (Jésus devant Pilate), *Le Christ condamné* (flagellation et couronnement
  d'épines), *La Vallée de larmes* (« Venez à moi », S. Matthieu, 11, 25-30, et six prières de confiance ou de peine). Le prétoire
  et la Vallée sont très larges : leurs côtés sont rognés pour tenir dans les pages de lecture, et le titre dit « détail ».
- **Gravures** : la règle « en couleur seulement » reçoit cette seule exception. Cinq planches de *La Sainte Bible* de 1866 :
  Transfiguration (6 août), Jeudi saint, Vendredi saint, Pâques, lundi de Pâques. **Sur la page Lecture du jour seulement**, à la
  place de son image, jamais en plus ; l'accueil, Aujourd'hui et toutes les autres pages gardent leur tableau en couleur.
- **Code** : liste à part `gravures` (`quand` : l'office du jour), lue par `gravureDuJour`. Ces œuvres n'ont pas de sujet : aucune
  autre règle ne peut les choisir. Les planches viennent du PDF de la BnF, redressées et rognées à la main, sans retouche :
  `construire.py` les garde telles quelles.

Sujets nouveaux : `carmel`, `emmaus`, `apparitions`, `bon-pasteur`, `saint-basile`, `saint-ignace`, `saint-louis`.

Provenance : Wikimedia Commons en plus des musées, domaine public seulement, jamais un fichier sous licence de photographe.
Ce serveur refuse depuis le 1er janvier 2027 un robot qui ne donne pas d'adresse de contact : `construire.py` se nomme, ne demande
qu'une vignette à la fois et s'arrête au refus ; les fichiers déjà livrés ne sont jamais redemandés. Vingt-neuf tableaux
n'ont que 960 points de large, ce qui suffit au téléphone.

**Poids** : téléchargement d'avance + 2,3 Mo (petites images, 31,6 → 33,8 Mo) ; grandes, prises une à une quand on les voit,
109,9 → 117,6 Mo sur le serveur. Rien de plus avant l'accueil que dix kilo-octets de données.

### Peinture réaliste seulement (2 janvier 2027)

Réponse de l'utilisateur à la planche des saints de France : « non certaines images sont hideuses, en trouver d'autres dans
les styles un peu réalistes ». Règle pour toute nouvelle image de saint, en latine et en française : une peinture réaliste,
corps et visages modelés, lumière, profondeur (XVIe-XIXe siècle, à la manière de Doré, Champaigne ou Delaroche). Plus
d'enluminure plate, de vitrail, de statue photographiée ni de dessin en aplats. Chaque image est regardée en grand : si elle
ne donne pas envie de prier, elle n'entre pas ; mieux vaut un saint sans image. Le style grec garde ses icônes.

Écartées : Geneviève (Boucicaut), Louis et Denis (Bourdichon), le vitrail de saint Louis, Jeanne d'Arc de Boutet de Monvel, la
statue du curé d'Ars, la photographie de sainte Bernadette.

Planche de vingt-cinq peintures montrée à l'utilisateur ; sa réponse : « Tableaux refusés : 11. » Le n° 11 est la Jeanne d'Arc
de Bastien-Lepage : elle n'entre pas (sa remplaçante : plus bas). Les vingt-quatre autres sont dans l'app (liens et
inventaires : `docs/notes_sources/illustrations.md`) :

- `matthieu-dolci` : Saint Matthieu écrit son Évangile, Carlo Dolci, XVIIe siècle
- `matthieu-cantarini` : Saint Matthieu et l’Ange, Simone Cantarini, v. 1645-1648
- `marc-vasari` : Saint Marc, Giorgio Vasari, 1570-1571
- `luc-vasari` : Saint Luc, Giorgio Vasari, 1570-1571
- `luc-carpi` : Saint Luc dessine la Vierge et l’Enfant, Girolamo da Carpi, v. 1535
- `jean-maratta` : Saint Jean à Patmos (détail), Entourage de Carlo Maratta, v. 1680-1720
- `jean-ingres` : Tête de saint Jean l’Évangéliste, Jean-Auguste-Dominique Ingres, v. 1818-1820
- `circoncision-amsterdam` : La Circoncision (détail d’un volet d’autel), Pays-Bas du Nord, v. 1570
- `louis-champaigne` : Saint Louis, sous les traits de Vincent Voiture, Philippe de Champaigne, milieu du XVIIe siècle
- `remi-helart` : Le Baptême de Clovis, Jean Hélart, 1676
- `vincent-de-paul-delaroche` : Saint Vincent de Paul prêchant à la cour de Louis XIII pour les enfants abandonnés, Paul Delaroche, 1823
- `bruno-mola` : La Vision de saint Bruno, Pier Francesco Mola, v. 1660
- `bruno-marchesi` : Saint Bruno, Girolamo Marchesi, v. 1525
- `hilaire-gueniot` : Saint Lienne assistant saint Hilaire mourant, Arthur Guéniot, 1897
- `claire-coda` : Sainte Claire d’Assise, Benedetto Coda, 1515-1520
- `nicolas-poindre` : Saint Nicolas, Jacques de Poindre, 1563
- `bernard-puligo` : La Vision de saint Bernard, Domenico Puligo, v. 1520
- `barthelemy-ribera` : Le Martyre de saint Barthélemy, Jusepe de Ribera, 1634
- `jacques-coypel` : Les Miracles de saint Jacques le Majeur (détail), Noël-Nicolas Coypel, 1726
- `catherine-lotto` : Sainte Catherine, Lorenzo Lotto, 1522
- `sebastien-tanzio` : Saint Sébastien (détail), Tanzio da Varallo, v. 1620-1630
- `agathe-turchi` : Sainte Agathe visitée en prison par saint Pierre et un ange (détail), Alessandro Turchi, v. 1640-1645
- `raphael-strozzi` : Tobie guérit son père, avec l’archange Raphaël (détail), Bernardo Strozzi, 1630-1635
- `salomon-francken` : Salomon reçoit la reine de Saba, Frans Francken le Jeune, 1620-1629

Comment elles passent :

- **`peints`** (`illustrations.json`) : les dix-sept sujets qui ont maintenant leur peinture. En latine et en française, leurs
  images plates ne sortent plus, même un jour sur deux. En grecque, rien ne change pour eux : ces peintures n'y paraissent pas.
  Les bréviaires gardent l'œuvre médiévale d'abord. Aucune image livrée n'est retirée.
- **Saints nouveaux** : Vincent de Paul, Bruno, Hilaire, Remi ; Clotilde dans ses prières et les années où elle a son office
  au propre de France (2026, 2030). Louis a une seconde peinture.
- **À savoir** : le saint Louis de Champaigne a le visage du poète Vincent Voiture, et le titre le dit. Clotilde, à gauche du
  Baptême de Clovis, est nommée par la notice de Reims. Les photographies de Reims n'existent, sans formulaire, qu'en 1024
  points de haut : elles restent à cette taille.
- **Jeanne d'Arc** : deux autres peintures montrées ; réponse de l'utilisateur : « Sainte Jeanne d'Arc : l'étendard. »
  `jeanne-matejko`, détail d'une esquisse de Jan Matejko, 1883. Elle paraît le jour de son office et dans ses prières. Le
  dimanche de sa solennité garde l'image de son propre office : le calendrier n'y met qu'une note.

## Hors ligne

Les grandes images ne sont **pas** téléchargées d'avance : chacune est gardée une fois vue. Sans réseau, ou s'il est trop lent
(4 s), le service worker donne la petite à la place. Ce qui suit vaut pour les petites.

28,5 Mo (21 communes, 7,6 de fonds d'or réservés au grec), hors du préchargement de l'app : téléchargés en arrière-plan avec les recueils, et gardés d'une version à l'autre. Une image
refaite doit donc **changer de nom** (`id`, suffixe `-2`, à la même place dans la liste pour ne pas changer la rotation), sinon les appareils gardent l'ancienne. Celles qui ne sont plus livrées sont effacées
de l'appareil au téléchargement suivant.

## Ajouter une œuvre

Une entrée dans `oeuvres` (notice, `fichier`, `recadrage` en % : gauche, haut, droite, bas), puis
`python engine/illustrations/construire.py`, qui télécharge, recadre, réduit dans les deux tailles, et écrit les dimensions, la
teinte moyenne et la mesure de la couleur. Les serveurs de Washington et du Getty donnent directement le détail voulu (`pct:` dans `fichier`).

Œuvre qui n'est pas rectangulaire : ajouter `detourage` (explications en tête de `construire.py`) et regarder le résultat sur un
fond vif, dans les deux tailles, surtout si un vêtement ou un fond peint touche le bord avec la même teinte.

## Manques

Le Sacré-Cœur est montré par l'« Adoration des cinq plaies » de Simon Bening, avec le Cœur au centre. S. Eustache a perdu sa
gravure sans remplaçante en couleur, et beaucoup de saints n'ont pas d'image : `A_FOURNIR.md`.
