# La pensée du jour (1er janvier 2027)

Décision de l'utilisateur du 1er janvier 2027 : « La roue : la pensée du jour, avec cet ordre. »

Une seule pensée par jour dans Lecture : l'élément du jour d'**une** série de la roue, son verset (Crampon 1923) et le lien
vers le passage. Ni case, ni compte. La petite rosace mène à `/roue`, où la série entière se déplie. Aucun texte nouveau :
éléments et références viennent de `data/roues.json`, versets de `data/ecriture/`.

## Le calendrier

Un élément par jour, dans l'ordre ; les séries d'une période se suivent, puis recommencent si elle est plus longue.

| Du | Au | Séries |
| --- | --- | --- |
| premier dimanche de l'Avent | 24 décembre | quatre fins dernières |
| 25 décembre | 5 janvier | huit béatitudes, quatre vertus cardinales |
| 6 janvier | veille des Cendres | suite libre |
| mercredi des Cendres | veille de la Passion | prière, jeûne et aumône ; péchés capitaux ; commandements ; œuvres de miséricorde corporelle, puis spirituelle |
| dimanche de la Passion | Samedi saint | sept psaumes de la pénitence |
| Pâques | lundi après le dimanche dans l'octave de l'Ascension | sacrements, apôtres, béatitudes |
| mardi avant la Pentecôte | samedi de l'octave | douze fruits du Saint-Esprit |
| très sainte Trinité | veille de l'Avent | suite libre, depuis le début |

Suite libre : commandements, sacrements, béatitudes, vertus cardinales, miséricorde corporelle, miséricorde spirituelle, apôtres.

Les dates mobiles ne se calculent pas ici : ce sont les jours du temporal que donne le calendrier livré (`tempora`). Hors des
années livrées, la page se passe de pensée.

## Ce qui n'y est pas, et pourquoi

Unicité : une chose dite ailleurs dans la journée n'est pas la pensée du jour. Écartées : sept paroles du Christ (oraisons de
sainte Brigitte), chœurs des Anges (couronne angélique), demandes du Pater, présents des Mages (méditation de l'Épiphanie),
Personnes divines (premier verset du Pater), dons du Saint-Esprit et douleurs de Notre-Dame (don du jour), mystères, plaies,
douleurs de saint Joseph, Symbole, vertus théologales.

`programme/pensee.test.ts` le vérifie contre `journee()` sur les six années livrées, et sur 2026-2027 avec les pratiques
facultatives allumées : ni le verset (français ou latin), ni un psaume de la pénitence, même dans une autre traduction. Le
De profundis du lundi ne rencontre jamais le psaume 129, pensée des deux vendredis de la Passion. Ne sont pas couverts les livres
chargés à part (méditations, Guéranger, messe, Somme, Bréviaire romain). Accepté : six fois en six ans, le verset est dans le
chapitre d'Évangile du jour.

## La roue et ses réglages

- La pensée ne lit pas l'état des roues et n'y écrit rien : une série éteinte peut être la pensée du jour sans s'allumer.
- Un élément renommé par l'utilisateur garde son nom ; une roue absente de l'appareil est lue dans les données livrées.
- `roue:litanies-*`, `roue:gertrude-*` et `lecture-evangiles` ne changent pas. Sur `/roue`, une même série allumée peut
  donner un autre élément que la pensée : la page dit pourquoi (le temps de l'année d'un côté, le compte des jours de l'autre).

Code : `lib/pensee.ts` (règle pure), `lib/design/PenseeDuJour.svelte`. Un long passage est coupé entre deux versets (260 signes),
et le lien dit alors « Lire la suite ».
