# Propre de France (1er janvier 2027)

Décision de l'utilisateur, 1er janvier 2027 : l'app suit aussi le propre de France, sans diocèse particulier. Elle remplace
celle du 12 novembre 2026 (« pas de propre de France, calendrier romain universel »).

## Principe

- **Un seul moteur.** `engine/hebdo/propres.py` déclare les fêtes ; `liturgy.register_local` les fait entrer dans la précédence
  commune (occurrence, mémoires, translation des fêtes de 1re et 2e classe empêchées). Aucune date d'année n'est posée à la main.
- **Le calendrier universel de 1954 reste intact** : `data/calendar` ne change pas, `compare_2026.py` donne toujours 0 écart.
- **Une couche nommée** : `data/calendar-france/AAAA-AAAA.json` ne garde, par date, que les champs qui diffèrent. Environ 5 Ko par
  an, contre 2 Mo pour l'année ; `cd engine && python3 -m hebdo.propres 2025 2026 …` les refait, après `hebdo.build`.
- `fete_propre` (« France/05-30 ») suit la fête jusqu'au jour où elle est remise ; `titre_propre` dit le patronage ; `mentions`
  signale ce qui ne change pas l'office. Une fête déjà universelle garde son fichier DO : neuvaines et rappels la retrouvent.

## Dans l'app

- **Lecture** : `scripts/seed.mjs` joint à chaque jour livré ce que la France y change (`france`) ; un seul fichier par année, pas de
  second téléchargement, environ 23 Ko de plus pour six ans. `calendrier.ts` (`annee`) pose ces champs ou les ôte
  (`propre-de-france.ts`, `avecFrance`) ; tout le reste de l'app lit le jour comme avant. `universel` garde l'office, le rang et les
  mémoires du calendrier universel.
- **Réglage** : Profil › L'application › Calendrier, « Fêtes propres à la France » (`calendrier-france`, allumé d'office, gardé dans le
  compte). Éteint, chaque jour est celui de `data/calendar`. Rien d'autre ne change, et les rappels sont refaits.
- **Bréviaire romain** : ses heures livrées suivent encore l'universel. Quand la France fait un autre office, ou élève un simple,
  et que cet office n'est pas transcrit, `breviaireDuJour` et `oraisonDuJour` ne rendent rien et la page le dit. Quand seuls le rang ou une mémoire changent, les
  heures restent, avec une ligne. La veille d'une fête changée, une ligne avertit que les vêpres suivent encore l'universel.
- **Mémoires posées** (`breviaire-france.ts`, `data/office/breviaire-france/memoires.json`) : seulement quand un propre imprimé règle ce
  cas précis, ou que le moteur de Divinum Officium montre la place d'un autre double le même jour. Ste Geneviève au Saint Nom de Jésus (2027) : Rouen 1951, p. 28-30 ; vêpres du 2 janvier, IXe leçon, Laudes, vêpres du 3.
  Ste Clotilde au jour octave du Saint-Sacrement (2027) : Rouen 1951, été, p. 39-42 ; vêpres du 2 juin et Laudes seulement, comme
  le moteur de Divinum Officium pour un autre double ce jour-là (S. Norbert, 6 juin 2024). Français de 1936 en regard.
- **Office entier** (Ste Jeanne d'Arc, 2027) : la fiche `engine/office/france/05-30.txt`, au format de Divinum Officium, recopie le propre
  de Rouen (1951, été, p. 28-39). `engine/office/breviaire_france.py` la pose au jour de la couche France dans une copie du moteur, qui
  compose les vêpres du 6 juin et les heures du 7, avec les mémoires (dimanche, S. Norbert, octave du Sacré-Cœur). L'app lit ces
  fichiers à la place de ceux de l'universel (`officeDeFrance`) ; le livre et le français de 1936 sont dans `offices.json`.
  - IXe leçon : celle du propre de Rouen. Un jour dans l'octave dont on fait mémoire n'en donne pas (Rubriques générales du Bréviaire,
    tit. IX, n. 10) ; le moteur l'oubliait, `breviaire.py` le corrige pour tous les jours (REPRISE, « IXe leçon »).
  - Le livret de 1936 n'a pas la dernière phrase de la VIe leçon (patronne secondaire, 1922) : elle reste en latin.
  - Le 7 juin (après Marie Reine) reste une interprétation : voir plus bas. Si la date change, relancer le script suffit.
- **Office entier de S. Remi** (1er octobre 2027, double majeur) : fiche `engine/office/france/10-01.txt`, d'après le propre de Lille (1950,
  automne, p. 25-28) ; le reste est du Commun d'un Confesseur Pontife. Vêpres du 30 septembre (mémoire de S. Jérôme), heures du
  1er ; le soir, vêpres des saints Anges gardiens avec mémoire de S. Remi, comme le dit le livre.
  - Rouen (1951, au 5 octobre) a les mêmes leçons, à deux graphies près (« Alemános », « Tarvánæ ») ; on suit Lille (« Alemánnos »,
    « Teruánæ »). Paris et Versailles ont une autre oraison (« Deus, qui per beáti Remígii Pontíficis documénta ») et des leçons
    plus courtes : non suivis.
  - Français des leçons : livret de 1936. Il s'écarte du latin par endroits (dates, Tournai, Vermand, la légende, la
    translation de 1049) : gardé tel quel. « l'hérésie aérienne » (Ve leçon) est une faute du livre, corrigée en « arienne » (le latin a
    « ab ariána hǽresi » ; accord de l'utilisateur, 2 janvier 2027). L'oraison de S. Jérôme, que le livret renvoie « au Bréviaire », est celle d'Hugueny.
  - La page du saint mène à Matines pour les leçons d'une fête de France transcrite, et le dit.
- **Office entier de Ste Thérèse** (dimanche 3 octobre 2027, 2e classe) : fiche `engine/office/france/10-03.txt`, d'après le propre de Lille
  (1950, automne, p. 28-40), tout entier propre, psaumes du Commun. Vêpres du 2 (mémoires des saints Anges et du dimanche), complies du dimanche le 2 (« Complet. de Dom. »),
  heures du 3 (mémoire du dimanche), vêpres du 3 (S. François, dimanche). Mots comparés au propre de Rouen de 1951 : au 1er répons, Lille imprime « quamta »,
  Rouen « quanta », gardé.
  - IXe leçon : en 2027, l'évangile du dimanche dont on fait mémoire, comme le moteur le fait le 25 juillet. Celle du livre reste dans la fiche
    pour les autres années.
  - Français : Hugueny (1934) pour l'oraison et les leçons IV-IX. Hymnes, antiennes, capitules, répons et leçons I-III, propres à la
    France, restent en latin : aucun livre d'avant 1955 trouvé en français (`A_FOURNIR.md`).
- **Messes** : l'app montre l'Introït, et le dimanche les deux lectures. DO a la messe de toutes les fêtes de France sauf trois ; leur Introït
  est dans `engine/messe/france.json`, et `propres.py` le pose dans `data/calendar-france` avec la ligne de source à afficher.
  - Latin : missel propre de Chartres (Mame, imprimatur du 11 avril 1921), p. 10 (Ste Geneviève), 31 (Ste Jeanne d'Arc), 34 (Ste Clotilde).
    Français et second témoin du latin : propre de Strasbourg (Le Roux, 1949, date de la page de titre), p. 19, 50 et 56-57. Lus sur l'image.
  - Ste Clotilde : deux usages. « Vivit Dóminus » à Chartres, à Strasbourg et à Paris ; « Cognóvi », du Commun, à Nîmes (1937) et à Versailles (1948).
    Avignon (1949) renvoie au propre de France, donc à une messe propre. « Vivit Dóminus » est retenu.
  - Ste Geneviève : Versailles imprime « commemoratióne » là où Chartres et Strasbourg ont « solemnitáte ».
  - « (T. P. Allelúja, allelúja.) » reste entre parenthèses, comme dans les livres : Ste Jeanne d'Arc tombe après le temps pascal en 2027.
  - Confirmés sur Chartres, et déjà dans l'app : S. Remi (p. 50, « Ut in Missali »), S. Denis (« Sapiéntiam Sanctórum »).
  - Ste Thérèse tombe un dimanche en 2027 : `engine/messe/lectures.py` lit aussi les fêtes de France (Is 66, 12-14 ; Mt 18, 1-4).
- **Office absent** (Ste Geneviève, Ste Clotilde, les années où elles ont leur office) : la page du jour et celle du saint le disent.
- **Fêtes personnelles** : celle qui porte le nom du saint de France fêté ce jour ne fait pas une seconde ligne (`sansDoublon`) ; elle
  n'est jamais effacée, et les dates du profil restent.
- **Gardes** : `propre-de-france.test.ts` essaie les 49 jours changés (journée de prière identique et sans conflit, Bréviaire, veilles,
  réglage) ; `tests/e2e/propre-de-france.spec.ts` les écrans.

## Les fêtes et leurs preuves

Pièces d'avant 1955, lues sur l'image : **A** propre d'Avignon, bréviaire, Mame, imprimatur du 12 avril 1949, avec les fascicules
« Officia propria pro Gallia » (archive.org `propre-d-avignon-1948-breviaire`) ; **L** calendrier de Lille, 1950
(`propre-de-lille-1950-breviaire`) ; **R** calendrier de Rouen, 1951 (`propre-de-rouen-1951-breviaire`).
**M** : *La Maison-Dieu*, n° 72, 1962, « Le nouveau Propre de France », qui donne la liste nationale de 1914 à 1961 (texte
numérisé, non vu sur l'image). **M est la seule pièce qui donne la liste entière comme nationale.** Les pièces de 1949-1951
confirment les rangs, et la mention « pro Gallia » ou « in Proprio Galliæ » pour les fêtes marquées ✻.

| Date | Fête | Rang retenu | Avant 1955 | Effet sur l'universel |
|---|---|---|---|---|
| 3 janv. | Ste Geneviève ✻ | double | A, L | nouvelle |
| 15 mai | S. Jean-Baptiste de la Salle | double | R : double majeur, propre au diocèse ; M : double | aucun |
| 30 mai | Ste Jeanne d'Arc ✻, patronne secondaire | 2e classe | A, L, R ; AAS 14 (1922), p. 185-187 | nouvelle |
| 3 juin | Ste Clotilde ✻ | double | A, L, R | nouvelle |
| 19 juil. | S. Vincent de Paul | double majeur | A, L | rang |
| 9 août | S. Jean-Marie Vianney ✻ | double | A, L, R | aucun |
| 15 août | Assomption, patronne principale | 1re classe | A, L, R ; AAS 14 (1922) | titre |
| 25 août | S. Louis ✻ | double majeur | A, L | rang |
| 1er oct. | S. Remi ✻ | double majeur | A, L ; R au 5 octobre | rang |
| 3 oct. | Ste Thérèse de l'Enfant-Jésus ✻, patronne secondaire | 2e classe | A, L, R ; AAS 36 (1944), p. 329-330 | rang |
| 9 oct. | S. Denis et ses compagnons ✻ | double | A, R ; L seul : double majeur | passe devant S. Jean Léonardi |
| 6 nov. | Dédicace de l'église propre | 1re classe, églises consacrées | A, L, R | simple mention |
| 11 nov. | S. Martin | double majeur | A, L | rang |

Écarté : S. Louis de 2e classe (Chartres, 1917-1921), S. Denis double majeur (Lille), et les propres de diocèse.

## Choix confirmés par l'utilisateur (1er janvier 2027 ; chacun se change en un endroit de `propres.py` ou de `_libre`)

1. **Dédicace du 6 novembre** : simple mention, car elle dépend de l'église où l'on est.
2. **Solennités remises au dimanche** : une ligne qui le dit (voir plus bas).
3. **S. Denis** : double.
4. **Ste Jeanne d'Arc en 2027** : lundi 7 juin. Le 30 mai est dans l'octave du Saint-Sacrement ; le premier jour libre est le 5 juin,
   où Marie Reine (2e classe, instituée en 1954) est déjà remise ; le 6 est un dimanche. Choisi en sachant que le passage après Marie
   Reine n'est prouvé par aucun livre.

Preuve de la règle : *Le Foyer paroissial*, Saint-Pierre, n° 161, 15 mai 1937, p. 92, « Calendrier du mois de juin 1937 », vu sur
l'image, porte « 5 samedi, Ste Jeanne d'Arc » ; Pâques tombait aussi le 28 mars. C'est un calendrier paroissial, non un ordo. Le
moteur, privé de Marie Reine, rend ce 5 juin 1937. **Reste une interprétation** : l'ordre entre Marie Reine et Jeanne d'Arc, du même
rang (Rubriques générales, tit. X, n. 7 : la plus digne d'abord). Aucun ordo français de 1954 n'a été trouvé pour le vérifier.

Dates de 2026 à 2031 : 2 juin 2026, 7 juin 2027, 30 mai 2028, 30 mai 2029, 1er juin 2030, 30 mai 2031.

## Indult du 9 avril 1802 (Caprara)

*Moniteur universel*, n° 318, 18 thermidor an X (6 août 1802), p. 1301-1302, latin et français, vu sur l'image (archive.org
`gazettenationale1802panc`). Il réduit les fêtes de précepte à Noël, l'Ascension, l'Assomption et la Toussaint, et remet au dimanche
le plus proche l'Épiphanie, la Fête-Dieu, les saints Pierre et Paul et les patrons de diocèse et de paroisse. Il ordonne aussi la
mémoire de tous les apôtres aux saints Pierre et Paul et de tous les martyrs à saint Étienne, et met la Dédicace de toutes les
églises au dimanche après l'octave de la Toussaint. Les calendriers de 1949-1951 ont pour celle-ci le 6 novembre.

## Solennités remises au dimanche

Une ligne sous le titre du jour (`mentions`, calculée par `solennites()` dans `propres.py`), rien à cocher ; l'office du dimanche ne change pas.

- **Lesquelles** : l'Épiphanie, la Fête-Dieu, les saints Pierre et Paul (indult ci-dessus). Les patrons de diocèse et de paroisse dépendent du lieu.
- **Quel dimanche** : l'indult dit « dominica proxime occurrente », et son texte français « le dimanche le plus proche ». L'usage imprimé est le dimanche
  qui suit : *Le Foyer paroissial*, Saint-Pierre, calendriers de 1936, vus sur l'image : Épiphanie, lundi 6 janvier, solennité le dimanche 12,
  non le 5 ; Fête-Dieu le 14 juin ; saint Pierre le 5 juillet.
- **Quand il n'y a pas de ligne** : la fête tombe un dimanche ; ou ce dimanche est de 1re classe, et la messe de la solennité y est empêchée (*Missale
  Romanum*, Pustet, Ratisbonne, 1939, Additiones, tit. IV, n. 3, p. (28)). De 2026 à 2031 : le Précieux Sang, 1er juillet 2029.
- **Sainte Jeanne d'Arc : le 2e dimanche de mai** (choix de l'utilisateur, 2 janvier 2027). Témoins : Rouen, calendrier de 1951, p. 6 ; *Le Foyer
  paroissial*, 10 mai 1936 et 8 mai 1938, « Solennité nationale ». Écarté : le dimanche dans l'octave de l'Ascension, permis par indult à Chartres
  (1921, p. 3). Pas de ligne si ce dimanche est la Pentecôte (2035). La fête garde son jour et son office.
- **Sainte Thérèse** : dernier dimanche de septembre, à Rouen seulement (p. 10, marqué propre au diocèse). Non retenu.

## S. Denis, 9 octobre (office de Lille, 1950, p. 44-49)

Lille le fait double majeur, l'app double. En 2027, aux vêpres du 8, Ste Brigitte et S. Denis sont donc du même rang, et S. Denis
n'a les vêpres qu'à partir du capitule ; les psaumes sont ceux du vendredi dans les deux cas, et les textes restent ceux du livre.
S. Jean Léonardi, office de l'universel, garde ses mémoires et sa IXe leçon, comme à Lille (`MEMOIRES` dans `breviaire_france.py`).
Un mot s'écarte de Divinum Officium : « instrúctus » (Lille, et Hugueny 1934) pour « instinctus ».

## Suite, par petites PR

1. Office du Bréviaire pour la France, calculé hors ligne : fait pour l'année 2026-2027. L'avertissement et la retenue de
   `propre-de-france.ts` restent pour une fête dont le fichier manquerait.
2. Textes manquants : voir `A_FOURNIR.md`.
