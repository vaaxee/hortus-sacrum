# La barre du bas : « le médaillon du jour »

État au 1er janvier 2027. Modèle B, **choisi par l'utilisateur** le 31 décembre 2026 parmi quatre modèles animés (niche qui
glisse, médaillon, cartouche flottant, signet du missel). Il a aussi décidé : Aujourd'hui au milieu ; appui long pour des
raccourcis ; barre qui s'efface pendant la lecture.

## Ce qui est livré

| Quoi                                 | Où                                                                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------------- |
| La barre, ses gestes, ses raccourcis | `app/src/lib/design/BarreDuBas.svelte` (téléphone ; l'ordinateur garde la table à gauche) |
| Le compte du jour, et les perles     | `app/src/lib/programme/avancee.ts` (fonctions), `app/src/lib/avancee.svelte.ts` (état)    |
| La frise des grandes fêtes           | `habits.css` : `--barre-tete` réserve sa hauteur                                          |
| Essais                               | `programme/avancee.test.ts`, `tests/e2e/barre-du-bas.spec.ts`                             |

- **Ordre** : Lecture, Prières, Aujourd'hui, Dévotions, Calendrier. La table de gauche, sur ordinateur, n'a pas changé.
- **Hauteur** : 75 points sur un iPhone à encoche, contre 104 avant. Les noms descendent dans la zone de l'indicateur
  d'accueil, sans toucher l'indicateur ; les zones à toucher restent au-dessus de 44 points.
- **Perles** : douze, dorées à proportion de la journée. La première l'est dès la première prière, la dernière seulement quand
  tout est dit. C'est le compte du « Bilan du jour » (`decompte`, rang choisi compris), aussi celui du rappel du soir. Rien ne
  dit ce qui manque.
- **Un seul calcul** : Aujourd'hui donne son compte à la barre. Ailleurs, elle ne recompte que si une coche a changé, ou si rien
  ne l'a encore donné (app ouverte sur une autre page).
- **Toucher le médaillon** depuis Aujourd'hui mène à la prochaine prière ; tout dit, ou déjà dessus, en haut de la page.
- **Appui long** (430 ms) : les raccourcis ; on glisse et on lâche, ou on touche. Au clavier : flèche vers le haut, Échap.
- **S'effacer** : seulement sous un geste de la personne. Un défilement voulu par l'app (retour à une ligne) n'y touche pas. Le
  haut du médaillon reste, et la rappelle sans quitter la page.
- **Mouvement réduit** : ni soleil qui se lève, ni menu qui se déplie, ni glissement.

## Pour une nouvelle direction artistique

Rien à écrire : la barre n'emploie que les jetons communs (`--hs-or`, `--hs-lapis`, `--hs-arche-fond`, `--hs-arche-encre`…). Pour
s'en écarter, poser sur `.hs .onglets` les variables `--barre-plaque`, `--barre-sur-plaque` ou `--barre-fond`.
