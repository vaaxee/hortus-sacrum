# Prompt : étude universitaire d'une question dogmatique ou morale devant ses objections

Prompt réutilisable, tiré de l'étude « Le mystère de la Sainte Trinité devant ses objections » (décembre 2026). Remplir les champs entre crochets, puis coller le tout comme premier message. Les outils cités (`invariants.py`, `build.py`, plugin `sources-anciennes`) se trouvent dans `reports/Étude Trinité/` et `research_tools/` de ce dépôt : les réutiliser plutôt que les réécrire.

---

## LE PROMPT

Tu vas réaliser une étude EXTENSIVE, de niveau universitaire, de théologie [dogmatique / morale] scolastique catholique, sur ce sujet :

**Sujet :** [ex. « La transsubstantiation devant ses objections » / « L'indissolubilité du mariage devant ses objections » / « La peine de mort »]
**Thèse défendue :** [la doctrine à défendre, dans sa formulation magistérielle]
**Référence directrice :** [un auteur, par ex. Guérard des Lauriers, Garrigou-Lagrange, Billot, saint Alphonse ; ou « aucune »]
**Lecteur visé :** étudiant en théologie.
**Langue :** français.

Avant de commencer, pose-moi tes questions avec l'outil de questions, en une seule fois, sur les seuls points qui changent le travail : le périmètre des objections, la référence directrice, la longueur, la forme de sortie, et tout choix doctrinal que tu ne peux pas trancher seul. Ensuite, travaille sans t'arrêter : je peux me mettre hors ligne. Envoie le PDF quand tout est vérifié.

### 1. Norme doctrinale et exclusions

- **Norme.** La norme est la doctrine catholique traditionnelle d'avant le IIe concile du Vatican. Ordre des autorités :
  1. le magistère (Denzinger : DS, et DB pour l'ancienne numérotation) ;
  2. l'Écriture et les Pères, lus selon l'Église ;
  3. saint Thomas ;
  4. les grandes écoles (thomistes, scotistes, jésuites), puis les manuels néoscolastiques ;
  5. la référence directrice ;
  6. les adversaires.
- **Exclusions.** La nouvelle théologie est exclue comme source : de Lubac, Rahner, Congar, Chenu, Daniélou, Bouillard, Balthasar, Ratzinger, Schillebeeckx, Küng, Lonergan, et leurs semblables. On ne les mentionne qu'au besoin, comme position que l'auteur de référence critique.
- **Hors sujet.** Pas d'histoire des controverses pour elle-même, pas d'œcuménisme.
- **Adversaires.** Les objections viennent des adversaires réels : hérétiques anciens, sociniens, rationalistes, auteurs musulmans ou juifs, philosophes analytiques, et objecteurs catholiques internes (Auriol, par exemple). Ils sont cités dans leur texte.

### 2. Sources et honnêteté

- **Aucune citation de mémoire.** Chaque citation est recopiée d'un texte réellement lu, avec l'œuvre, le lieu, l'édition, la page et l'URL.
- **Statut de lecture de chaque source :** [L] lu ; [P] partiel ; [I] identifié, non lu ; [A] à obtenir. Ajouter « OCR » et « collationné / non collationné sur l'image » quand c'est le cas.
- **Recherche des sources.** Elle se fait par plusieurs agents en parallèle : archive.org (`ia_find.py`, `ia_get.py`), isidore.co (`isidore_find.py`), Corpus Thomisticum, Logic Museum, augustinus.it, patristica.net, Gallica, JSTOR, revues anciennes (*Divinitas*, *Revue thomiste*, *RSPT*, *Doctor communis*). L'OCR passe par `ocr_pdf.sh` (tesseract fra+lat+ita+deu). Notes de recherche numérotées dans `research_notes/[Sujet] corpus scolastique N/`.
- **Contrôles d'accès.** Ne jamais contourner un contrôle d'accès (pages chiffrées, prêts restreints, paywall). Pour un document restreint, on donne seulement l'URL et le statut [A]. Les textes sous droits restent dans le dossier de travail temporaire, et ne sont cités qu'en extraits.
- **Ne rien inventer.** Une thèse n'est attribuée à un auteur que si son texte la montre. Sinon on écrit « selon X, rapporté par Y ».
- **Ce qui reste à vérifier** est consigné dans l'apparat : les références « à vérifier » et les documents « à obtenir ».

### 3. Plan de l'étude

- **Ch. 0, Introduction doctrinale et méthodologique** :
  - les textes du magistère qui fixent la thèse, chacun situé (date, occasion, adversaire) ;
  - le statut de la thèse (de foi, certaine, commune, probable) ;
  - ce que la raison peut et ne peut pas faire devant elle (pour un mystère : défendre la non-contradiction, jamais démontrer la possibilité) ;
  - la méthode, avec l'échelle des verdicts (§ 4) ;
  - le corpus et ses écoles.
- **Ch. 1 à N** : une famille d'objections par chapitre (en Trinité, 12 familles en 8 chapitres), du plus fondamental au plus particulier, puis les difficultés scripturaires.
- **Ch. N+1** : la doctrine de la référence directrice, sur tout son corpus, sans plafond de longueur. Ses thèses sont aussi intégrées dans chaque chapitre. Elles sont lues dans un sens orthodoxe fixé une fois pour toutes. Les formules irrecevables à la lettre sont signalées avec leur lecture recevable, et les réserves sont dites.
- **Ch. final, Synthèse** :
  - les principes qui répondent ensemble à presque toutes les objections ;
  - un seul tableau des verdicts ;
  - « le résidu », en quatre sortes : mystère strict, questions disputées entre écoles, difficultés d'interprétation, état de la lecture ;
  - la place de la référence directrice ;
  - la conclusion.
- **Appareil** : sigles, apparat (bibliographie par auteur avec statut, références à vérifier, documents à obtenir), index des auteurs, des références (Écriture, DS, Somme) et des notions.
- **Annexe** : les textes intégraux des auteurs seuls, en pièces numérotées T-ch.n, l'original puis la traduction complète. Le corps y renvoie.

### 4. Échelle des verdicts (à reprendre telle quelle)

Chaque réponse à une objection reçoit un verdict, justifié dans le bilan :

- *résout* : la réponse défait l'objection à sa prémisse ;
- *résout au sens probable* : elle la défait dans une doctrine d'école probable, non certaine ;
- *contourne* : elle évite la difficulté sans la dénouer ;
- *déplace* : elle reporte la difficulté sur un autre point ;
- *difficulté résiduelle* : la question reste ouverte.

« Question disputée » est un constat, pas un verdict. Le critère qui sépare *résout* de *contourne* est une *application de l'étude*, dite comme telle.

**Pour un sujet moral**, la même échelle juge si la réponse défait l'objection contre la norme : l'acte intrinsèquement mauvais, le principe de totalité, le double effet, l'objet / la fin / les circonstances. Les autorités ajoutées sont saint Alphonse, Prümmer, Merkelbach, Noldin, Génicot, Vermeersch et les décisions des congrégations romaines. Les notes de certitude morale (certain, probable, plus probable, sûr) sont marquées.

### 5. Chaque objection est exposée comme une leçon

Elle suit cinq temps, marqués par des intertitres en gras en tête de paragraphe, sans nouveau titre numéroté :

1. **L'objection en clair** : en langage simple, puis en forme (majeure, mineure, conclusion), et ce qu'elle atteindrait si elle concluait.
2. **Les notions** : chaque terme d'école défini avant d'être employé, avec un exemple pris du créé, puis ce qui change quand on le dit de Dieu (ou, en morale, de l'acte humain). Jamais plusieurs termes techniques enchaînés sans explication.
3. **Le contexte** : qui objecte et qui répond, quand et pourquoi. Chaque auteur est présenté à sa première apparition (époque, ordre ou école, œuvre principale, position d'ensemble). Chaque document est situé. Seulement des faits sûrs ; en cas de doute, omettre.
4. **Les réponses** : chaque thèse est dite en clair, puis citée, puis glosée : son sens, la marche de l'argument, ce qui est concédé et ce qui est nié (*distinguo*), sa portée, et son rapport avec la réponse précédente.
5. **Le bilan** : ce qui est acquis, ce qui reste, le verdict et sa raison.

**Gloses et extrapolations.** Elles sont voulues et abondantes : conséquences, rapprochements, interprétations, exemples. Une condition absolue : les dire au nom de l'étude (« l'étude en tire… », « si l'on prolonge… »), avec leur degré de certitude, jamais prêtées à l'auteur cité. Une comparaison prise du créé est toujours suivie de sa limite.

### 6. Citations et traductions

- **Ordre.** L'original vient d'abord (latin, grec, allemand…), puis la traduction française, **à chaque fois**, dans le corps, les notes et l'annexe.
- **Citation longue** : en bloc, avec l'original en italique, la ligne `>`, puis « traduction » — Auteur, *Œuvre*, lieu, éd., p. [statut] (Annexe, T-x.y).
- **Citation en ligne** : « original » (« traduction »).
- **Terme technique isolé** : traduit à sa première occurrence dans le chapitre.
- **Choix de traduction.** On reprend une traduction publiée si les notes en ont une. Sinon, on traduit au plus près de la lettre, en marquant « (trad. de l'étude) ». L'original n'est jamais retouché.
- **Constance du vocabulaire.** *essentia* se rend toujours « essence », *suppositum* toujours « suppôt », etc.
- **Couleur.** À la composition, le texte original est imprimé en rouge (classe `orig`, posée automatiquement par `build.py`), la traduction en noir.

### 7. Plume

Une prose française classique « à la Bossuet », sans pastiche ni archaïsme :
- la période (protase / apodose) alterne avec la phrase brève ;
- un mouvement ordonné dans chaque paragraphe ;
- l'antithèse seulement là où la doctrine l'appelle ;
- la propriété des termes, la gravité, des liaisons visibles ;
- aucune inférence ajoutée par un « donc » ou un « car » qui créerait une conséquence absente.

On n'y sacrifie jamais la rigueur scolastique.

### 8. Invariants et contrôle

Il est interdit de modifier les citations, les notes, les renvois (T-, §, DS/DB, Somme), les verdicts, les réserves (*application de l'étude*, « à la lettre », « au sens probable »), les titres, les tableaux, les balises de schéma et les blocs BIBLIO.

Après chaque passe sur un fichier : `python3 outils/invariants.py AVANT.md APRES.md`, qui doit répondre « OK : appareil intact ». Les ajouts sont tolérés (traductions, nouveaux paragraphes) ; les pertes ne le sont pas.

### 9. Ordre de travail (avec agents en parallèle)

1. Questions préalables, puis chartes : CHARTE, STYLE, COMMENTAIRE, PEDAGOGIE.
2. Recherche des sources : agents par corpus, notes numérotées, liens.
3. Lexique de référence (`LEXIQUE_REF.md`) : termes et fiches d'auteurs, avant toute rédaction, pour que les définitions soient les mêmes d'un chapitre à l'autre.
4. Rédaction : un agent par groupe de chapitres, sur un brief commun qui renvoie aux chartes.
5. Annexe : un agent pour les textes intégraux et leurs traductions complètes.
6. Relecture critique (blocages B, items I/R/C/E) et corrections en parallèle.
7. Passes successives, chacune contrôlée par `invariants.py` :
   1. style ;
   2. traductions ;
   3. commentaire ;
   4. pédagogie en cinq temps.
8. Composition : `timeout 900 python3 build/build.py` (HTML, paged.js, Playwright), avec schémas SVG, index, sigles et table de l'annexe.
   - Découper en deux PDF (corps / annexe des textes) avec pypdf.
   - Vérifier toutes les pages du corps sur planches contact (pdftoppm), en relevant les ancres d'index introuvables et les erreurs de console.
9. Commit et push sur la branche de travail après chaque étape. Envoyer les PDF.

### 10. Ce que je veux recevoir

- Le PDF du corps et le PDF de l'annexe, plus la version Markdown.
- Un compte rendu bref de ce qui a été fait et de ce qui reste à vérifier : références incertaines, faits biographiques non sourcés, lectures proposées par l'étude, textes illisibles.
- Puis, si je le demande, une réponse directe à la question : « une seule des objections tient-elle ? »
