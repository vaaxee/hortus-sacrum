# Guéranger : chaque jour sa lecture (2 janvier 2027)

Branche `claude/gueranger-jours-propres`.

## Le défaut
Le découpage automatique de *L'Année liturgique* n'avait pas reconnu certains intitulés. La lecture du jour suivant restait alors dans la même
entrée. Rien n'était perdu, mais au 2 février l'app n'ouvrait pas la Chandeleur, ni saint Laurent au 10 août, ni saint Martin au 11 novembre.

## Ce qui est fait
- **113 lectures séparées**, à l'intitulé du livre. Liste : `engine/recueils/relecture/gueranger/jours_separes.tsv` (tome, entrée d'origine, clé,
  titre, intitulé ôté du texte).
- Elles sont **ajoutées en fin de tome** : aucun rang ne change, donc aucune correction faite par l'utilisateur ne se déplace.
- Notes de bas de page : chacune suit le jour de sa page (pages retrouvées sur une lecture automatique neuve).
- Au t. I, quatre morceaux étaient donnés deux fois, sous deux jours voisins : gardés une fois, dans la version qui porte le latin.
- Contrôle par suites de six mots : tout le texte d'avant se retrouve après, sauf les intitulés, ces répétitions et les ajouts modernes ci-dessous.
- Trois initiales ornées perdues, rendues d'après l'image : « CE Dimanche » (t. XI, 11e dimanche), « « AUTREFOIS » (saint Laurent), « C'EST »
  (saint Louis).

## Ajouts modernes ôtés
Les transcriptions recopiées (domgueranger.net, abbe-pivert.com) portaient cinq notes de leur éditeur, qui ne sont pas de Dom Guéranger : deux sur
les changements de Pie XII à Pâques, une sur l'octave de l'Ascension « supprimée », deux sur des textes non repris. Ôtées, avec « Haut de page » (neuf
fois) et 83 appels « [1] » qui ne menaient à rien.

## Dates de 1954 (le livre suit le calendrier de 1911)
| Lecture | Dans le livre | Dans l'app |
| --- | --- | --- |
| Saint Tite | premier jour libre après le 13 janvier | 6 février |
| Patronage de saint Joseph | 3e dimanche après Pâques | ce dimanche, et le mercredi de la fête (2e semaine après Pâques) |
| Précieux Sang | 1er dimanche de juillet | 1er juillet |
| Saint Joachim ; saint Hyacinthe | dimanche dans l'octave ; 16 août | 16 août ; 17 août |
| Saint Nom de Marie | dimanche dans l'octave de la Nativité | 12 septembre |
| Sept Douleurs | 3e dimanche de septembre | 15 septembre |
| Très Saint Rosaire | 1er dimanche d'octobre | 7 octobre |

Le samedi avant la Septuagésime (« Suspension de l'Alleluia ») n'a pas de code au calendrier : sa lecture suit celle du dimanche, sous son titre.

## Ce qui reste
- **Textes du livre encore absents de l'app**, jamais découpés ou perdus à la lecture automatique : le jour de Noël (t. II), la semaine de Pâques et le
  dimanche de Quasimodo (t. VII), la Fête-Dieu, son octave et le Sacré-Cœur (t. X), les 2e et 9e dimanches après la Pentecôte. À relire sur l'image.
- T. I, samedi de la première semaine de l'Avent : le début manque (la lecture commence au français de l'hymne).
- T. XV : la fête de la Dédicace des églises (dimanche après l'octave de la Toussaint) reste à la suite du 8 novembre.
- Saint Laurent et saint Louis gardent des mots abîmés par la lecture automatique (voir `GUERANGER_COLONNES_2026-12-30.md`).
