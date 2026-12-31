# Récollection du mois (31 déc. 2026)

**État : plan proposé, rien de codé.** L'utilisateur doit approuver le tableau (§ 2) et les choix du § 7.

## 1. Décidé par l'utilisateur

- Il choisit le jour du mois ; un ou deux jours ; un exercice différent chaque mois ; rotation déterministe ; il peut changer.
- Cadre commun chaque mois : Chaignon, `L:140` ; seul l'exercice du milieu change.
- Saint Jean Eudes en heures : les heures de sommeil comptent, offertes ensemble avant de dormir ; pause possible.
- Facultatif : rien dans Aujourd'hui sans demande ; rien n'est montré comme manqué. L'âge reste sur l'appareil.

## 2. Tableau proposé

Durée : mots / 120 (`durees.ts`) ; saint Ignace : une heure par exercice (annotations de son livre).

| Mois | Exercice | Textes | Durée | État |
|---|---|---|---|---|
| 1 | Renouveler son baptême | `eudes1905:exercice-pour-le-bapteme`, `:renouveler-la-profession-du-bapteme` | 30 min | présent |
| 2 | Fondement, 1er et 2e exercices | saint Ignace, p. 22 et 60-71 | 2 h | à transcrire |
| 3 | Jésus souffrant, Chemin de la Croix | `liguori1841:jesus-souffrant-*` (7), `:chemin-de-croix` | 1 h 25 | présent |
| 4 | Contemplation pour obtenir l'amour divin | saint Ignace, à partir de la p. 244 | 1 h | à transcrire |
| 5 | Honorer la Mère de Dieu | `bonaventure1846:exercice-du-culte-de-la-sainte-vierge`, `eudes1905:elevations-mysteres-de-la-vierge`, `olier1856:chapelet-grandeurs-de-la-sainte-vierge` | 20 min | présent |
| 6 | Le Cœur de Jésus, vie d'adoration | Gautrelet, p. 29-41 | 20 min | à transcrire |
| 7 | Foi, espérance, amour, adoration, soumission, amour de Jésus-Christ | `bonaventure1846:exercice-*` (6) | 1 h | présent |
| 8 | Chaque année de sa vie unie à celle de Jésus | `eudes1905:reparer-manquements-chapelet-gloire-de-jesus` | 1 h par année | présent |
| 9 | Deux étendards, trois classes | saint Ignace, p. 182-196 | 2 h | à transcrire |
| 10 | Trente-quatre actes d'amour | `eudes1905:exercice-d-amour` | 1 h | présent |
| 11 | Préparation à la mort | `eudes1905:preparation-a-la-mort-01` à `-10` | 1 h 40 | présent |
| 12 | Louange, fin de l'année | `eudes1905:exercice-de-louange`, `:elevations-fin-annee` | 35 min | présent |

## 3. Éditions trouvées

- Saint Ignace, *Exercices spirituels*, annotés par le P. Roothaan, traduits sur l'espagnol par le P. Jennesseaux, 17e éd.,
  Paris, J. de Gigord, 1913 : <https://archive.org/details/exercicesspirit00igna> (page 244 = vue n286). Texte du saint en
  grand corps, notes en petit : ne transcrire que le texte. Autre édition, sans ces notes : Debuchy, Lethielleux,
  1910 (`exercicesspiritu00igna`), utile pour la double lecture seulement (autre traduction).
- Gautrelet, *Le premier vendredi de chaque mois*, Lyon et Paris, Périsse, 1855 (bibliotheque-catholique.com,
  `piete/sacre-coeur/`) : douze méditations, une par mois, et la « Pratique de la retraite du mois ».

## 4. Modèle (le plus petit prolongement)

- Une entrée `prog:recollection`, absente sans réponse (`Quand.reponses`, `profil-reponses`) ; `journee()` reste seule.
- Textes du mois : `Choix` « quand » par mois, déjà existant. Changer d'exercice : une réponse valable pour ce mois.
- Jour choisi : le type `autour` sait déjà lire une date ou un rang du mois. À ajouter : une ancre dont la valeur vient des
  réponses, avec un ou deux jours, et la veille.
- `L:140` est dans un recueil, non dans `sources.json` : l'entrée doit pouvoir le citer sans recopier le texte.
- Date de naissance : champ facultatif, clé rangée dans `META_APPAREIL` (jamais dans le compte).
- Exercice en heures : page à part (début, nuit, pause) ; l'heure qu'il est n'entre pas dans `journee()`.

## 5. Unicité

- Novembre : la préparation à la mort de Chaignon cède la place à celle de saint Jean Eudes.
- `programme.json` donne déjà un texte de préparation à la mort le premier vendredi (Lefebvre) : à éprouver sur toute l'année,
  pour chaque jour possible du mois.
- Mars : le Chemin de la Croix, si le jour choisi est un vendredi.

## 6. Ordre du travail, après accord

1. Transcrire les neuf textes, contrôle sur l'image. 2. Modèle et essais. 3. Page et réglages. 4. Exercice en heures.
`programme.json` : après les missions 4, 19 et 3.

## 7. Choix ouverts

1. Saint Ignace : **A** trois mois (conseil) ; B un seul mois de deux jours.
2. Novembre : **A** les dix jours du livre réunis en un ou deux jours, dit comme adaptation (conseil) ; B un jour du livre par an.
3. Le tableau : **A** approuvé (conseil) ; B un mois à changer.
