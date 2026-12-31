# Questionnaire du début, repensé

Plan du 31 décembre 2026. **Rien n'est codé : l'accord de l'utilisateur sur les maquettes est attendu.** Il prolonge
`PREMIERE_OUVERTURE.md` (parcours, « Vos réponses », `Quand.reponses`), sans second mécanisme.

## 1. Décidé par l'utilisateur

- Première question : le temps donné à la prière, trois niveaux (l'essentiel, un peu plus, tout) ; puis les prières, à cocher.
- Toujours là : prière du matin, Angélus, chapelet, prière du soir. Tout le reste est au choix.
- 1A : les quatre **sans** les prières insérées ; celles-ci forment un seul groupe à cocher.
- 2A : cases déjà cochées selon le niveau ; on peut finir tout de suite.
- 3A : scapulaires, médaille, cordon, baptême, sacrements derrière « Me parler de vous », facultatif, à la fin ; toujours au Profil.
- Mêmes choix au Profil. Rien ne change pour qui a déjà l'app.

En attente : A, une page par groupe, ou B, tout sur une page ; « un peu plus » à 1 h 10 (A) ou 1 h 25 avec saint Michel (B).

## 2. Groupes et durées

Moyennes par jour sur 2026-2027 (`minutesDeLaLigne`, 364 jours, lectures non comptées).

| Choix | Contenu | Minutes | Un peu plus |
|---|---|---|---|
| Les quatre | `praecipua` livrées, sans insertion ni plan | 48,1 | toujours |
| Petites prières | Salve Regina, Laudate, Flèche d'or, scapulaire de bénédiction, agonisants, fins de dizaine, fruits des mystères, âmes du soir, don du jour | + 7,3 | oui |
| Saint Michel ; petite couronne ; Triple Couronne ; Brigitte | une case chacune | + 16 ; 16 ; 15 ; 20 | non |
| Salut aux plaies | `prog:salut-plaies` | + 3 | oui |
| Saint Joseph | `prog:cordon-gloria`, `prog:purete-saint-joseph` | + 2 | non |
| Dévotion du jour | les sept `prog:devotion-*` | + 5,8 | oui |
| Neuvaines et fêtes | neuvaines, triduums, fêtes, et neuvaines du plan (269 jours concernés) | + 5,5 | oui |
| Mois | saint Joseph, mai, Sept Douleurs, Sainte Famille | + 1,1 | non |
| Plusieurs semaines | plan : premiers vendredis, mardis, dimanches… (149 jours) | + 0,7 | non |
| Lectures | une case chacune | à part | Évangile, méditation |

Totaux : 48 min ; 1 h 10 ; 2 h 20. Aujourd'hui, « L'essentiel » garde les insertions et le plan de l'année.

## 3. Mécanisme

1. **Catalogue** `data/programme/choix.json` : groupe, titre, entrées du programme, clés du plan, niveaux qui le cochent. Un essai
   exige que chaque entrée soit dans un seul groupe, ou parmi les quatre, ou réglée par une réponse déjà existante.
2. **Stockage** : une réponse par groupe (`choix:<groupe>` = `oui` / `non`) dans `meta['profil-reponses']`. Déjà synchronisée,
   fusionnée réponse par réponse, et valable seulement à partir de son jour : l'Historique ne bouge pas.
3. **Calcul** : une fonction pure traduit ces réponses en entrées éteintes et en pratiques du plan écartées, avant `journee()`.
   **Sans réponse `choix:*`, elle ne retire rien** : c'est la garantie pour qui a déjà l'app. Rien n'est écrit en masse dans
   `db.programme`.
4. **Priorité** : un réglage fait à la main dans « Régler le programme » l'emporte sur le groupe.
5. **Seuil** : avec des choix, Aujourd'hui montre toute la journée ainsi composée. « Omnia » et ses voisins restent.
6. **« Passer » et « Plus tard »** : les quatre seules, pour une app neuve. Un compte retrouvé garde sa liste.
7. **Entrée livrée plus tard** : elle suit son groupe ; groupe non coché, elle ne paraît pas.

Points à surveiller : une insertion sans hôte devient une ligne (`prog:gertrude-saint-du-jour` suit donc `lec:saint`) ; les
quatre appels qui font la journée (Aujourd'hui, rappels, rappel du soir, Historique) et la fiche imprimée passent par la même
fonction ; le jeûne et l'abstinence restent affichés quels que soient les choix.

## 4. Mouvement

L'arche existante (`ArcheAvancement`) reste à l'écran d'un bout à l'autre et porte un rameau par prière gardée, depuis les
deux pieds ; la croix se pose à la clef quand tout est pris. Une prière touchée montre son œuvre dans l'arche. À la fin,
l'embrasure s'ouvre sur Aujourd'hui (`clip-path`, 850 ms, une fois). Transform, opacité et `clip-path` seulement ; tout est
immédiat avec `prefers-reduced-motion`. À décliner en portique (grecque) et en ogive (française, la nuit). À mesurer sur iPhone.

## 5. Lots, après accord

1. Catalogue, fonction pure, essais : unicité sur l'année pour les trois niveaux et chaque groupe seul ; aucune différence sans réponse.
2. Le parcours (`Ouverture.svelte`, `parcours.ts`), « Me parler de vous », la fin animée.
3. Les mêmes cases dans « Vos réponses ».
4. Playwright (clair, sombre, téléphone, mouvement réduit, clavier) et chaîne `hortus-qa` ; `REPRISE.md` et `PREMIERE_OUVERTURE.md` mis à jour.

`programme.json` n'a pas à changer, ce qui évite les conflits avec les missions 3, 4 et 9.
