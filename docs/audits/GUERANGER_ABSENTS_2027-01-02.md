# Guéranger : les textes qui manquaient (2 janvier 2027)

Branche `claude/gueranger-textes-absents`. Suite de `GUERANGER_JOURS_2027-01-02.md`.

## Ce qui est ajouté
| Tome | Lectures |
| --- | --- |
| II | le saint jour de Noël (premières vêpres, matines, les trois messes, laudes, petites heures, secondes vêpres) |
| VII | les six jours de la semaine de Pâques, le dimanche de Quasimodo |
| VIII | les six jours qui suivent Quasimodo |
| X | la Fête-Dieu, les sept jours de son octave, le Sacré-Cœur |
| XI | le neuvième dimanche après la Pentecôte |

22 lectures, ajoutées **en fin de tome** : aucun rang ne change. Le texte vient de domgueranger.net (Noël) et d'abbe-pivert.com (le reste), exception
nommée des sources ; l'adresse est dans le champ `source`.

Trois reprises : le début du samedi de la 1re semaine de l'Avent (Isaïe VII), la fin de l'hymne et la prière ambrosienne du lundi de la 3e semaine ;
la Dédicace des églises, collée au 8 novembre, a sa lecture, au 9 novembre après celle de la basilique du Latran (dans le livre : dimanche après
l'octave de la Toussaint).

## Contrôle sur le livre
Chaque texte a été comparé **mot à mot** à la lecture automatique du volume imprimé (édition Oudin de 1911, archive.org). 635 écarts relevés ; une
centaine, douteux, vus sur l'image. 74 corrections : `engine/recueils/relecture/gueranger/absents/corrections.tsv`. La transcription :
- perdait des mots : « minuit » (six fois), « François » (deux fois), « midi », « ressuscité »… ;
- suivait parfois une autre édition (« cinq siècles » pour « six siècles », « le Vénérable » pour « le Bienheureux Jean Eudes ») : le livre fait foi ;
- omettait **la messe et les vêpres du Sacré-Cœur** : recopiées des images (t. X, p. 548-561, `sacre_coeur_messe_vepres.txt`). C'est la messe d'avant
  Pie XI (« Il aura pitié de nous »), celle que l'auteur commente ; l'app affiche ailleurs la messe de 1954.

Trois fautes d'impression du livre étaient déjà redressées par la transcription, gardée ici : « bouclier du crime » (latin *fæcibus* : bourbier),
« qui demeura » (« au futur » : demeurera), « en y mêlant se levain » (le levain).

Mise en page seulement : intitulés en capitales remis en minuscules, siècles en chiffres romains, renvois aux pages d'une autre édition ôtés à Noël,
« Bethléhem » écrit comme dans le livre.

## Ce qui manque encore, à dessein
Comme ailleurs dans ces transcriptions : les psaumes et l'Ordinaire de la messe de la Fête-Dieu, les pièces latines (sauf à Noël).

## Ce qui reste
- Environ 80 lectures des tomes XII à XIV gardent des mots abîmés (`GUERANGER_COLONNES_2026-12-30.md`).
- T. IV, Septuagésime : le livre imprime « pourre passer » pour « pour repasser ». Corrigé le 2 janvier 2027 (accord de l'utilisateur).
