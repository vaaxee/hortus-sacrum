# Mois de saint Joseph (Lefebvre, 1890) : relu en entier sur l'image (30 décembre 2026)

Demande : le recueil de mars portait environ quatre fautes de lecture par page (sondage du 29 décembre). Portée :
`data/recueils/mois-joseph.json`, les 31 jours ; livre : R. P. Alexis Lefebvre, S. J., *Mois de saint Joseph, composé de trois
neuvaines et un triduum*, Paris, Delhomme et Briguet, 1890, archive.org `moisdesaintjosep00lefe`, p. 23 à 375 (PDF 33 à 385).

## Méthode

1. Nouvelle lecture machine à 400 points par pouce (deux Tesseract à réglages différents, votés avec la couche de texte du PDF).
2. **Premier lecteur** : chaque page lue en entier sur l'image, texte mis au net mot à mot.
3. **Second lecteur, indépendant**, sans les notes du premier : chaque page relue en entier contre l'image.
4. Montage par `engine/recueils/relecture/joseph/monter.py`, depuis `texte/Jnn.txt` (repère `[[PPP]]` = page du PDF). Le script vérifie
   que pas une lettre ne change au montage. `mois.py` ne réécrit plus ce recueil.

## Résultat

- **350 pages, toutes lues deux fois.** Entre l'ancien texte et le nouveau, environ 4 600 mots changent sur 72 000.
- **Second regard : une seule faute sur 350 pages** (« paraît » sans son accent, p. 338), corrigée.
- Références bibliques et latin relus sur la page agrandie. Pages du livre portées dans `page` (elles étaient à 0).

## Trois jours recoupés

Le découpage automatique avait manqué trois titres. Le début du 9 (obéissance) était à la fin du 8, celui du 18 (humilité) à la fin du 17,
celui du 24 (pécheurs) à la fin du 23. Les titres des deuxième et troisième neuvaines et du triduum, collés à la fin des jours 9, 18 et 27,
ouvrent maintenant les jours 10, 19 et 28, comme dans le livre. Contrôle mot à mot, jours recoupés réunis : rien de perdu, rien de répété.

Rangs et clés ne changent pas (31 entrées, `J:1` à `J:31`). Une correction faite par l'utilisateur remplace l'entrée entière et reste
prioritaire : s'il avait corrigé le 8, le 17 ou le 23, il y garde son texte, avec le début du jour suivant à la fin ; « Rétablir » donne le
texte relu. Ces recueils n'ont pas de champ `revision` : fichiers en lecture seule, la correction arrive d'elle-même.

## Fautes de l'imprimé

Les coquilles évidentes et les signes tombés sont corrigés ; la forme imprimée est gardée dans `note_interne` de chaque jour, et la liste
complète dans `engine/recueils/relecture/joseph/coquilles.tsv`. Orthographe du temps gardée (« privilége », « piége », « poëte », « Saint-Siége »).

Mots effacés, rétablis d'après les traces et la largeur, vus par les deux lecteurs :

- p. 148 : marge droite coupée au scan, une ou deux lettres par ligne ; « faudrait », « demandait » et la virgule après « lecteur » ne tiennent
  qu'à la largeur.
- p. 163, « reçu de lui » ; p. 254, « injustement » ; p. 268, « richesses de la terre ».
- p. 246, « [au] choix de Dieu », « Il l'a [été] » : entre crochets, il n'en reste qu'une trace.
- p. 356, « dans [le] ciel » : mot omis par l'imprimeur, ajouté entre crochets.

## Douteux, laissé tel quel

- p. 137 : « des divines promesses ; […] d'autre part », un mot court effacé. Aucun autre exemplaire numérisé trouvé : dans `A_FOURNIR.md`.
- p. 45 : le guillemet ouvert à « Pour Joseph mon fils bien-aimé » n'est jamais fermé dans le livre.
- Références qui paraissent fautives dans le livre, gardées : p. 93 Marc. xi, 61 ; p. 165 Sap. vi, 16 ; p. 180 Matth. xvi, 41 ; p. 204 Joan. vii, 44 ;
  p. 226 Is. lxiii, 20 ; p. 247 Eph. iii, 13 ; p. 272 Ps. cxlii, 98 ; p. 309 Ps. xviii, 3, 4 ; p. 346 Luc. ii, 5 ; p. 364 Gen. lxi, 55.

## Pas couvert

Ce qui entoure le mois dans le livre (préface, ouverture p. 9 à 20, recueil de prières p. 377 et suivantes) n'est pas dans l'app.

## Les autres mois, sondage

| Recueil | Pages comparées | Fautes |
|---|---|---|
| Palatin (novembre, années impaires) | 2 | 7 |
| Berlioux (novembre, années paires) | 2 | 0 |
| Précieux Sang (juillet) | 2 | 0 |

Ordre : Marie, Sacré-Cœur, Palatin en entier, puis un échantillon de 10 % de Berlioux et du Précieux Sang.
