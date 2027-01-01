# Récollection du mois (31 déc. 2026)

**État : codé** (branche `claude/recollection-du-mois`, 1er janv. 2027). Choix du § 7 approuvés : 1A, 2A, 3A.

## 1. Décidé par l'utilisateur

- Il choisit le jour du mois ; un ou deux jours ; un exercice différent chaque mois ; rotation déterministe ; il peut changer.
- Cadre commun chaque mois : Chaignon, `L:140` ; seul l'exercice du milieu change.
- Saint Jean Eudes en heures : les heures de sommeil comptent, offertes ensemble avant de dormir ; pause possible.
- Facultatif : rien dans Aujourd'hui sans demande ; rien n'est montré comme manqué. L'âge reste sur l'appareil.

## 2. Tableau

Durée : mots / 120 (`durees.ts`) ; saint Ignace : une heure par exercice (annotations de son livre).

| Mois | Exercice | Textes | Durée | État |
|---|---|---|---|---|
| 1 | Renouveler son baptême | `eudes1905:exercice-pour-le-bapteme`, `:renouveler-la-profession-du-bapteme` | 30 min | présent |
| 2 | Fondement, 1er et 2e exercices | saint Ignace, p. 22 et 60-71 | 2 h | recopié le 1er janv. 2027 |
| 3 | Jésus souffrant, Chemin de la Croix | `liguori1841:jesus-souffrant-*` (7), `:chemin-de-croix` | 1 h 25 | présent |
| 4 | Contemplation pour obtenir l'amour divin | saint Ignace, à partir de la p. 244 | 1 h | recopié le 1er janv. 2027 |
| 5 | Honorer la Mère de Dieu | `bonaventure1846:exercice-du-culte-de-la-sainte-vierge`, `eudes1905:elevations-mysteres-de-la-vierge`, `olier1856:chapelet-grandeurs-de-la-sainte-vierge` | 20 min | présent |
| 6 | Le Cœur de Jésus, vie d'adoration | Gautrelet, p. 29-41 | 20 min | recopié le 1er janv. 2027 |
| 7 | Foi, espérance, amour, adoration, soumission, amour de Jésus-Christ | `bonaventure1846:exercice-*` (6) | 1 h | présent |
| 8 | Chaque année de sa vie unie à celle de Jésus | `eudes1905:reparer-manquements-chapelet-gloire-de-jesus` | 1 h par année | présent |
| 9 | Deux étendards, trois classes | saint Ignace, p. 182-197 | 2 h | recopié le 1er janv. 2027 |
| 10 | Trente-quatre actes d'amour | `eudes1905:exercice-d-amour` | 1 h | présent |
| 11 | Préparation à la mort | `eudes1905:preparation-a-la-mort-01` à `-10` | 1 h 40 | présent |
| 12 | Louange, fin de l'année | `eudes1905:exercice-de-louange`, `:elevations-fin-annee` | 35 min | présent |

## 3. Éditions trouvées

- Saint Ignace, *Exercices spirituels*, annotés par le P. Roothaan, traduits sur l'espagnol par le P. Jennesseaux, 17e éd.,
  Paris, J. de Gigord, 1913 : <https://archive.org/details/exercicesspirit00igna> (page 244 = vue n269). Texte du saint en
  grand corps, notes en petit : ne transcrire que le texte. Autre édition, sans ces notes : Debuchy, Lethielleux,
  1910 (`exercicesspiritu00igna`), utile pour la double lecture seulement (autre traduction).
- Gautrelet, *Le premier vendredi de chaque mois*, Lyon et Paris, Périsse, 1855 (bibliotheque-catholique.com,
  `piete/sacre-coeur/`) : douze méditations, une par mois, et la « Pratique de la retraite du mois ».

## 4. Ce qui est fait

- `app/src/lib/recollection.ts` : le jour (`recollection-jour` : « 15 », ou « 1-6 » pour le premier samedi ; le 31 passe au dernier jour
  du mois), la durée (`recollection-jours`), l'exercice changé pour un seul mois (`recollection-AAAA-MM`). `reponsesDu` en déduit, pour le
  jour, deux réponses : `recollection` (`veille`, `seul`, `premier`, `second`) et `recollection-exercice`. Le programme les lit par
  `Quand.reponses` : ni `journee()`, ni `Quand` n'ont changé ; pas d'ancre nouvelle dans `autour`.
- `programme.json` : `prog:recollection-veille` et `prog:recollection`, `propose_dans: "aujourdhui"` : un encadré en haut d'Aujourd'hui,
  jamais une ligne ; ni rappel, ni avancement, ni jour manqué.
- Cadre : `chaignon:retraite-du-mois`, copie de `L:140` ; `recollection.test.ts` vérifie que les deux textes sont identiques.
- `/recollection` (Profil, « Mes prières ») : jour, un ou deux jours, prochaine date, tableau des douze mois.
- `/recollection/heures` (`recollection-heures.ts`) : une heure par année. Naissance et exercice dans `META_APPAREIL` : ni compte, ni
  copie de sauvegarde ; effacés quand un autre compte s'ouvre sur l'appareil (`META_PERSONNE`). Les années se comptent au jour du
  commencement. Enfance : sept ans, choix de l'app, le livre ne donnant pas de nombre.
- Changer de jour, de durée ou d'exercice ne vaut que pour la suite : la réponse garde celles d'avant (`Reponse.avant`, douze au plus, une
  par jour), et un jour passé garde sa récollection. Une réponse redite sans changement garde sa date. « Effacer mes réponses » ne touche
  pas à la récollection, qui se règle sur sa page.
- Le mécanisme est celui des cases de « Choisir mes prières » (`reponses.ts`, un seul `avant`, pour les deux familles de clés). Aucune case ne
  range la récollection (`DEMANDEES`, `choix.ts`) et aucune ne l'écarte : elle garde son bouton, quel que soit le temps choisi.
- Jour noté « Malade ou en voyage » (`treve.ts`) : l'encadré ne paraît pas, même si l'on affiche plus de prières ce jour-là. Le jour choisi reste.

## 5. Unicité

- Éprouvée pour chaque exercice, chaque jour de 2026-2027 (`unicite-recollection-*.test.ts`).
- Litanies de la bonne mort : la prière du matin en dit une part le lundi, le mercredi et le vendredi, dans une autre traduction. Ces
  jours-là la récollection s'arrête avant elles et le dit ; aux fêtes et au temps pascal, où le matin ne les dit pas, elles restent.
- Novembre : la préparation à la mort de Chaignon cède la place à celle de saint Jean Eudes.

## 6. À savoir

- Au temps pascal et aux fêtes, le programme ne dit pas de prière pour la bonne mort. La récollection garde la sienne : Chaignon la demande
  chaque mois, et l'utilisateur a voulu ce cadre chaque mois (confirmé le 1er janv. 2027). Chaque partie peut se passer.

## 7. Choix approuvés par l'utilisateur

1. Saint Ignace sur trois mois. 2. Novembre : les dix jours du livre réunis en un ou deux jours, dit comme adaptation. 3. Le tableau.
