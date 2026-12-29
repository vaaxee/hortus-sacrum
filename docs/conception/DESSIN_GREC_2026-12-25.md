# Un dessin propre à la direction grecque : « la pylè » (25 décembre 2026)

Décision de l'utilisateur : parti C, « le manuscrit », choisi parmi trois maquettes (l'icône, le templon, le manuscrit).
Jusqu'ici, la direction grecque reprenait l'arche, la niche et la mise en page latines avec d'autres couleurs. Elle a maintenant
sa propre construction : la page d'un évangéliaire byzantin (Constantinople, v. 1100). La direction latine ne change pas.

## Ce qui est dessiné

| Élément | Latine (inchangée) | Grecque |
| --- | --- | --- |
| Fête du jour | arche en plein cintre, aplat de couleur | **tapis de fleurs** carré autour de l'œuvre ; titre à même la page |
| Tête des pages | titre et fleuron | **pylè** : linteau court au-dessus du titre, palmettes aux angles et aux pieds, lignes de base de cinabre (28 déc. : voir « Reprise ») |
| Moments de la liste | filets et icône de l'heure | bandeau de quatre-feuilles et de losanges ; l'icône de l'heure reste au centre |
| Case | carré, un brin s'y dessine | **losange**, une fleur à quatre pétales s'y ouvre |
| Onglet actif | niche en plein cintre | palmette sur une ligne de cinabre |
| Œuvres, chapelet, cartes de communion | niches cintrées | miniatures carrées à double trait |
| Titres | Cormorant Garamond | **Caudex**, pour les capitales seules ; le bas de casse et l'italique en EB Garamond (28 déc. : voir « Reprise ») |

Les œuvres : les fonds d'or d'abord (voir « Fonds d'or » plus bas). Les motifs sont redessinés d'après ce type d'ornement, non copiés d'une
page précise.

## La couleur du jour

Le titre n'est plus sur un aplat ; la couleur liturgique se voit quatre fois : le **fond du tapis**, le **losange** devant le rang,
le **bandeau** en haut de page, et son **nom** écrit dans le rang. La nuit, deux fonds sont montés pour se détacher de l'outremer :
violet `#57427d`, vert `#2c5a38`. Un trait d'or cerne le tapis sombre ; le noir reste ainsi distinct. Le titre des fêtes de 1re classe
est au cinabre, les autres à l'outremer (encre d'ivoire la nuit).

## Comment c'est fait

- `app/src/lib/design/grecque.css` : tout, sous `:root[data-da='grecque']`. Aucune règle latine n'est touchée.
- `app/src/lib/design/grec/*.svg` : huit motifs (3 ko pour le plus grand), posés en `border-image` « round » : les fleurs restent
  entières à toute largeur, sans calcul ni script.
- Accroches dans les composants : classe `pyle` (Arche), `portique` (en-têtes qui n'ont pas `tete-page`), `chapelet-niche`, bande
  `fleurs` et motif `petales` (Ornement), fleur de la case (Case).
- Caudex : `app/static/polices/caudex-400-normal.woff2`, 18 ko, réduite aux signes latins ; licence OFL dans `OFL.txt`.
  Elle est chargée en grec seulement, et gardée hors ligne avec le reste de l'app.
- À l'impression, ni tapis ni linteau.

## Reprise (28 décembre 2026)

Constat de l'utilisateur : des textes qui débordent, des lettres bizarres, des ornements mal placés, des défauts de symétrie ou de
centrage. Relevé fait sur 33 pages, jour et nuit, à 320, 390 et 1280 px (boîtes englobantes, `scrollWidth`, polices réellement employées,
comparaison de chaque motif avec son reflet). Aucune page ne défilait de côté ; les défauts étaient dans le dessin même.

| Constat mesuré | Cause | Correction |
| --- | --- | --- |
| « a » en alpha dans « Décembre », « Matin », « Mon compte »… | Caudex servait à tout titre, bas de casse compris | Caudex pour les **capitales seules** (`--grec-capitales`) : titres de page (déjà en capitales), nom du mois (mis en capitales), nom de l'app, lettrines. `--hs-titre` et `--hs-accent` valent la police du texte ; la plage de signes de la police s'arrête avant les minuscules |
| Portique de 82 à 740 px de haut, qui enfermait l'image et sa légende ; titre serré, coupé en plein mot à 320 px | le Π était la bordure de l'en-tête entier | **linteau court** : 8 fleurs sur 2 (208 × 52 px), posé au-dessus du titre, toujours de la même taille ; le titre reprend la largeur de la colonne |
| Tapis : fleurs ovales, couleurs qui ne se répondent pas d'un côté à l'autre (5,9 % de points différents du reflet, 14 % au pire) | maille de trois fleurs, qu'un nombre pair de répétitions ne peut pas rendre symétrique | **une fleur par maille** (bleu et vert), une autre aux quatre angles (rouge et bleu) ; largeur du tapis en nombre entier de fleurs |
| Bandes de fleurs coupées à droite, décalées | motif posé depuis le bord gauche | bande **partie du milieu**, sur une fleur, close d'un trait après une fleur entière des deux côtés |
| Bandeau des moments : la barre de droite répétait celle de gauche | même image des deux côtés | la barre de droite est le **reflet** de celle de gauche |
| Laurier, perles, lis, quart de rosace, chérubins : motifs latins restés en grec (mois, accueil, culs-de-lampe) | pas de variante dans `Ornement.svelte` | pendants dessinés pour l'app : quatre-feuilles, perles et losanges, palmette, palmette d'angle, palmette entre deux rinceaux ; les deux chérubins de l'accueil ne sont pas montrés |
| ❧ rendu par une police de l'appareil (vue Semaine) ; de même ✓ et ✦ | signes absents d'EB Garamond et de Manrope | livrés avec les croix (`notosanssymbols2-signes.woff2`, 1 ko) |
| Cul-de-lampe décalé de 13 px (Somme, Écriture) | bloc centré, dessin aligné à gauche | dessin centré |
| À 320 px : « Communion » sous sa vignette, « Indulgences », « Conditions », « Mes intentions » hors de leur cadre ; nom d'onglet qui pousse l'icône | cases trop étroites pour leur mot | les deux cartes se suivent quand elles ne tiennent plus côte à côte ; boutons de la carte resserrés ; icône tenue sur l'axe de l'onglet |

Le linteau, comme le tapis, est redessiné d'après le type d'ornement des évangéliaires, non copié d'une page précise. La couleur du jour,
la case, l'onglet et les miniatures ne changent pas. La direction latine ne reçoit rien : ses motifs sont les mêmes tracés qu'avant.

Seconde lecture, le 29 déc., après la fusion de la solennité graduée (`SOLENNITE_2026-12-28.md`), mêmes pages et mêmes largeurs :

| Constat mesuré | Correction |
| --- | --- |
| Linteau à 62, 70, 114 ou 138 px du haut selon la page ; étiquette et titre écartés de 40 px à Lecture, de 30 ailleurs | tous les en-têtes `.portique` ont la hauteur et les blancs de `.tete-page` |
| Écriture et Somme : au premier et au dernier chapitre, la flèche absente décalait la référence de 22 px | la flèche absente garde sa place (deux directions) |
| La devise de la roue sortait du filet de son médaillon et passait dessus | elle suit l'arc du médaillon, en dedans (deux directions) |
| Bureau : la bande de couleur du jour s'arrêtait à la colonne, sous un bandeau qui va d'un bord à l'autre | elle va jusqu'aux deux bords, sans défilement |
| Bureau : « 0 / 5 » et la note de Spirituel au fer à gauche entre un titre et une œuvre centrés | centrés (deux directions) |
| Les vues du calendrier : Mois à 66 px, Semaine et Année à 50 (à 320 px, l'icône du profil touchait « Année ») | toutes à 66 px |
| « Nord-/est », « 1420-/1430 » coupés dans une légende ; « Hortus / Sacrum » sur deux lignes à 320 px | trait d'union insécable à l'affichage (deux directions) ; nom de l'app un peu réduit sous 360 px |

Au Triduum, un linteau sans œuvre perd lui aussi ses fleurs et ses palmettes. Restent : la carte de communion ouverte déborde de sa boîte
de dialogue sans que rien se voie (rogné), au grec comme au latin ; les capitales V, W, K et X de Caudex ont un empattement recourbé, qui
est le dessin même de la police choisie le 25 déc. (en changer serait un autre choix de titre).

## Trois défauts corrigés (28 déc. 2026, branche `claude/bugs-grec`)

Relevés par l'étude du 28 déc. sur le téléphone ; le parti du 25 déc. n'est pas touché. La « Reprise » ci-dessus, fusionnée après, remplace
le portique par le linteau et garde ces corrections (mot jamais coupé, flèches de la semaine, italique du texte, 8 px d'air au moins).

- **Titre coupé dans un mot.** Le titre du portique portait `overflow-wrap: anywhere`, qui coupe un mot dès que la ligne est à
  l'étroit : à 320 px, la semaine se lisait « DÉCEMB / RE ». C'est `break-word` désormais (un mot ne se coupe que s'il ne tient pas
  seul sur la ligne). Sur la page Semaine, en grec seulement, le titre prend toute la largeur du portique et les deux flèches
  descendent de part et d'autre du temps liturgique (`calendrier/semaine/+page.svelte`) ; elles gardent 44 px.
- **Italique d'une autre main.** Caudex n'a pas d'italique ; la famille « Titre grec » prenait celle de Cormorant, étrangère à la
  page en grec. Elle prend celle du texte, EB Garamond (`polices.css`) : intertitres des prières et des offices, verset de
  l'Introït au calendrier, élément de la roue, dévotions de l'année.
- **Portique au ras du bord.** Les palmettes d'angle débordent le cadre de 19 px et arrivaient à 1 px du bord de l'écran. Le
  portique laisse 14 px à la page (`--grec-air`) : son décor tient à 8 px du bord, à 320 comme à 390 px.

Tests : `app/tests/e2e/dessin-grec.spec.ts`.

## Fonds d'or (26 déc. 2026)

Demande de l'utilisateur : « Chercher plus de fonds d'or », icônes et manuscrits, avant de les réserver au grec.

- **121 œuvres ajoutées** (clé `grecques` d'`illustrations.json`), en plus des 58 fonds d'or déjà livrés, marqués `or`. Sources et
  licences : `docs/notes_sources/illustrations.md`.
- **Choix** : `selonDirection(d, direction)` (`illustrations.ts`). En latin, les données telles quelles : aucune image ne change. En grec, les
  fonds d'or du sujet passent à tour de rôle, avant les œuvres communes ; un sujet qui n'en a pas garde l'œuvre commune. Même date,
  même image. L'image suit la direction dès qu'on la change dans les réglages.
- **Mesuré sur 2026-2027** (Aujourd'hui, 364 jours) :

| | latine | grecque, avec les 58 seuls | grecque, livrée |
|---|---|---|---|
| jours à fond d'or | 74 | 217 | 348 |
| œuvres différentes | 161 | 111 | 158 |
| même œuvre de suite, au plus | 3 jours | 7 jours | 2 jours |

- **Seize jours gardent l'œuvre commune**, faute de fond d'or sûr : saints François Xavier, Thomas de Cantorbéry, Sébastien, Vincent,
  Blaise, Grégoire, Philippe Neri, Louis de Gonzague, Augustin, Côme et Damien, Jérôme, Martin, Clément, saintes Catherine de Sienne
  et Cécile, Notre-Dame du Rosaire.
- **Poids** : 7,6 Mo de petites images de plus dans le téléchargement d'avance (47 Mo en tout), pour les deux directions ; 31 Mo de
  grandes, gardées seulement une fois vues.
- Les tests vérifient chaque année du calendrier : 9 jours sur 10 au moins à fond d'or, 150 œuvres différentes, jamais plus de trois jours de suite la même.
