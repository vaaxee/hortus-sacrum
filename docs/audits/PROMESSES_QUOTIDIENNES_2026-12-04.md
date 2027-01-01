# Promesses attachées à une récitation quotidienne — 4 décembre 2026

Décision de l'utilisateur du 4 déc. 2026 : « parfois il y a des promesses qui valent si les actes sont répétés chaque
jour, prendre cela en compte pour le mettre chaque jour ».

**Audit seul** : ni `programme.json`, ni `indulgences.json`, ni aucun texte ne sont touchés. Branche
`claude/promesses-quotidiennes`. Les propositions du § 4 sont à soumettre à l'utilisateur. **Décisions du 4 déc. et
réalisation (branche `claude/plaies-quotidiennes`) : § 7.**

## 1. Méthode

- **Corpus parcouru** : `data/prieres/sources.json` (496 pièces : champs `usage`, `indulgence`, `corps`, `source`),
  `data/prieres/jardin.json` (62 pièces, blocs `notice` et `rubrique` compris), `data/prieres/indulgences.json`
  (104 fiches), `data/recueils/` (Hamon, Chaignon, Guéranger, mois, visites de S. Alphonse, Bréviaire).
- **Recherche** : toute expression de durée quotidienne (« chaque jour », « tous les jours », « par jour »,
  « quotidien », « journellement », « chaque matin / soir », « pendant un an / trois ans / douze ans », « une année
  entière ») à moins de 300 signes d'une expression de promesse (« promet », « promis », « je ferai », « je viendrai »,
  « recevra », « obtiendra », « délivrer »…), puis lecture de toutes les pièces dont l'`usage` annonce une promesse ou
  une révélation (Gertrude, Mechtilde, Brigitte, sainte Face, saint Michel, Jahenny, Sept-Douleurs). Les rencontres des
  recueils (Guéranger, Hamon, mois) sont des méditations, sans promesse attachée à une pratique quotidienne, sauf la
  bulle sabbatine (Guéranger, t. 13, 16 juillet ; Chaignon, 16 juillet), traitée au § 5.
- **Présence dans l'app** : `journee()` calculée sur l'année liturgique 2026-2027 **comme dans `unicite.test.ts`**
  (`CALENDRIER` 2026-2027, plan importé `PLAN`, profil `{ bapteme: '12-08' }`), soit **364 jours, du 29 nov. 2026 au
  27 nov. 2027** ; on compte les jours où `j.textes` contient l'identifiant, et les entrées qui l'apportent. Fichier de
  test temporaire, non versionné.
- **Titre** : au sens de `docs/audits/PRIERES_OBLIGATOIRES_2026-11-26.md` (indulgence de l'Ench. 1952, prescription,
  promesse attestée) ; il ne s'applique qu'aux lignes `praecipua` et à ce qui s'y insère.
- **Longueurs** en mots du texte livré ; durée estimée à environ 130 mots par minute en prière vocale.

## 2. Tableau des promesses à condition quotidienne, par solidité de la source

| # | Pratique (id) | Promesse (texte exact) et source | Condition | Nature | Jours dans l'app (2026-2027) | Déjà titre ? | Proposition |
|---|---|---|---|---|---|---|---|
| 1 | **Trois *Ave* de sainte Mechtilde** (`gertrude:trois-ave-bonne-mort`) | « Sainte Mechtilde ayant demandé à la sainte Vierge qu'elle voulût bien assister à sa mort, Marie lui répondit : « Soyez assurée que je le ferai, si vous m'adressez tous les jours cette triple salutation. » L. sur la sainte Vierge, c. 10. » — Denis, *Prières de sainte Gertrude*, 11e éd., Paris, Lethielleux, p. 206-208 | **tous les jours**, sans durée ni heure | révélation privée (sainte Mechtilde, *Livre de la grâce spéciale*) ; livre de piété ancien ; pas d'approbation propre de la promesse | **364 / 364** (`prog:chapelet`, ouverture) | **oui** : **Pr**, chapelet n° 5 (audit du 26 nov.) | **rien à faire** |
| 2 | **« Tournez donc vers nous, ô notre Avocate, vos yeux si pleins de miséricorde »** (pratique de sainte Gertrude ; dans le *Salve Regina*, `beringer:salve-regina`) | « Notre-Seigneur enseigna lui-même à sainte Gertrude la pratique d'invoquer tous les jours sa bienheureuse Mère par ces paroles : « Tournez donc vers nous… », et il lui assura qu'elle obtiendrait par là une grande consolation à ses derniers moments. L. 4, c. 53. » — même page de Denis (rubrique finale de `gertrude:trois-ave-bonne-mort`) | **tous les jours** | révélation privée (sainte Gertrude, fête au calendrier de 1954, inscrite au Martyrologe « illustre par le don des révélations ») | **364 / 364** (`prog:salve-regina`, inséré dans la prière du matin) | le *Salve* a déjà un titre : **I** Ench. n° 332 ; la promesse n'est pas comptée à part | **rien à faire** (la promesse est tenue chaque matin) ; on peut la citer dans l'explication du *Salve*, sans rien compter de plus |
| 3 | **Salut adressé à toutes les plaies de Jésus** (`gertrude:salut-plaies`) | « … C'est en ce ravissant état que je t'apparaîtrai à l'heure de la mort, c'est de cette gloire dont tu as revêtu mes plaies, en les saluant, que je couvrirai toutes les souillures de tes péchés et que je les effacerai. J'en userai de même envers tous ceux qui salueront, avec le même amour et la même dévotion, chacune de mes plaies, en récitant cette prière ou une autre semblable. L. 4, c. 35. » ; « Si vous voulez donc remplir ce même nombre de salutations, dites **cinq fois par jour pendant trois ans** cette prière, en ajoutant après ces cinq salutations l'offrande qui suit… L. 4, c. 52. » — Denis, p. 120-122 | **5 fois par jour, 3 ans** (5 466 salutations, une par plaie) ; pas d'heure | révélation privée (sainte Gertrude ; l'offrande, sainte Mechtilde) | **6 / 364** (`prog:devotion-vendredi`, roue `roue:gertrude-5`, un vendredi sur neuf) | **non** (ligne surérogatoire, hors champ des titres) | **à mettre chaque jour** : § 4.1 |
| 4 | **Flèche d'or** (`janvier:fleche-d-or`) | « … qu'il me donna comme une flèche d'or, m'assurant qu'**à chaque fois** que je la dirai je blesserai son Cœur… » (notice de `jardin:la-fleche-d-or`) ; Janvier, *Manuel de l'Archiconfrérie de la Sainte-Face*, 3e éd., Tours, 1895, p. 181, revu d'après les décrets du Saint-Office, approuvé par le card. Meignan : « On dira trois fois cet acte de louange » | promesse **à chaque fois**, non quotidienne ; l'usage du livret est « quot., trois fois » | révélation privée (sœur Marie de Saint-Pierre), dévotion reçue par une archiconfrérie approuvée | **364 / 364**, trois fois le jour (`prog:fleche-d-or` après l'oraison de chaque Angélus : 6 h, 12 h, 18 h) | **oui** : **Pr** et **P**, Angélus n° 2 | **rien à faire** |
| 5 | **Scapulaire de bénédiction et de protection : *Crux ave* et trois salutations à Jésus crucifié** (`jahenny:scapulaire-benediction-protection`) | demande seule dans le corpus : « En portant ce scapulaire on pourra dire 5 ou 7 fois le CRUX AVE et méditer 1 à 3 minutes sur ma Sainte Passion » ; usage « **Chaque jour**, en portant le scapulaire » ; les promesses ne sont **pas** transcrites dans la pièce | chaque jour, en portant le scapulaire | **révélation non approuvée** (Marie-Julie Jahenny, 1878) ; source contemporaine (*La Bonne Nouvelle*, texte fourni par l'utilisateur) ; audit du corpus R5 | **364 / 364** (`prog:scapulaire-jahenny` : *Crux ave* le matin, salutations le soir) | **oui** : **Pr**, soir n° 14 (décision du 26 nov., « révélation non approuvée ») | **rien à faire** |
| 6 | **Chapelet de saint Michel** (`jardin:chapelet-de-saint-michel-archange`) | notice du livret : « … et à ceux qui la réciteraient **chaque jour**, son assistance continuelle et celle des saints Anges durant la vie, et, après la mort, la délivrance du purgatoire pour eux et pour leurs proches. » — **sans source ancienne** (le livret cite la *Raccolta* de 1910 pour le chapelet, pas pour la promesse) | chaque jour | révélation privée (Antonia d'Astonac, 1751) ; **promesse non sourcée** : audit du corpus **R1 (bloquant)**, `A_FOURNIR.md` (« Promesses de saint Michel ») | **59 / 364** (`prog:devotion-mardi` 52 ; neuvaine du plan `plan:neuvaine-a-s-michel` 7) | **non** | **ne pas mettre chaque jour** tant que la promesse n'est pas trouvée dans une édition ancienne : § 4.2 |
| 7 | **Sept Douleurs de Marie : « sept grâces promises »** (`jardin:les-sept-douleurs-de-marie`) | notice du livret : « Selon les révélations de sainte Brigitte de Suède, la très sainte Vierge promet sept grâces à ceux qui l'honorent **chaque jour** en méditant ses douleurs : i. « J'accorderai la paix à leurs familles. » … vii. … » — **sans source** | chaque jour, en méditant ses douleurs (nombre d'*Ave* non dit) | attribuée à sainte Brigitte ; **non retrouvée dans les *Révélations*** : audit du corpus **R2 (bloquant)** | pièce entière : **30 / 364** (`prog:sept-douleurs-septembre`) ; exercice *Vi compatisco* entier (Beringer n° 450, Ench. n° 383) : 56 jours ; neuvaines : 18 jours ; **une douleur au moins avec son *Ave* : 364 / 364** (`prog:don-du-jour` le soir, les autres jours) | **non** (l'exercice entier a le titre **I** n° 383 ; le don du jour est une indulgence « sans compte ») | **rien à changer** : la condition, telle que le livret la donne, est déjà tenue chaque jour ; variante au § 4.3 si une source exige les sept douleurs entières |
| 8 | **Quinze oraisons de sainte Brigitte** (`jardin:les-quinze-oraisons-de-sainte-brigitte`) | promesses **non reproduites** : « le Saint-Office a déclaré que leur origine surnaturelle n'est nullement établie et a demandé qu'on n'en permette plus la publication (monitum du 28 janvier 1954) » (notice du livret) ; usage « quot., pendant une année entière » | un an, chaque jour | promesses **écartées par le Saint-Office** | **364 / 364** (`prog:brigitte`) | **non**, et à ne pas compter | **rien à faire** : les oraisons sont déjà dites chaque jour (méditation de la Passion, SPEC § 11) ; la promesse ne peut pas servir de titre (voir aussi audit du corpus R4) |

Pour mémoire, pratiques **quotidiennes recommandées sans promesse** et déjà dites chaque jour : les trois *Ave* de
saint Alphonse (`beringer:trois-ave-immaculee-conception`, Beringer n° 444 : « pour chaque matin et chaque soir » ;
364 jours, matin et soir, répétition déclarée) ; la Triple Couronne (364 jours) ; le chapelet (364 jours).

## 3. Écartés (promesse sans condition quotidienne, ou hors corpus)

- **Promesse attachée à l'acte, non à sa répétition quotidienne** : *Ave, candidum lilium* et Salutation d'or (Gertrude,
  L. 3, c. 19 : « à celui qui la saluerait ainsi » ; `lefebvre1870:priere-sainte-gertrude-ave-candidum` 2 jours,
  `gertrude:salutation-d-or` 9 jours) ; prières de la messe de Gertrude et Mechtilde (« autant de mes Saints… qu'il
  aura entendu de messes ») ; *Pater* de la Préface ; offrande de la Passion (Gertrude « la répétait assidûment tous les
  jours » dans sa dernière maladie : un exemple, pas une condition) ; promesses de la sainte Face (Janvier, p. 93-94,
  I-VIII : « ceux qui honoreront sa très sainte Face ») ; Sacré-Cœur et Pontevedra (premiers vendredis et samedis :
  mensuels).
- **Promesses du Rosaire** (notice de `jardin:quinze-samedis-du-rosaire`, saint Dominique et Alain de la Roche) : « en
  faveur des personnes dévotes au Rosaire », sans condition quotidienne écrite ; **sans source** (audit du corpus R3).
  Le chapelet est de toute façon dit chaque jour.
- **Sept *Pater* de sainte Brigitte (douze ans)** : **absents du corpus** (aucune pièce, aucune notice). Non cherchés
  hors du dépôt : la décision du 4 déc. ne demande pas de nouveau texte, et ces promesses circulaient dans les mêmes
  feuillets que celles des quinze oraisons, que le monitum de 1954 vise ; à ne chercher que sur demande de
  l'utilisateur.
- **Privilège sabbatin** (scapulaire du Carmel) : la promesse est citée par Guéranger (t. 13, 16 juillet : « je
  descendrai… le samedi qui suivra leur mort ») ; la condition quotidienne (récitation de l'Office de la sainte Vierge,
  ou ce qui la remplace) **n'est pas transcrite** : l'OCR de Chaignon (16 juillet, note) se coupe après « garder la
  chasteté propre de son état ». Pratique qui suppose l'imposition du scapulaire : hors du programme commun. Voir
  `A_FOURNIR.md`.

## 4. Propositions

### 4.1 Salut des plaies de sainte Gertrude chaque jour (recommandé)

- **Où** : à la fin de la page `prog:brigitte` (quinze oraisons, déjà dites chaque jour, `moment: journee`, ordre 60),
  une section `{ "texte": "gertrude:salut-plaies" }` après les oraisons. Même objet (la Passion, les plaies), même
  fin (réparation) ; c'est la règle « intégrer plutôt qu'ajouter » (SPEC § 11.2) : pas de ligne nouvelle.
  Variante : dans la prière du soir, au point `fin`, à côté des trois salutations de Jahenny à Jésus crucifié ; mais
  la prière du soir est une ligne `praecipua`, qui s'allongerait.
- **Rubrique** : la pièce porte elle-même « dites cinq fois par jour… en ajoutant après ces cinq salutations
  l'offrande » : aucun texte à écrire. Si l'on veut une consigne de mise en page, une section `editorial`
  (« *Cinq fois :* ») avant la salutation, en coupant la pièce par ancres (`a` / `de` sur « ### Offrande qui suit les
  cinq salutations. ») ; le texte n'est pas réécrit.
- **Durée ajoutée** : la salutation (40 mots) cinq fois et l'offrande (66 mots), soit ~270 mots : **2 à 3 minutes par
  jour** (`duree` de `prog:brigitte` : 20 → 22 ou 23). La pièce entière, avec le récit (117 mots) et la rubrique
  (42 mots), compte 272 mots ; le récit peut être replié (`notice`) ou retiré par `extrait.retirer`.
- **Unicité** : la pièce est aujourd'hui dans la roue du vendredi (`roue:gertrude-5`, `prog:devotion-vendredi`) : les
  6 vendredis où elle tombe, elle viendrait de deux entrées (garde de `journee()`, test « aucun texte apporté par
  deux entrées »). **Il faut la retirer de `parmi`** (9 → 8 pièces). Effet : la rotation du vendredi change de suite
  (toujours déterministe) ; les autres pièces de la roue y reviennent un peu plus souvent. `gertrude:autre-salut-plaies`
  (autre manière, de sainte Mechtilde) reste dans la roue : texte différent, à confirmer par le test d'inclusion
  (`unicite.test.ts`). Pas de répétition à déclarer.
- **Trois ans** : l'app ne compte pas les années. Si l'utilisateur le veut, une « couronne » (REPRISE, point 8 :
  séries à jours comptés) pourrait suivre les 1 095 jours (5 466 salutations) ; ce n'est pas nécessaire pour dire la
  prière chaque jour.
- **Titre** : la promesse ne compte pas, la ligne n'étant pas obligatoire ; elle peut être citée dans l'explication de
  `prog:brigitte`.

### 4.2 Chapelet de saint Michel : attendre la source

> **Suite du 28 déc. 2026** : la source est trouvée (*Nouveau mois de saint Michel*, Saint-Hyacinthe, 1893, p. 40-41,
> relue sur l'image) et l'utilisateur a demandé le chapelet chaque jour, le matin : `prog:couronne-angelique`, texte de
> Beringer 1925, n° 913, à la place du français du livret ; retiré du mardi ; la neuvaine du plan annote la ligne
> (`docs/REPRISE.md`). Les autres couronnes (chapelet, petite couronne, Triple Couronne) : répartition non décidée, rien
> n'est changé.

La promesse « à ceux qui la réciteraient chaque jour » n'a pas de source ancienne (R1, `A_FOURNIR.md`). Ne rien changer
avant de l'avoir trouvée mot pour mot (*Raccolta* 1910 ou autre). Si elle est trouvée et que l'utilisateur veut le
chapelet chaque jour : une page quotidienne (~735 mots de texte, plus neuf fois *Pater* et trois *Ave* et quatre
*Pater* : **12 à 15 minutes**, à ajouter les quelque 305 jours où il n'est pas dit) ; le retirer de
`prog:devotion-mardi` ; la neuvaine du plan (`plan:neuvaine-a-s-michel`, 7 jours) l'apporte aussi : il faudrait que la
neuvaine ne le redonne pas (sinon garde de `journee()`), ou déclarer la répétition. Coût élevé pour une promesse non
prouvée : **non recommandé aujourd'hui**.

### 4.3 Sept Douleurs : rien à faire ; variante si une source l'exige

Chaque jour de l'année, au moins une douleur de Marie est méditée avec son *Ave* (le don du jour, le soir ; l'exercice
entier le samedi, en septembre et dans les deux neuvaines) : la condition du livret (« l'honorent chaque jour en
méditant ses douleurs ») est remplie. La promesse elle-même reste sans source (R2) et ne doit pas compter.
Si une source ancienne de la promesse (Brigitte) exige les **sept** douleurs chaque jour : remplacer le don du jour par
l'exercice entier *Vi compatisco* (`beringer:coeur-afflige-de-marie`, 456 mots ; il contient les sept dons) : **+3 à
4 minutes par jour** ; retirer alors l'exercice de `prog:devotion-samedi` (doublon), et, en septembre, garder une seule
des deux formes (`jardin:les-sept-douleurs-de-marie` reprend le même exercice : inclusion de fragments à vérifier).

### 4.4 Aucune autre pièce à déplacer

Mechtilde, Gertrude (*Salve*), Flèche d'or, Jahenny et les quinze oraisons sont déjà dites chaque jour (364 / 364).

## 5. Hors du champ strict : indulgences plénières à récitation quotidienne d'un mois

Pas des promesses, mais la même logique (l'acte vaut s'il est répété chaque jour). L'app ne compte que les indulgences
partielles (SPEC § 11) : ces plénières ne sont pas comptées. Données du livret, non revues sur l'image de l'Ench. 1952.
À soumettre à part si l'utilisateur veut étendre la décision.

| Pratique | Condition (livret) | Jours dans l'app | Proposition |
|---|---|---|---|
| Sept offrandes du Précieux Sang (`jardin:les-sept-offrandes-du-precieux-sang`) | plénière « si les offrandes sont faites chaque jour pendant un mois » (livret : Ench. n° 220 ; pas de fiche dans `indulgences.json`) | 5 (vendredis de juillet) | chaque jour de **juillet** (mois du Précieux Sang) : +26 jours, ~3 minutes ; la retirer alors de `prog:devotion-vendredi` |
| Sept Douleurs et Allégresses de saint Joseph (`jardin:les-sept-douleurs-et-les-sept-allegresses-de-saint-joseph`) | plénière « si ces prières sont dites chaque jour pendant un mois » (livret ; fiche : Ench. n° 470, le livret disait 410) | 19, dont 14 en mars | chaque jour de **mars** (mois de saint Joseph) : +17 jours, ~6 minutes ; régler les doublons avec les sept dimanches, la neuvaine du plan et le mercredi |
| Sept Douleurs de Marie, *Iesu mitis* (Triple Couronne), chapelet | plénière si dits chaque jour un mois (n° 383, 227, 395) | septembre 30 / 30 ; 364 ; 364 | déjà dits chaque jour (depuis le 31 déc., *Iesu mitis* se dit une fois à la prière du soir, et non plus par la Triple Couronne) |

## 6. Bilan

- **8 pratiques** à promesse quotidienne trouvées dans le corpus ; **5 déjà dites chaque jour** (Mechtilde, Gertrude par
  le *Salve*, Flèche d'or, Jahenny, quinze oraisons), dont 3 déjà comptées comme titre (Mechtilde, Flèche d'or,
  Jahenny) et 1 qui ne peut pas l'être (Brigitte, monitum de 1954).
- **1 à mettre chaque jour** : le salut des plaies de sainte Gertrude (cinq fois par jour, trois ans), dans la page des
  quinze oraisons ; **+2 à 3 minutes par jour** ; le retirer de la roue du vendredi.
- **2 en attente d'une source** (saint Michel ; sept grâces des Sept Douleurs) : promesses du livret sans édition
  ancienne ; la seconde est déjà tenue chaque jour sous une forme brève.
- Hors corpus : sept *Pater* de sainte Brigitte (absents), privilège sabbatin (condition non transcrite).

## 7. Décisions de l'utilisateur (4 déc. 2026) et réalisation

- **Proposition 3 (§ 4.1), adoptée** : le salut adressé à toutes les plaies de Jésus (`gertrude:salut-plaies`, Denis,
  p. 120-122) revient **chaque jour, cinq fois**. Réalisé dans `data/programme/programme.json` :
  - `prog:brigitte` (`revision` 1 → 2, `duree` 20 → 23) : après les quinze oraisons, une consigne `editorial`
    « *À dire cinq fois par jour (promesse de Notre-Seigneur à sainte Gertrude).* », puis la pièce **entière**
    (`{ "texte": "gertrude:salut-plaies" }`, sans extrait) : récit, rubrique de Denis, salutation et offrande. La
    consigne est de mise en page ; aucun mot n'est ajouté au texte sourcé (`sources.json` inchangé).
  - `prog:devotion-vendredi` (`revision` 5 → 6) : la pièce sort de la roue `roue:gertrude-5` (9 → 8 pièces), pour
    qu'elle ne soit pas dite deux fois le vendredi. Cette roue n'existe **pas** en base (ni dans `seed.ts`, ni dans
    `data/roues.json`) : la liste `parmi` du programme fait seule la rotation, il n'y a rien à migrer.
    `gertrude:autre-salut-plaies` (autre manière, sainte Mechtilde) reste dans la roue ; le test d'unicité (inclusion
    de fragments) passe sur toute l'année.
  - Tests (`journee.test.ts`) : la salutation est dite les **364** jours de l'année 2026-2027, par la seule entrée
    `prog:brigitte`, en dernière section, la consigne juste avant ; la roue du vendredi n'en a plus que 8, sans elle.
    Aucune page de référence mot pour mot (`references/pages-composees.json`) ne couvre `prog:brigitte` : rien à y
    changer.
  - La durée de trois ans n'est pas comptée (pas de couronne à jours comptés) ; la promesse n'est pas un titre.
- **Proposition 6 (chapelet de saint Michel, § 4.2)** : **reste comme aujourd'hui** (dévotion du mardi et neuvaine du
  plan, 59 jours sur 364), en attendant qu'une source ancienne de la promesse soit trouvée (R1, `A_FOURNIR.md`).
