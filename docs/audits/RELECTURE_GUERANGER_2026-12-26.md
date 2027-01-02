# Relecture de L'Année liturgique (Guéranger) — 26 décembre 2026

Portée : `data/recueils/gueranger/v01.json` à `v15.json`, 416 lectures, environ 10,1 millions de caractères.
Demande : corriger les fautes de numérisation, sans perdre de texte et sans rien corriger de mémoire.

## État de départ

| Origine | Lectures | Tomes |
|---|---|---|
| Transcription propre (domgueranger.net, abbe-pivert.com) | 206 | surtout t. I à VII, et une partie des autres |
| Lecture automatique brute du scan (Paris et Poitiers, H. Oudin, 1909-1913) | 210, soit 4,95 millions de caractères | t. I, III, IV (7 lectures), puis t. VIII à XV |

Bilan des candidats avant toute correction (deux témoins d'accord contre le texte) :

- transcriptions propres : 805 ;
- lectures brutes, t. VIII à XV : 1 113 mots mal lus et 1 697 mots existants pris pour un autre, sans compter le t. XII
  pour lequel ce premier relevé n'a pas été fait. Le relevé complet, avec notre propre lecture des pages, en a donné bien plus.

Mots inconnus des lexiques (français, latin, noms propres), pour mille :

| Tome | I | VIII | IX | X | XI | XII | XIII | XIV | XV |
|---|---|---|---|---|---|---|---|---|---|
| avant | 21,2 | 29,1 | 26,0 | 21,2 | 23,1 | 26,3 | 24,4 | 35,7 | 34,9 |
| après | 15,8 | 21,1 | 19,1 | 15,3 | 17 | 20,7 | 17,4 | 27,8 | 26,6 |

Une bonne part de ce qui reste est juste (latin rare, noms propres), une autre est encore fautive : voir « Restes ».

## Méthode

1. **Témoins.** Pour chaque tome : d'autres numérisations de la même édition (archive.org), un autre exemplaire
   (canadienfrancais.org), et une lecture Tesseract neuve des pages utiles.
2. **Règle.** Une correction est écrite quand deux lectures indépendantes s'accordent contre notre texte, au même endroit
   (mots voisins identiques). C'est justifié ici parce que les fautes d'une lecture automatique tombent rarement au même
   endroit et sous la même forme dans deux lectures d'exemplaires différents. **Ces corrections n'ont pas été vues une à
   une.** Les cas douteux sont tranchés sur l'image de la page, ou laissés.
3. **Signes.** Les guillemets répétés en tête de ligne (usage de l'imprimeur), les signes de verset et de répons mal
   lus et les signes qui ne sont pas imprimés suivent une règle, pas une vue de chaque cas.
4. **Titres courants et folios** mêlés au texte : ôtés, et tous consignés (`titres_courants_otes.tsv` et les décisions).
5. L'orthographe et les coquilles de l'édition sont gardées.

## Bilan

14 401 décisions, une par ligne, dans `engine/recueils/relecture/gueranger/relecture_26dec/` (13 391 sur les lectures
brutes, 1 010 sur les transcriptions propres), plus 218 titres de lectures.

| Type (lectures brutes) | Nombre |
|---|---|
| mot mal lu, forme inexistante (« lélicieux ») | 4 749 |
| signe de verset, de répons, signe parasite | 2 660 |
| mot existant pris pour un autre (« oui » pour « qui », « lin » pour « fin ») | 1 944 |
| tranché sur l'image ou la page | 1 627 |
| mot hors lexique | 656 |
| débris et titres courants supprimés | 465 |
| mots coupés ou collés | 357 |
| guillemets | 259 |
| mots perdus remis | 247 |
| « æ » et « œ » (« quse » : « quæ ») | 294 |
| chiffres, capitales, chiffres romains, divers | 133 |

Transcriptions propres : 1 010 corrections, dont 683 mots existants pris pour un autre et 98 vues sur l'image. La
Passion du Vendredi saint disait « là ensuite il dit au disciple » pour « Et ensuite » : cinq endroits, vus p. 569-570.

**Texte retrouvé**, lu sur l'image : la page 531 du t. IX (saint Grégoire VII) et un passage p. 524 ; une hymne de sainte
Agnès (t. III, p. 408) ; au t. XIV, les pages 266 à 270 (Notre-Dame des Sept Douleurs : Graduel, *Stabat*, Évangile),
dont une bande manquait à notre scan ; des lignes sautées aux t. VIII, X, XI, XIV et XV.

## Pertes

Chaque tome est comparé avant et après, lettre par lettre, lecture par lecture (`outils/perte.py`). Hors titres
courants, l'écart va de −287 à +648 lettres par tome, sur 50 000 à 660 000. Ce contrôle a montré que ma reprise de la p. 408 du t. III avait fait
tomber les strophes latines de la p. 407 : elles sont remises.

## Taux d'erreur mesuré de mes propres corrections

Échantillons tirés au hasard et comparés à l'image. Seules les corrections retrouvées sur la page comptent.

| Échantillon | Vues | Fautives | Suite |
|---|---|---|---|
| Transcriptions propres (premier lot) | 88 | 0 | |
| Classes à risque, t. III à XIII, premier tirage | environ 82 | 5 (6 %) | les 1 632 corrections de ces classes relues, une vingtaine refaites |
| Après reprise, t. III à XIV | 130 tirées | environ 3 (2 %) | familles cherchées partout, environ 35 refaites |
| Deuxième tirage après reprise | environ 100 | 1 (1 %) | famille cherchée partout |
| T. I et XV, après leur relecture | 78 | 0 | |

Estimation : autour de 1 % de corrections fautives, soit plusieurs dizaines encore présentes. Les tirages sont petits, et
celui des t. I et XV ignore 22 corrections que l'outil n'a pas retrouvées sur la page, souvent dans des lignes
abîmées. Fautes de l'outil trouvées et reprises : petit mot perdu (« de », « ne »), ponctuation perdue avec un appel de
note, lettrine tombée, « xie siècle » devenu « xi siècle », « œ » latin défait.

## Fait et non fait

**Faits** : les quinze tomes ont eu les passes automatiques et leurs contrôles. Les t. II, V, VI et VII ne contiennent
que des transcriptions propres.

**Ce n'est pas une lecture suivie.** Restent, dans les lectures brutes :

- **t. XV** (2 et 8 novembre surtout, puis 9, 22 et 24) : bouts de lignes brouillés, là où notre scan mord sur la marge.
  Notre lecture Tesseract des mêmes pages est bonne : ces passages sont à reprendre en bloc depuis elle, image en main ;
- environ 500 mots où un seul témoin propose mieux (t. VIII et XII : 150 chacun ; XI et XIII : 90 environ ; les autres moins) ;
- 363 signes de verset ou de répons illisibles (« j^. ») et environ 3 100 signes parasites isolés (t. XIV : 773, t. XIII : 604) ;
- colonnes latine et française entremêlées par endroits, lettrines brouillées, appels de note collés ;
- t. XIV, p. 270 : trois mots perdus, repris le 2 janv. 2027 d'abbe-pivert.com (voir `A_FOURNIR.md`) ;
- t. XII : les psaumes des prières communes (p. 41 à 70) ne sont pas dans l'app ; ils n'y étaient pas avant.

## Livraison

Les recueils sont relus à chaque lancement : pas de `revision` à changer. Les textes que l'utilisateur a modifiés sont dans
sa surcouche et ne sont pas touchés. Aucune lecture ajoutée ni retirée, aucune clé changée.
