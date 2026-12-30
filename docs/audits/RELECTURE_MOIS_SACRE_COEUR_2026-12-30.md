# Mois du Sacré-Cœur (Lefebvre, 1869) : relu en entier sur l'image (30 décembre 2026)

Demande : le recueil de juin portait de nombreuses fautes de lecture, plusieurs jours avaient perdu leur titre ou leur début, et le 23 juin manquait.
Portée : `data/recueils/mois-sacre-coeur.json`, trente jours ; livre : R. P. Alexis Lefebvre, S. J., *Mois du Sacré-Cœur, composé de trois
neuvaines et un triduum*, 1869, archive.org `moisdusacrecoeur00lefe`, p. 9 à 326 (PDF 21 à 338).

## Méthode

La même que pour les mois de saint Joseph et de Marie : nouvelle lecture machine ; un premier lecteur met chaque page au net sur l'image ; un second,
sans ses notes, compare chaque page en entier. Montage par `engine/recueils/relecture/sacre-coeur/monter.py`, depuis `texte/Snn.txt`
(repère `[[PPP]]` = page du PDF ; « > » = vers), qui vérifie que pas une lettre ne change.

L'exemplaire numérisé porte des traits, des parenthèses et des mots à la plume d'un ancien lecteur : ils sont écartés, et le texte imprimé dessous est gardé.

## Résultat

- **313 pages imprimées, toutes lues deux fois.** Environ 5 000 mots changent sur 65 000.
- **Second regard : deux fautes de lecture sur 313 pages** (un alinéa en trop p. 51, un chiffre p. 73) et sept coquilles du livre encore reproduites ; toutes corrigées.
- Le latin de l'acte de charité attribué à saint François-Xavier (jour 8), sur deux colonnes dans le livre, est donné d'un tenant, puis le français.
- Notes de bas de page réunies à la fin du jour ; pages du livre portées dans `page` (elles étaient à 0).

## Le 23 juin, et les jours recoupés

- Le **23** n'avait pas d'entrée : son texte était à la fin du 22. Il est **ajouté à la fin du recueil** (rang 29), pour ne déplacer aucun rang : les
  corrections de l'utilisateur tiennent au rang. La table et les liens « précédente / suivante » suivent les jours du mois
  (`ordreDeLecture`, `app/src/lib/meditations.ts`) : on lit bien 22, 23, 24.
- Presque tout le jour **21** était à la fin du 20.
- Le début des jours **14, 17, 18, 19 et 26** était à la fin de la veille.
- Les pages de titre des neuvaines et du triduum, à la fin des jours 9, 18 et 27, ouvrent maintenant les jours 10, 19 et 28.

Contrôle mot à mot, tous jours réunis : rien de perdu, rien de répété ; seules les notes ont changé de place.
Une correction de l'utilisateur remplace l'entrée entière et reste prioritaire ; « Rétablir » donne le texte relu.

## Fautes de l'imprimé

Coquilles évidentes corrigées, forme imprimée dans `note_interne` et dans `engine/recueils/relecture/sacre-coeur/coquilles.tsv`. La plus forte, p. 142 : le
typographe a interverti le début de deux lignes (« nous révè- / son ses plus intimes sentiments d'amour pour / tère père ») ; le texte porte « nous
révèlent ses plus intimes sentiments d'amour pour son père ». « Révèlent » est déduit du début du mot, du pluriel et du présent de la phrase.

## Douteux, laissé tel quel

- Références qui paraissent fautives dans le livre : p. 34 Hebr. xi, 6 ; p. 36 Joan. viii, I ; 34 ; p. 50 Matth. xxvii, 26 ; p. 57 Apoc. iii, 15 ; p. 75 Jer. xii, 3 ;
  p. 80 Galat. ii, 10 ; p. 115 et 229 Joan. ix ; p. 146 Joan. x, 25 ; p. 227 Marc. v, 29 ; p. 241 Prov. viii, 32 ; p. 278 Philip. ii, 4 ;
  p. 295 Ps. xl, 8 ; p. 303 Ps. cviii, 4 ; p. 324 Luc. xii, 24 et Prov. xxxii, 11.
- Signes effacés ou cachés par la plume, supposés : p. 37, 39, 55, 71, 86, 261, 306. P. 152 : signe absent après « malheureux », laissé absent.
- Deux points au lieu de trois après « ! » ou « ? » (« !.. ») : usage du livre, gardé. P. 249-250 : guillemet ouvert, jamais refermé.

## Pas couvert

L'avant-propos et la seconde partie (« Offices et prières », p. 327 et suivantes) ne sont pas dans l'app.
