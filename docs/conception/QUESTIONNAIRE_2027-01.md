# Questionnaire du début, repensé

Conception du 31 décembre 2026, **réalisée le 1er janvier 2027** (branche `claude/questionnaire`). Elle remplace le parcours du
lot 4 de `PREMIERE_OUVERTURE.md` et s'appuie sur le même socle (« Vos réponses », `Quand.reponses`), sans second mécanisme.
`programme.json` n'est pas touché.

## 1. Décidé par l'utilisateur

- Première question : le temps donné à la prière, trois niveaux (l'essentiel, un peu plus, tout) ; puis les prières, à cocher.
- Toujours là : prière du matin, Angélus, chapelet, prière du soir. Tout le reste est au choix.
- Les quatre **sans** les prières insérées ; celles-ci forment une seule case, « Les petites prières ».
- Cases déjà cochées selon le niveau ; on peut finir tout de suite (« Garder ainsi »).
- Scapulaires, médaille, cordon, baptême, sacrements derrière « Me parler de vous », facultatif, à la fin ; toujours au Profil.
- Une page par groupe. « Un peu plus » suit les rangs, à 1 h 10 environ.
- Mêmes choix au Profil. Rien ne change pour qui a déjà l'app.

## 2. Mécanisme

1. **Le temps est un rang habituel** (`seuil-habituel`) : `praecipua`, `pia`, `supererogatoria`. Les rangs livrés (PR #320) cochent
   donc les cases ; aucun second classement.
2. **Une case ne note que son écart avec le temps** : réponse `choix:<id>` = `oui` / `non` dans `meta['profil-reponses']`
   (synchronisée, fusionnée réponse par réponse, valable à partir de son jour : l'Historique ne bouge pas). Ce que les rangs
   ne savent pas dire (prières insérées, lectures, plan de l'année) s'écrit « non » au premier ou au deuxième temps (`ECARTES`).
3. **Catalogue** : `app/src/lib/choix.ts`, quinze cases en trois groupes (`CHOIX`, `GROUPES`). Un essai exige que chaque entrée du
   programme soit l'une des quatre, ou dans une seule case, ou demandée par ailleurs (`DEMANDEES`). **Toute entrée ajoutée au
   programme doit donc y trouver sa place** : l'essai la nomme.
4. **Calcul** : `appliquerChoix(reglages, reponses)`, pure, appelée par `journee()` avant la surcouche. « non » éteint les entrées,
   « oui » les passe au premier rang ; `planEcarte` saute les pratiques du plan. **Sans réponse `choix:*`, elle rend les
   réglages tels quels.** Un réglage fait à la main dans « Régler le programme » l'emporte.
5. **« Passer » et « Plus tard »** : `seuil-depart` = `quatre` (app neuve seulement) ; les « non » de l'essentiel sont alors
   sous-entendus (`duDepart`, `reponses.ts`) et jamais écrits. L'ancien `seuil-depart` = `praecipua` garde sa liste.
6. **Écriture** : `choisir.ts` (`choisirNiveau`, `cocher`), pour le parcours comme pour le Profil.
7. **Le temps est aussi une réponse datée** (`choix:temps`) et chaque case garde ce qui valait avant (`avant`, un état par jour,
   douze au plus). `seuilVecu(profil, date)` rend le rang d'un jour passé ; l'Historique ne compte que les lignes de ce rang, plus
   celles dites quand même. **Changer de temps ne change aucun jour passé, et rien de laissé n'y paraît manqué.** Un jour allégé
   reste allégé ; « Tout afficher » n'engage à rien. Sans temps choisi, qui avait déjà l'app garde son Historique d'avant.
8. **Deux appareils** : choisir un temps redit les quinze cases, vides comprises, à la même date ; le dernier temps l'emporte donc
   en entier. Un `seuil-depart` = `praecipua` n'est jamais remplacé par `quatre`.
9. **Annonces** : les rappels, les promesses d'Aujourd'hui et « Pratiques et séries » taisent une pratique du plan écartée
   (`planEcarte`) ; jamais une pratique ajoutée à la main.
10. **Décocher une prière** réglée à la main dans « Régler le programme » l'éteint sans effacer le rang choisi.

## 3. Durées

Moyennes et médianes sur les 364 jours de 2026-2027, lectures non comptées (`minutesDeLaLigne`) :

| Temps       | Moyenne | Médiane | De … à          |
| ----------- | ------- | ------- | --------------- |
| L'essentiel | 48 min  | 48 min  | 47 à 51         |
| Un peu plus | 1 h 13  | 1 h 12  | 62 à 96         |
| Tout        | 2 h 05  | 2 h 04  | 1 h 54 à 2 h 28 |

Les durées montrées sont toujours celles du jour, calculées (`choix-vivants.svelte.ts`), jamais écrites.

## 4. Écrans et mouvement

Bienvenue, temps, trois groupes (« 1 sur 4 » à « 4 sur 4 »), « Votre journée », entrée. L'arche (`ArcheVivante.svelte`) reste
d'un bout à l'autre : un rameau par prière gardée, depuis les deux pieds ; la croix à la clef quand tout est pris ; une prière
touchée y montre son œuvre. À la fin, l'embrasure s'ouvre sur la liste du jour, déjà là dessous (`clip-path`, 850 ms, une fois).
Plein cintre (latine, française), portique à tesselles (grecque). Tout est immédiat avec `prefers-reduced-motion`. À regarder
sur un vrai iPhone : seul Chromium a servi aux essais.

Au Profil : `ChoisirMesPrieres.svelte` (`#prieres`), les mêmes lignes (`ListeDesChoix.svelte`). « Effacer mes réponses » n'y
touche pas.

## 5. Essais

`choix.test.ts` (toute l'année, trois temps, chaque case seule, unicité, aucune différence sans réponse), `choisir.test.ts`
(écriture, jours passés, deux appareils), `sync.test.ts`, `rappels.test.ts`, `ouverture/parcours.test.ts`, `e2e/premiere-ouverture`, `premiere-visite`, `vos-reponses`, `regler-rang`.
