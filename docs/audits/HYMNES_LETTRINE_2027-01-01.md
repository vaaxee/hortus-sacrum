# Lettres isolées prises pour des titres dans le Bréviaire latin (1er janvier 2027)

Divinum Officium met en rouge, avec la même balise que ses titres, la première lettre de chaque strophe et le « N. » qui tient lieu d'un
nom. `engine/office/breviaire.py` (fonction `titre`) gardait la lettre dans sa ligne si elle touchait le mot suivant (« M » + « ens
jam… »), mais en faisait un titre si une espace la suivait : « O » puis « Crux, ave ». **Corrigé** : une ou deux lettres ne sont jamais un
titre. L'année 2026-2027 est régénérée au même commit de Divinum Officium (`454a86ea`) ; avant la correction, le script redonnait les
fichiers livrés à l'octet près.

**Contrôle** : les 2 912 heures de l'année, comparées avant et après, ont les mêmes mots dans le même ordre ; seule la place de ces lettres
change. Une exception, un reste technique qui n'est pas un mot de l'office, ôté : le nom de mélodie du 18 mai. En tout, 289 endroits. Essais :
`engine/office/test_breviaire.py` et `app/src/lib/office/breviaire.test.ts` refusent tout titre d'une ou deux lettres.

## Strophes d'hymnes (54 endroits, 20 strophes)

Avant : un titre d'une lettre, puis le vers sans elle. Après : le vers entier.

| Avant | Après | Jours |
|---|---|---|
| `### O` / Jesu mi dulcíssime, | O Jesu mi dulcíssime, | 03/01 Laudes |
| `### O` / neque expértes óperæ et labóris, | O neque expértes óperæ et labóris, | 10/01 Matines |
| `### A` / nobis ábigas lúbrica gáudia, | A nobis ábigas lúbrica gáudia, | 30/01 Matines, 30/01 Laudes |
| `### O` / gentis humánæ decus | O gentis humánæ decus | 11/02 Matines |
| `### O` / specus felix, decoráte divæ | O specus felix, decoráte divæ | 11/02 Vêpres |
| `### O` / Crux, ave, spes única, | O Crux, ave, spes única, | 13/03 Vêpres, 14/03 Vêpres, 15/03 Vêpres, 20/03 Vêpres, 21/03 Vêpres, 22/03 Vêpres, 23/03 Vêpres, 24/03 Vêpres, 02/05 Vêpres, 03/05 Vêpres, 13/09 Vêpres |
| `### O` / nimis felix, nimis o beátus, | O nimis felix, nimis o beátus, | 19/03 Laudes |
| `### O` / vera cæli víctima, | O vera cæli víctima, | 03/04 Vêpres, 06/04 Vêpres, 07/04 Vêpres, 08/04 Vêpres, 10/04 Vêpres, 11/04 Vêpres, 17/04 Vêpres, 18/04 Vêpres |
| `### O` / salutáris hóstia, | O salutáris hóstia, | 27/05 Laudes, 28/05 Laudes, 29/05 Laudes, 30/05 Laudes, 31/05 Laudes, 01/06 Laudes, 02/06 Laudes, 03/06 Laudes |
| `### O` / Roma felix, quæ duórum Príncipum | O Roma felix, quæ duórum Príncipum | 28/06 Vêpres, 29/06 Vêpres |
| `### A` / recto instábilis trámite póstmodum | A recto instábilis trámite póstmodum | 30/06 Vêpres, 01/07 Vêpres |
| `### O` / sciéntiæ supérnæ | O sciéntiæ supérnæ | 01/07 Matines |
| `### O` / vera, Christe, cáritas, | O vera, Christe, cáritas, | 21/07 Vêpres |
| `### A` / proditóre tráditus | A proditóre tráditus | 07/10 Matines |
| `### O` / caritátis víctima! | O caritátis víctima! | 14/10 Vêpres, 15/10 Matines, 15/10 Vêpres |
| `### O` / qui negásti némini | O qui negásti némini | 20/10 Matines |
| `### O` / una semper Trínitas, | O una semper Trínitas, | 20/10 Laudes |
| `### O` / Christe, Princeps Pácifer, | O Christe, Princeps Pácifer, | 30/10 Vêpres |
| `### O` / ter beáta cívitas | O ter beáta cívitas | 31/10 Laudes |
| `### O` / sorte nupta próspera, | O sorte nupta próspera, | 08/11 Vêpres, 09/11 Matines, 09/11 Vêpres, 17/11 Vêpres, 18/11 Matines, 18/11 Vêpres |

## « N. » (234 endroits, 5 textes)

| Avant | Après | Endroits |
|---|---|---|
| …atque beáto / `### N.` / et ómnibus Sanctis… | …atque beáto N. et ómnibus Sanctis… (oraison *A cunctis*, deux formes) | 126 |
| ℣. Orémus pro beatíssimo Papa nostro / `### N.` | ℣. Orémus pro beatíssimo Papa nostro N. | 50 |
| ℣. Orémus et pro Antístite nostro / `### N.` | ℣. Orémus et pro Antístite nostro N. | 50 |
| ℣. Orémus pro Pontífice nostro / `### N.` | ℣. Orémus pro Pontífice nostro N. | 4 |
| …fámulo tuo Pontífici nostro / `### N.` / , et dírige… | …fámulo tuo Pontífici nostro N., et dírige… | 4 |

## Nom de mélodie (1 endroit)

18 mai, Matines : `### {` / `:H-JamChristus astra:}v. Jam Christus astra ascénderat,` devient « Jam Christus astra ascénderat, ».

## Français d'Hugueny

Quatorze pièces étaient rangées sous le latin coupé ; elles suivent le latin entier. Aucun mot français ne change, sauf ce que la coupure
avait fait omettre et que le livre imprime, revu sur l'image : les « N… » (p. XL, XLIII, XCIII, XCIV, XCVI, [223]) et, au Samedi de la sainte
Vierge (p. [223]), la fin propre de l'oraison (« afin qu'ayant abattu toute opposition et toute erreur… »), à la place de celle de
l'Ordinaire. Le livre imprime « notre évêque N.. » p. XCIV : gardé tel quel. Les deux moitiés de l'oraison *A cunctis* font une seule pièce.
