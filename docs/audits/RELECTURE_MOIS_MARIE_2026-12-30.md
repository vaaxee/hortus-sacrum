# Mois de Marie (Lefebvre, 1888) : relu en entier sur l'image (30 décembre 2026)

Demande : le recueil de mai portait environ six fautes de lecture par page, et plusieurs jours avaient perdu leur titre ou leur début.
Portée : `data/recueils/mois-marie.json`, les 31 jours ; livre : R. P. Alexis Lefebvre, S. J., *Mois de Marie, contemplations sur trente
mystères de la vie de la très sainte Vierge*, 1888, archive.org `moisdemarieconte00lefe`, p. 21 à 322 (PDF 31 à 332).

## Méthode

La même que pour le mois de saint Joseph (`RELECTURE_MOIS_JOSEPH_2026-12-30.md`) : nouvelle lecture machine ; un premier lecteur met chaque page au
net sur l'image ; un second, sans ses notes, compare chaque page en entier. Montage par `engine/recueils/relecture/marie/monter.py`,
depuis `texte/Mnn.txt` (repère `[[PPP]]` = page du PDF), qui vérifie que pas une lettre ne change.

## Résultat

- **302 pages, toutes lues deux fois.** Environ 4 200 mots changent sur 64 000.
- **Second regard : deux fautes de lecture sur 302 pages** (p. 45, « plaisirs... » ; p. 68, « familles ») et quatre coquilles du livre encore reproduites ; toutes corrigées.
- Chaque jour commence à son épigraphe, comme dans le livre. Quand le titre du livre a plusieurs lignes (Douleurs de Marie, Fête-Dieu, Ascension,
  Pentecôte), il est gardé entier en tête du jour.
- Les notes de bas de page, mêlées au texte, sont réunies à la fin du jour. Pages du livre portées dans `page` (elles étaient à 0).

## Jours recoupés

Le découpage automatique avait manqué neuf titres :

- le début des jours **4, 6, 13, 14, 17, 18, 19 et 26** (160 à 625 mots) était à la fin de la veille ;
- presque tout le jour **28** (la mort de Marie, 1 875 mots) était au début du 29 : le 28 n'avait que 890 caractères, le 29 plus de 22 000.

Contrôle mot à mot, tous jours réunis : rien de perdu, rien de répété ; seules les notes ont changé de place. Un essai (`meditations.test.ts`) vérifie que
chaque jour de mai a son entrée, qu'il commence à son épigraphe, que celle-ci n'est pas à la fin de la veille, et qu'aucun long alinéa n'est répété.

Rangs et clés inchangés (`J:1` à `J:31`). Une correction de l'utilisateur remplace l'entrée entière et reste prioritaire ; « Rétablir » donne le texte relu.

## Fautes de l'imprimé

Coquilles évidentes corrigées, forme imprimée dans `note_interne` et dans `engine/recueils/relecture/marie/coquilles.tsv`. Orthographe du temps gardée ;
« ae » latin en deux lettres, comme le livre.

## Douteux, laissé tel quel

- Références qui paraissent fautives dans le livre : p. 46 Jer. xxx, 3 ; p. 95 Joan. ix, 10 ; p. 151 Apoc. iii, 25 ; p. 241 Ps. xxxvii, ii ; p. 253 Ps. lxxxiii, 19 ; p. 275 Ps. xiv, 5 ;
  p. 276 Luc. i, 37 ; p. 281 Tim. v, 16 ; p. 310 Ps. lxiv, 10.
- P. 80, « tous ses dons ? » : signe final mutilé. P. 74, « rien de bon : » : signe effacé, « : » supposé.
- P. 214, « le jeune Beerkmans » : imprimé ainsi.
- « crêche » p. 110 et 114, « crèche » ailleurs ; « avant goût » p. 147.

## « Le 30 avril », ouverture du mois (ajouté le 30 décembre 2026, décision du propriétaire)

- P. 13 à 20 du livre (PDF 23 à 30), `texte/M00.txt`, montées par `monter.py`. Transcrit sur l'image, comparé mot à mot à une lecture machine neuve (aucun mot
  ne diffère, hors les fautes de la machine), puis relu en entier une seconde fois sur l'image agrandie. Les deux lectures sont du même lecteur.
- **Au dernier rang du fichier**, clé `J:0` : les 31 rangs et clés déjà livrés ne bougent pas. `ordreDeLecture` le met avant le premier jour, dans la table et dans
  « précédente / suivante ».
- Le 30 avril, il passe en tête de la méditation comme les jours de mai ; ce que le jour propose déjà reste au choix (`recueilDuMois`, `cleDuMois`). Un recueil
  de l'utilisateur affecté à avril garde son trentième jour ; affecté à mai, il remplace le livre, ouverture comprise.
- Usure : p. 13, « soirées » (le « o » presque effacé) ; p. 20, « bénira » (accent mutilé).
- Laissé tel quel : p. 18, « Qui êtes-vous d'abord, mon cher lecteur ! » (point d'exclamation du livre) ; p. 16, « ravis, les emblèmes » (virgule du livre).

## Pas couvert

Le recueil de prières (p. 323 et suivantes) n'est pas dans l'app.
