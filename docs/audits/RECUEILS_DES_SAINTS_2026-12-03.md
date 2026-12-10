# Recueils de prières tirées des saints (3 décembre 2026)

Demande de l'utilisateur (3 déc.) : trouver des livres du même genre que les *Prières de sainte Gertrude* (Denis),
c'est-à-dire des **recueils de prières substantielles tirées des écrits ou des révélations d'un saint, organisés pour la
prière personnelle** (jour, semaine, mois, Passion, Sacré-Cœur, Marie, communion, purgatoire, bonne mort), d'après
d'autres saints et d'autres écoles (école française surtout), toutes langues, avant Vatican II.

Règles suivies : `docs/REPRISE.md` (sources anciennes seulement, sites bannis jamais consultés ni cités),
`.claude/skills/hortus-sources`. Chaque lien du tableau a été **ouvert par l'outil** : réponse HTTP 200 et
`application/pdf` (API `metadata` d'archive.org et requête HEAD), ou PDF téléchargé et lu (bibliotheque-catholique.com,
Saint-Rémi). Les fichiers téléchargés sont dans `vendor/sources/recueils-saints/` et `vendor/sources/saintremi/`
(non versionnés). Google Books (API : 429) et HathiTrust (recherche plein texte : 403) ont refusé l'outil ; Gallica
aussi, comme prévu.

## 1. La grille du modèle

### 1.1 Sommaire Saint-Rémi

Éditions Saint-Rémi, *Prières de sainte Gertrude ou vrai esprit des prières que Jésus-Christ lui-même a révélées, pour
la plupart, à sainte Gertrude et à sainte Mechtilde*, trad. du P. A. Denis, S. J. ; nouvelle édition recomposée (2025),
« à partir de la 14e édition d'H. Casterman, 1857 ». Extrait et table (31 p.) :
`https://saint-remi.fr/fr/index.php?controller=attachment&id_attachment=1569`, page
`https://saint-remi.fr/fr/piete-meditation/3183-prieres-dites-de-sainte-gertrude-9782816207163.html` (fac-similé
494 p. : fiche 1311). Rubriques de la table (pages de l'édition 2025) :

| Partie | Contenu |
|---|---|
| I. Prières quotidiennes | matin (recommandation à Jésus, intention, pacte avec Dieu, pacte de la semaine), avant et après l'office, distractions, offrande des actions, eau bénite, horloge, travail, repas, après une faute ; soir (action de grâces très efficace, recommandation au Sacré-Cœur, intention avant le sommeil) |
| II. Saint sacrifice de la messe | une prière par partie de la messe, adoration de l'hostie et du calice, oblation, adoration du Saint-Sacrement |
| III. Louanges à la Trinité | cinq cantiques, chant sublime de louange, louanges, félicitations, action de grâces, confiance, amour de Dieu, holocauste, résignation |
| IV. Prières à Jésus-Christ | couronne de perles, caresses, nom de Jésus, cinq soupirs, salut aux plaies et au Cœur, litanies du saint Nom |
| V. Passion | dix prières, cinq offrandes, hostie divine, salut aux membres, actions de grâces au Sauveur en croix, plaie du côté, litanies de la Passion |
| VI. Sainte Vierge | office révélé, réparation, salutation d'or, Ave céleste et d'or, joies, glaives de douleur, trois Ave pour la bonne mort, litanies |
| VII. Saints | instruction, saint Michel, ange gardien, saint Jean, saint Benoît, sainte Anne, Madeleine, sainte Gertrude, prières par catégorie de saints, litanies |
| VIII. Diverses nécessités | cinq plaies pour les péchés de l'Église, prière pour l'Église, proches et amis, ennemis, tribulation, infirmes, agonisants, défunts (offrande de la Passion, quatre prières, Pater des défunts, cimetière) |
| IX. Péchés | accusation, contrition, confession, pénitence, prière du prêtre |
| X. Communion | préparation, à tous les saints, à la Vierge, à Jésus-Christ, après la communion, offrandes, actions de grâces, conclusion ; prières pour les indulgences ; testament spirituel |
| Supplément | prières indulgenciées (ajout du traducteur) |

### 1.2 Comparaison avec l'édition de l'app

L'app a 59 pièces `gertrude:*` (Denis, 11e éd., Lethielleux, PDF fourni par l'utilisateur ; choix du 19 nov. : les
prières qui portent une promesse de Notre-Seigneur ou de la Vierge, `A_FOURNIR.md`). Couverts : II (messe, en entier),
IV et V en partie, VI en partie, VII (prières par catégorie de saints), VIII (défunts), X (communion).
**Absents** : I (prières quotidiennes du matin et du soir), III (cantiques de louange à la Trinité), la couronne de
perles, les glaives de douleur, VIII hors défunts (Église, malades, agonisants), IX (péchés et confession), le
testament spirituel. Un scan Casterman 1864 du même texte Denis est sur archive.org
(`https://archive.org/details/bub_gb_GhXeTuoGrbUC`, PDF vérifié) si l'on veut compléter ces parties.

## 2. Vérification de la liste reçue

| # | Titre annoncé | Constat | Lien vérifié |
|---|---|---|---|
| 1 | S. Alphonse, *Les plus belles prières*, Casterman 1878 | **Confirmé**. P. Saint-Omer, C.SS.R., *Les plus belles prières de saint Alphonse de Liguori réunies dans un ordre méthodique et formant un manuel complet pour chaque jour, chaque semaine, chaque mois, les divers temps de l'année et les principales circonstances de la vie*, Tournai, V'e H. Casterman ; approbation du provincial A. Baudry, Bruxelles, 7 oct. 1877, et *Imprimatur*, Tornaci, 1er juin 1878, Cl. Wattecamps (**vus sur l'image**) ; lettre du cardinal Dechamps, 9 juin 1878. **Aucun scan intégral français trouvé** (archive.org, bibliotheque-catholique.com ; Google et HathiTrust inaccessibles) : seulement les extraits Saint-Rémi (fac-similé de la 14e éd., 2 vol., 776 p.) et la traduction anglaise de 1888 | extraits : `https://saint-remi.fr/fr/index.php?controller=attachment&id_attachment=339` et `…=340` ; anglais : `https://archive.org/details/stalphonsuspraye00ligu` |
| 2 | S. Jean Eudes, *La Vie et le Royaume de Jésus*, 1662 | Existe (1re éd. 1637). Lien Google Books non vérifiable (429). Édition utilisable : *Œuvres complètes du vénérable Jean Eudes*, t. I, Vannes/Paris, Lethielleux, 1905 (déclaration selon Urbain VIII) | `https://archive.org/details/oeuvrescompletes21eude` (t. II) ; t. I et II sur bibliotheque-catholique.com (§ 3) |
| 3 | Ste Catherine de Sienne, *Oraisons*, trad. fr. 1919 | Traduction de 1919 **non trouvée**. Trouvés : *Dialogue… suivi de ses prières recueillies par ses disciples*, Paris, Lethielleux, 1892 ; *Chefs-d'œuvre ascétiques et mystiques* (dont les Oraisons), Saint-Maximin, Éd. de la Vie spirituelle, 1923 | `https://archive.org/details/8DSUP1002` ; `https://archive.org/details/chefsdoeuvreasc00cath` |
| 4 | *The Manual of Our Lady*, 1877 | Confirmé (anglais, 978 p., sans éditeur au catalogue). Recueil marial général, pas tiré d'un saint | `https://archive.org/details/manualofourlady00unse` |
| 5 | Granger, *Archives de la dévotion au Sacré-Cœur et au Saint-Cœur de Marie*, 1893 | Existe : 3 vol., Ligugé, 1892-1893, « larges extraits de sainte Mechtilde, de sainte Gertrude, du B. Jean Eudes, de la B. Marguerite-Marie » (Bainvel, *La dévotion au Sacré-Cœur*, bibliographie). **Scan non trouvé** | (cité par `https://archive.org/details/ladvotionausa00bain`) |
| 6 | F. Kaulen, *Die ewige Anbetung*, 1897 | Existe (Cath. Encycl. 1913, art. Kaulen : livre de dévotion). Pas tiré d'un saint. **Scan non trouvé** | — |
| 7 | J. Leitner, *Himmlisches Vergißmeinnicht*, Manz 1870 | Un *Himmlisches Vergißmeinnicht oder Prachtgebetbuch*, 1858, anonyme (BSB), existe ; attribution à Leitner et édition Manz 1870 **non vérifiées**. Livre de prières général | `https://archive.org/details/11113261bsb` |
| 8 | S. Anselme, *Méditations et prières*, Lethielleux 1923 (Pax 11) | Existe (trad. A. Castel, intr. A. Wilmart, coll. Pax, 1923, selon Migne.fr). **Scan non trouvé**. Meilleure source : trad. H. Denain, 1848 (§ 3) | — |
| 9 | S. Thomas, *Piae preces* (DCO, fr. et lat.) | Le latin DCO vient de l'*Opera omnia* (texte électronique R. Busa/Román) : utilisable pour le latin. **Le français DCO est une compilation numérique de docteurangelique.free.fr, sans traducteur ni édition ancienne : non admissible**. Traduction ancienne trouvée : *Prières de saint Thomas d'Aquin*, trad. A.-D. Sertillanges, 1921 | `https://documentacatholicaomnia.eu/03d/1225-1274,_Thomas_Aquinas,_Piae_Preces,_LT.pdf` ; `https://archive.org/details/priresdesaintt00thom` |
| 10 | S. François d'Assise, *Writings*, P. Robinson, Dolphin Press 1906 | Confirmé (anglais, plusieurs scans). Traduction française ancienne non cherchée à fond | `https://archive.org/details/writingsofsaintf00fran` |

## 3. Candidats, classés par priorité

Légende : ressemblance avec le modèle **F** forte, **M** moyenne, **f** faible. « Nouveau » : ce que l'app n'a pas
(recherche dans `data/prieres/sources.json` et `data/recueils/`). Liens : tous ouverts (PDF qui se télécharge).
BC = `https://pdfs.bibliotheque-catholique.com/pdfs/` (chemin donné après).

| Prio. | Ouvrage | Langue | Approbation | Lien vérifié | Ress. | Nouveau pour l'app |
|---|---|---|---|---|---|---|
| 1 | *Livre de prières et de méditations tirées de S. Alphonse-Marie de Liguori*, « traduit et mis en ordre par un prêtre de la même Congrégation », 2e éd., Paris, Gaume frères, 1841 (préface : couvent de Wittem, 25 mars 1841), 766 p. | fr. | aucune imprimée (vu : préface seulement) | BC `00/Saint Alphonse de Liguori - Livre de prières et de méditations.pdf` (18 Mo, couche texte Google) | **F** | prières pour toute la journée, messe, confession, communion, aspirations au Saint-Sacrement, prières à Marie pour chaque jour de la semaine, exercices de la semaine (Enfant Jésus, Jésus souffrant, Saint-Esprit, Eucharistie, Sacré-Cœur, saint Joseph), ange gardien, purgatoire, chemin de croix, litanies du jour. Déjà dans l'app : Visites (recueil), neuvaines de Noël et du Saint-Esprit, et des prières de S. Alphonse reprises par d'autres manuels (`perpetuelsecours1878:*`, `desgenettes:*`) : à écarter pièce par pièce |
| 2 | P. Saint-Omer, *Les plus belles prières de saint Alphonse de Liguori*, Tournai, Casterman, 1878 et réimpr. | fr. | **vue** (Baudry 1877, *Imprimatur* Tournai 1878) | extraits seulement (voir § 2, n° 1) | **F** | le plus proche du modèle (jour, semaine, mois, temps de l'année, circonstances) ; **scan à fournir** (`A_FOURNIR.md`) |
| 3 | S. Jean Eudes, *Œuvres complètes*, t. I, *La Vie et le Royaume de Jésus dans les âmes chrétiennes* ; t. II, *Exercice de piété*, *Entretiens de l'âme chrétienne avec son Dieu*, *Contrat de l'homme avec Dieu par le saint baptême*, Vannes/Paris, Lethielleux, 1905-1906 | fr. | déclaration (Urbain VIII) ; approbations anciennes reproduites (« J'ai lu par l'ordre de Mgr le Chancelier l'Exercice de piété… », t. II) | `https://archive.org/details/oeuvrescompletes21eude` (t. II) ; BC `00/oeuvres-completes/Saint Jean Eudes - Œuvres complètes du vénérable Jean Eudes (Tome 1).pdf` et `(Tome 2).pdf` | **F** | école française : exercices du matin et du soir, élévations à Jésus, actes pour la journée, consécration à Jésus et Marie, Cœurs de Jésus et de Marie, préparation à la mort. Rien d'Eudes dans l'app |
| 4 | Léon Gautier, *Prières à la Vierge d'après les manuscrits du moyen âge, les liturgies, les Pères*, 1897 | fr. | à vérifier sur l'image (scan Numelyo sans texte) | BC `00/Mariologie/Léon Gautier - Prières à la Vierge d'après les manuscrits du Moyen-Age, les liturgies, les pères....pdf` (53 Mo) | **F** (Marie) | prières mariales des Pères et du moyen âge (S. Ephrem, S. Anselme, S. Bernard…) ; aucune dans l'app |
| 5 | S. Anselme, *Méditations de S. Anselme*, « traduites intégralement pour la première fois » par H. Denain, Paris, Poussielgue-Rusand, 1848, 2 t. | fr. | non vue | BC `docteurs-de-l-eglise/Saint Anselme de Cantorbéry - Méditations de Saint Anselme… (Tome 1).pdf` et `(Tome 2).pdf` | **F** | méditations et oraisons d'Anselme (remplace Pax 1923 introuvable) |
| 6 | S. Bonaventure, *Psautier de la sainte Vierge*, trad. J. Gallifet, « distribué pour tous les jours de la semaine, avec des exercices de piété », nouv. éd., Paris, Lecoffre, 1846 | fr. | non vue | BC `docteurs-de-l-eglise/Saint Bonaventure - Psautier de la Sainte Vierge.pdf` | **F** (semaine) | office marial par jour de la semaine, prières pour la messe |
| 7 | *Preces veterum, sive orationes devotae ex operibus SS. Hieronymi, Augustini, Bedae, Alcuini, Anselmi, Bernardi…*, Londres, Sampson Low, 1872 ; *Liber precum… preces ex operibus SS. Patrum desumptae*, Paris, Vivès, 1857, 2 vol. | lat. | non vue | `https://archive.org/details/precesveterumsiv00unse` ; `https://archive.org/details/liberprecuminquo01unse` (et `…02unse`) | **F** (Pères) | *Preces* et *Orationes* des Pères demandées ; latin : il faudra une traduction française ancienne pièce par pièce (Denain pour Anselme, Gautier pour Marie), sinon traduction de travail |
| 8 | Ste Gertrude et Ste Mechtilde, *Les Prières de sainte Gertrude et de sainte Mechtilde*, trad. nouvelle du F. Pierre d'Alcantara, revue par le P. Apollinaire, Paris, Lethielleux | fr. | **vue** : approbation de l'évêque de Versailles, 31 oct. 1866 | BC `00/Mystiques/Sainte Gertrude la Grande -  Les Prières de sainte Gertrude et de sainte Mechtilde.pdf` | **F** | même corpus, autre traduction (approuvée) : utile pour les parties absentes (§ 1.2) |
| 9 | Huguet, *Les perles de S. François de Sales… avec un choix de prières*, 2e éd., Paris, Périsse, 1869 | fr. | lettre du 6 déc. 1865 en tête (à lire) | BC `piete/Révérend Père Jean-Joseph Huguet - Les perles de S. François de Sales….pdf` | M | prières de S. François de Sales (une seule dans l'app, via Weber) |
| 10 | S. Thomas d'Aquin, *Prières*, trad. A.-D. Sertillanges, 1921 | fr. (lat.) | non vue | `https://archive.org/details/priresdesaintt00thom` | M | *Piae preces* en français d'une édition identifiée (aucune dans l'app) |
| 11 | Ste Catherine de Sienne, *Dialogue… suivi de ses prières recueillies par ses disciples*, Paris, Lethielleux, 1892 ; *Chefs-d'œuvre ascétiques et mystiques*, 1923 | fr. | non vue | `https://archive.org/details/8DSUP1002` ; `https://archive.org/details/chefsdoeuvreasc00cath` | M | les 26 oraisons (une seule prière de Catherine dans l'app, Précieux Sang) |
| 12 | S. Augustin, *Les Soliloques, le Manuel et les Méditations*, trad. D.L.C.C., 1664 | fr. | non vue | `https://archive.org/details/bub_gb_qhnQF4ObHP4C` | M | prières dites de S. Augustin (orthographe du XVIIe s.) |
| 13 | J. Merlo Horstius, *Paradisus animae christianae*, Cologne, 1670 (et 1644, 1683) | lat. | non vue | `https://archive.org/details/paradisusanimaec00merl` | **F** (lat.) | le grand recueil de prières des Pères et des saints, par exercices ; traduction française ancienne (*Le Paradis de l'âme chrétienne*, Paris, Nyon, 1802, citée en ligne) **non trouvée en scan** |
| 14 | Th. Sailly, *Thesaurus precum et exercitiorum spiritualium*, Anvers, Moretus, 1609 | lat. | non vue | `https://archive.org/details/thesaurusprecume00sail` | M | prières de la congrégation mariale (Jésuites) |
| 15 | M. Olier, *Introduction à la vie et aux vertus chrétiennes*, nouv. éd., 1859 ; *Œuvres complètes*, Paris, Migne, 1856 | fr. | **approbation** imprimée (1859, à lire) | BC `_en_attente/M. Olier - Introduction à la vie et aux vertus chrétiennes.pdf` ; `https://archive.org/details/ceuvrescompletes0000demo` | M | école française ; la *Journée chrétienne* d'Olier est à chercher dans le volume Migne (non vérifié) |
| 16 | Bérulle, *Œuvres complètes*, Paris, Migne, 1856 | fr. | non vue | `https://archive.org/details/oeuvrescompl00br` | f | élévations (*Œuvres de piété*) ; pas organisé pour la prière quotidienne |
| 17 | Louis de Grenade, *Œuvres complètes*, Paris, Vivès, 1862 (t. avec le *Mémorial de la vie chrétienne*) | fr. | non vue | `https://archive.org/details/uvrescompltesd02luis` ; BC `00/Louis de Grenade/…` | M | prières du *Mémorial* (adoration, louange, demande, actions de grâces) |
| 18 | S. Bonaventure, *Élixir de l'amour divin extrait de la Passion par le feu de l'oraison*, Bruxelles, Goemaere | fr. | **Imprimatur** imprimé (à lire) | BC `docteurs-de-l-eglise/Saint Bonaventure - Elixir de l'amour divin.pdf` | M | Passion |
| 19 | Ste Marguerite-Marie, *Vie et œuvres*, Paris, 1876 et 1915 | fr. | non vue | `https://archive.org/details/vieetoeuvres01alac` (et 02, 03) | M | prières et consécrations de la sainte, à trier (le Petit bréviaire du Sacré-Cœur est déjà dans l'app) |
| 20 | Ste Mechtilde, *Le Livre de la grâce spéciale*, Tours, Mame, 1921 | fr. | non vue | `https://archive.org/details/lelivredelagrace00mech` | M | source primaire des prières de Mechtilde du modèle |
| 21 | Louis de Blois (Blosius), *The Paradise / Sanctuary of the Faithful Soul*, Londres, Burns Oates & Washbourne, 1926 | angl. | non vue | `https://archive.org/details/paradiseoffaithf0000ludo` | M | prières du *Cimeliarchion* (en partie tirées de Gertrude) ; trad. française de Wisques (Oudin, 1911-1913) **non trouvée en scan** |
| 22 | Tauler, *Les Institutions*, Paris, Tralin, 1909 | fr. (lat.) | non vue | `https://archive.org/details/lesinstitutionsd00taul` | f | quelques prières ; *Exercices sur la vie et la Passion* non trouvés |
| 23 | *The Manual of Our Lady*, 1877 ; *St. Alphonsus' Prayer-Book*, 1888 (trad. de Saint-Omer) ; F. d'Assise, *Writings*, 1906 | angl. | non vue | voir § 2 | f à M | seulement si aucune traduction française ancienne |
| 24 | *Himmlisches Vergißmeinnicht*, 1858 | all. | non vue | `https://archive.org/details/11113261bsb` | f | livre de prières général |

**Non trouvés (scan)** : Saint-Omer en français (intégral) ; Granger, *Archives* ; Kaulen, *Die ewige Anbetung* ;
Anselme, Pax 1923 ; Catherine de Sienne, *Oraisons* 1919 ; Horstius en français ; Blosius en français (Wisques) ;
Suso (*Heures de la Sagesse éternelle*, trad. Cartier) ; Tauler, *Exercices* ; Canisius, *Manuale catholicorum* ;
recueils de prières de sainte Thérèse, de saint Ignace, de saint Bernard, de sainte Catherine de Gênes en volume
séparé. Ces manques sont inscrits dans `A_FOURNIR.md`.

## 4. bibliotheque-catholique.com, exploration systématique

Index Apache `https://pdfs.bibliotheque-catholique.com/pdfs/` parcouru en entier le 3 déc. (122 dossiers, 7 544
fichiers ; l'inventaire du 14 nov. en comptait 4 884). Filtre sur les noms : prière, oraison, exercice, élévation,
manuel, et les noms de saints de la demande. Rubriques utiles : `piete/`, `docteurs-de-l-eglise/`,
`oeuvres-completes/`, `00/Mystiques/`, `00/oeuvres-completes/`, `_en_attente/`. Retenus ci-dessus : n° 1, 3, 4, 5, 6,
8, 9, 15, 17, 18. Autres titres vus, non retenus comme recueils du genre : Bossuet, *Élévations à Dieu sur tous les
mystères* (méditations) ; Boylesve, *Exercices spirituels d'après saint Ignace* ; Beaudenom, *Préparation et action de
grâces pour la sainte communion dans l'esprit de saint Ignace* (XXe s., 70 p., à revoir pour la communion) ; *Manrèse*
(exercices de saint Ignace) ; Sainte Brigitte, *Révélations célestes* (4 t.) ; Catherine de Sienne, *Lettres* ;
Bonaventure, *Œuvres spirituelles* (4 t.) et *Méditations de la vie du Christ* ; Montfort (*Secret de Marie*,
*Traité*, *Consécration*, déjà exploités en partie).

## 5. Suite

Transcription dans la bibliothèque (Prières) seulement, sans ligne dans `programme.json` (décision de l'utilisateur,
3 déc. : « tout dans prières, rien n'est intégré ») : d'abord le n° 1 (Gaume 1841, scan complet), par rubriques, en
écartant ce que l'app a déjà ; le n° 2 dès que l'utilisateur fournit un scan.

## 6. Avancement (branches `claude/recueils-saints`, `-2`, `-3`, puis `claude/recueils-saints-4`)

Pièces versées dans la bibliothèque seulement (`data/prieres/sources.json`), sans ligne dans `programme.json`,
classement deviné (aucune entrée dans `dimensions-textes.json`). Détail des sources : `SOURCES_UTILISEES.md`, section
« Recueils de prières tirées des saints ».

| N° | Ouvrage | Fait | Écarté (déjà dans l'app ou hors genre) | Reste |
|---|---|---|---|---|
| 1 | S. Alphonse, Gaume 1841 | p. 11-27 (journée, 8 pièces) ; p. 28-36 (messe, méthode du B. Léonard) ; p. 50-71 (confession, communion, 3 pièces) ; p. 72-101 (aspirations au Saint-Sacrement) ; p. 217-232 (sept douleurs, quinze mystères) ; p. 658-674 (ange gardien, âmes du purgatoire) ; p. 674-689 (chemin de la croix) ; p. 690-698 (litanies de la Trinité, du Saint-Esprit, des saints Anges) ; p. 319-323 (prière des Degrés de l'enfance) ; p. 350-396 (Jésus souffrant, 8 pièces ; cinq plaies ; Pâques, 3 pièces) ; p. 423-446 (Eucharistie, 8) ; p. 452-483 (Sacré-Cœur, les 9 méditations seules) ; p. 484-528 (litanies de Notre-Dame, 9 jours ; fêtes de la Vierge, 7) ; p. 538-560 (saint Joseph, 7 méditations ; la prière des sept douleurs et allégresses, p. 533-537, retirée : déjà dans `jardin.json`) ; p. 561-639 (neuvaine de sainte Thérèse : couronne, 9 considérations, fête) ; p. 699-713 (litanies du Saint-Sacrement, du Sacré-Cœur, de saint Antoine, de saint Alphonse) | Déjà dans l'app, autre traduction : méditations de l'Enfant Jésus p. 323-349 (`liguori:meditations-noel-epiphanie`), exercice au Saint-Esprit p. 397-422 (`liguori:neuvaine-saint-esprit`), affections et prières du Sacré-Cœur (`liguori:neuvaine-sacre-coeur`) ; instructions « Sur la dévotion au Saint-Esprit » (p. 397) et « au Cœur adorable de Jésus » (p. 447-451) ; Protestation pour bien mourir (déjà là) ; « Autres prières durant la sainte Messe » p. 36-49 (prières communes non attribuées) ; Visites au Saint-Sacrement p. 102-205 (recueil `liguori-visites` déjà dans l'app) ; prières à Marie pour chaque jour p. 206-216 (`desgenettes:louanges-de-la-semaine`) | (exercices de la semaine faits ; laissés de côté : instruction sur la méditation p. 233-240, manière de converser avec Dieu p. 241-277, méditations sur les vérités du salut p. 278-318, pratique de la perfection p. 640-657) ; psaumes de la pénitence, litanies des saints, vêpres et complies (liturgie commune) |
| 3 | S. Jean Eudes, *Œuvres complètes*, t. II, 1906, et t. I (*Royaume de Jésus*), 1905 | Exercice de piété, I. Exercice pour le matin, p. 291-299 (`eudes1906:exercice-du-matin`) ; II-V, p. 300-321 (journée, soir, confession et communion, trois actes en tout temps : 4 pièces) ; exercice pour les malades et moribonds, p. 245-270 (`eudes1906:malades-et-moribonds`) ; t. I, 1re partie (page = vue − 44) : élévation du matin (§ V, p. 108-110), autre élévation et prières aux Saints (§ VI, p. 110-113), élévations durant la journée (§ VIII, p. 117-119), exercice du soir (§ IX-XII, p. 120-125), contrition (§ XVI-XVII, p. 134-136), élévations avant et après la communion (§ XVIII, XX, p. 137-145), professions chrétiennes (§ XXIII-XXX, p. 150-160) : 8 pièces `eudes1905:*` ; t. I, 2e et 3e parties : martyre (II, § XLVI-XLVII), commencement et fin d'année (III, § II-III, XXVI-XXVII), Enfance (§ X), mystères de la Vierge (§ XIII-XIV), saint Jean / tous les Saints (§ XVI-XVII), réparation de la vie et chapelet de la gloire de Jésus (§ XX-XXI) : 7 pièces | t. I, § XXI-XXII (= `eudes1906:trois-actes-en-tout-temps`), § V.XI de la 5e partie, élévation sur tous les états de Jésus (même texte que la fin de `eudes1906:trois-actes-en-tout-temps`) ; § I-IV, VII, XIII-XV, XIX (instructions) | Exercice de piété VI-X (moyens de salut, paradis de la terre, prière en famille, salutations à la Vierge et aux Sacrés Cœurs, p. 322-367) ; t. I, § XIX de la 3e partie (vœux de religion, p. 354), parties 4 à 7 (exercice de louange et d'amour, chapelets du Père éternel et du saint amour p. 371-413 ; méditations de la semaine p. 419-438 ; actions ordinaires, afflictions, Messe, Office, chapelets p. 444-495 ; naissance, Baptême, préparation à la mort en dix jours p. 496-566) |
| 4 | L. Gautier, *Prières à la Vierge*, 1897 | 1re partie, La Journée, p. 25-114 : 7 pièces `gautier1897:*` (lever, matin, autres prières du matin, Messe, Confession et Communion, journée, soir) ; 2e partie, La Semaine, p. 119-142 : 7 pièces `gautier1897:semaine-*` (une liturgie par jour : romaine, gallicane, ambrosienne, mozarabe, orientales, grecque et gréco-slave, arménienne) ; 3e partie, Le Mois de mai, p. 147-296 : 27 pièces `gautier1897:mai-*` (11 mai et « trois Ave » des 26-27 mai écartés, voir ci-après) ; 4e partie, L'Année, p. 300-341 : 8 pièces `gautier1897:annee-*` | — | 5e partie, Les Douleurs privées et publiques (p. 347-377). Doublon réglé : le 11 mai (p. 205-215, prière de saint Anselme « Maria, tu illa maxima ») est la Méditation LII de Denain (`anselme1848:t2-meditation-52-*`), écarté ; la prière de saint Anselme (p. 73-79) est la Méditation XLIX du t. II de Denain, écartée de l'unité Anselme ; les autres méditations à la Vierge (XLVI-LXI) comparées, sans autre doublon ; « Les trois Ave » des 26-27 mai (p. 275-277) = triple salutation de sainte Mechtilde (`gertrude:trois-ave-bonne-mort`), écartés ; 4e partie : Nativité et Purification (= Anselme, Méditations LVI et LIX), Annonciation et Visitation (déjà dans Guéranger), écartées |
| 5 | S. Anselme, *Méditations*, trad. Denain, t. I, 1848 | Méditations I-VII (p. 3-89), VIII (p. 90-97), IX (p. 98-124), XI (p. 161-163), XII-XV (p. 164-222), XVI-XVIII (p. 223-264, bienfaits passés, actuels, futurs), XIX (p. 265-278) ; XX-XXIII (p. 279-332 ; XXII tirée du Proslogion, XXIII du Monologium selon les notes du traducteur) : 22 pièces `anselme1848:*` (tout le t. I sauf X) | Méditation X, dialogue de la Passion révélée par la Vierge (p. 125-160) : « n'est certainement pas de lui […] une sorte de pieuse fiction » (note du traducteur, p. 125), avec un passage ajouté par le traducteur (p. 159) ; écartée ; t. II, Méditation XLIX (« A la Mère de Dieu », p. 208-212, vues 219-223) : même prière que la « prière de saint Anselme » de Gautier (p. 73-79), déjà dans `gautier1897:prieres-confession-communion` sous une autre traduction ; écartée | t. I : préface de S. Anselme (p. 1-2) et notes A-D du traducteur, non reprises ; t. II (« méditations en forme d'élévations ou de prières », 75 pièces, p. 1-370) : fait Méditations I-XLVIII, L-LXXV, soit tout le t. II sauf XLIX (XL et LXI : notes du traducteur « prose rimée » reprises dans l'usage ; notes et éclaircissements du traducteur sur S. Dunstan, p. 367-370, non repris ; XLIX écartée, voir ci-contre) ; t. II terminé |
| 6 | S. Bonaventure, *Psautier de la Vierge*, trad. Gallifet, 1846 | Psautier entier, du dimanche au samedi (p. 33-278) : 8 pièces `bonaventure1846:psautier-*` ; annexes : prières pour chaque jour de la semaine du P. Segneri et oraison au sacré Cœur de Marie (p. 278-290), prières pendant la Messe (p. 291-302), Office de l'Immaculée Conception en français (p. 378-385) : 4 pièces. Méthode : couche texte comparée à trois lectures Tesseract (dont psm 4 pour les lignes pâles), écarts tranchés sur l'image (`engine/recueils/bonaventure1846/decisions_*.txt`, outils `outils/`) | Liturgie commune déjà dans l'app ou hors genre : Vêpres et Complies du dimanche en latin, psaumes de la pénitence, litanies des Saints, du saint Nom de Jésus, de la sainte Vierge, hymnes du commun, antiennes, prière pour le Roi (p. 303-377) ; antiennes et hymnes de l'Église à la Vierge, en français (p. 385-392) ; « Prière à la sainte Vierge » (sentences de l'Écriture et *Souvenez-vous*, autre traduction du Memorare déjà dans l'app, p. 394) | Exercices des principales vérités et du culte de la Vierge (p. 10-32), non examinés |
