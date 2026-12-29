# Premiers vendredis et premiers samedis après la série comptée (28 déc. 2026)

**Réalisé le 28 déc. 2026** (branche `claude/premiers-vendredis-samedis`), tel que conçu, avec les choix par défaut du § 7.
Écarts : la clé `plan-dates-2026-12-28` est aussi rangée dans `sync-reglages.ts` (suivi des livraisons) ; une fois la série
passée, `etat()` garde la série comptée et son compte (« 9 sur 9 ») sous la phase `permanente`, et la fiche de la dévotion
la titre « Série comptée » au lieu de « Série en cours » ; `FichePratique.svelte` modifie la règle en place et garde donc
`ensuite` (perdu seulement si l'utilisateur change de genre de règle) ; un test e2e couvre la livraison et les deux jours.

Conception d'origine. Graphe consulté au commit `b3044847` (= `main` du jour).

## 1. Objet

Le plan accepté inscrit un premier vendredi et un premier samedi **chaque mois** de l'année liturgique : comptés tant que
dure la série (« — 3/9 », « — 2/5 »), sans compteur ensuite (« Premier vendredi du mois »). L'app ne garde que la série
comptée : les mois suivants disparaissent de la journée.

Mesuré sur `main` (règle produite par `pratiquesDuPlan`, comparée à `data/calendar`) :

| Pratique | Jours du plan | Jours rendus | Jours perdus |
|---|---|---|---|
| `plan:2026:premier-vendredi-du-mois` | 12 | 9 | 3 sept., 1er oct., 5 nov. 2027 |
| `plan:2026:premier-samedi-du-mois` | 12 | 5 | 1er mai, 5 juin, 3 juil., 7 août, 4 sept., 2 oct., 6 nov. 2027 |
| `plan:2027:premier-vendredi-du-mois` | 13 | 9 | 1er sept., 6 oct., 3 nov., 1er déc. 2028 |
| `plan:2027:premier-samedi-du-mois` | 13 | 5 | 6 mai, 3 juin, 1er juil., 5 août, 2 sept., 7 oct., 4 nov., 2 déc. 2028 |

Ce que l'utilisateur perd ces jours-là : la ligne « Neuf premiers vendredis du mois » avec
`jardin:premiers-vendredis-du-mois` (`programme.json › plan › premier-vendredi-du-mois`), la mention du premier samedi sous
le Chapelet (`annote: prog:chapelet`), la phrase « Pourquoi aujourd'hui ? », la mention dans le rappel du matin, la vue
Semaine et Imprimer › mois. Ne sont **pas** touchés : la prière réparatrice et la rénovation de la Garde d'honneur
(`prog:devotion-vendredi`, règle `Quand`), la neuvaine avant le premier vendredi, la carte de communion (elle relit
`jour.devotions`, `communion.ts:263-267`).

Hors de ce lot : « que faire après les neuf vendredis et les cinq samedis » (recommencer une série, changer de texte).
Le comportement du plan accepté est gardé tel quel : continuer chaque mois, sans compteur.

## 2. Cause

`app/src/lib/plan.ts:36-47` regroupe les libellés par titre, compteur retiré : les douze jours tombent dans un seul groupe.
`plan.ts:83` en tire `{ genre: 'mensuel', rang: 1, jourSemaine, nombre: 9 | 5, debut }`, et `occurrences()`
(`pratiques.ts:74-80`) ne rend alors que `nombre` mois. Les jours sans compteur sont lus puis perdus : le défaut est dans
la **règle**, non dans `journee()`, qui ne fait que demander `occurrenceDu(p, date)` (`journee.ts:281`).

## 3. Existant repris

- `Regle › mensuel` (`types.ts:66`) porte déjà `nombre`, `debut`, `decalage` : on le prolonge d'un champ, pas d'un genre.
- `Occurrence { rang: 0, total: 0 }` signifie déjà « non comptée » ; tous les lecteurs le savent : `journee()` (compteur
  vide), `rappels.ts:119`, `annee.ts:104` (`if (!o.total) continue`), `couronnes.ts:132` (`total > 1`), `communion.ts:260`,
  Imprimer › mois, Historique.
- `programme.json › plan` a déjà le second cas de « Pourquoi » sans rang (« Premier vendredi du mois, en l'honneur du
  Sacré-Cœur. », « Premier samedi du mois, en l'honneur du Cœur immaculé de Marie. ») : `pourquoiDu` y tombe quand le rang
  vaut 0 (`quand.ts:148-151`). Aucun texte à écrire, aucune donnée à changer.
- `datesDuPlan` et `regleAJour` (`seed.ts:362`, `plan.ts:124`) : livraison unique d'une règle corrigée aux pratiques du
  plan jamais modifiées. Repris pour les installations existantes (voir § 4.4).

## 4. Modèle

### 4.1 Un champ de plus sur la règle mensuelle

```ts
| { genre: 'mensuel'; rang: number; jourSemaine: number; nombre?: number; debut?: string; ensuite?: number; decalage?: number }
```

`ensuite` : nombre de mois qui suivent la série comptée, sans compteur. N'a de sens qu'avec `nombre` et `debut`.
Absent ou nul : comportement actuel, à l'octet près.

### 4.2 `occurrences()` (`pratiques.ts`, cas `mensuel`, branche comptée)

Après la boucle des `nombre` mois, `ensuite` mois de plus, avec `ajouter(…, 0, 0)`. Rien d'autre ne change ; la branche
sans compteur (mercredi de saint Joseph, Heure sainte) n'est pas touchée.

### 4.3 `pratiquesDuPlan()` (`plan.ts:82-83`)

`ensuite` = nombre de jours du groupe dont le libellé n'a pas de compteur (`g.jours.filter((x) => !x.suite).length`),
omis s'il vaut 0. Sur 2026-2027 : 3 (vendredi), 7 (samedi) ; sur 2027-2028 : 4 et 8. L'identifiant, le titre et le type ne
changent pas : **même pratique, mêmes coches**.

### 4.4 Installations existantes (`seed.ts`, `plan.ts`)

`importerPlan` n'ajoute que les identifiants absents et ne tourne qu'au premier lancement : sans livraison, le défaut
resterait chez l'utilisateur. Donc :

- `datesDuPlan` : la clé `plan-dates-2026-12-25` devient `plan-dates-2026-12-28`. Le passage est idempotent (`regleAJour`
  rend `null` quand la règle est déjà à jour) : qui a reçu la correction du 25 ne reçoit que `ensuite`.
- `regleAJour` : garde ajoutée pour `mensuel`. La règle livrée n'est prise que si elle ne diffère de la règle en base que
  par `ensuite` (mêmes `rang`, `jourSemaine`, `nombre`, `debut`, `decalage`). Une série recommencée par l'utilisateur
  (`recommencer` change `debut`) ou modifiée (`modifieLe`, `fidele`) reste intacte ; les coches gardent leurs dates.
- Pratique supprimée, masquée ou arrêtée : inchangée (gardes existantes de `regleAJour`).

### 4.5 Lecteurs à ajuster

| Fonction | Défaut sans ajustement | Correction |
|---|---|---|
| `etat()` (`pratiques.ts:144-161`) | les mois sans compteur s'ajoutent à la série : « 9/12 », faux jours manqués, donc fausse alerte « série interrompue » | les séries ne se forment que sur `o.total > 0` ; série achevée et `prochaine` présente : phase `permanente` (la page Dévotions la range déjà dans « à venir ») |
| `regleEnClair()` | la suite n'est pas dite | « …, 9 mois de suite à partir de décembre 2026, puis chaque mois jusqu'en novembre 2027 » |
| `recommencer()` | aucun | `{ ...r, debut }` garde `ensuite` : inchangé |
| `FichePratique.svelte` | à vérifier : le formulaire reconstruit-il la règle sans `ensuite` ? | si oui, le champ est perdu à l'édition : acceptable (modification de l'utilisateur), à noter dans le test |

`journee.ts` n'est **pas** modifié : pas de préséance à écrire dans l'étape 4, `vus` et `cleDuPlan` inchangés.

### 4.6 Variante écartée : une seconde pratique mensuelle sans fin

Le plan d'étude proposait une seconde pratique (`plan:premier-vendredi-du-mois`, `mensuel` sans `nombre`) et une
préséance dans `journee()`. Écartée :

- elle tombe les mêmes jours que la série comptée pendant neuf (ou cinq) mois, puis de nouveau avec la série de l'année
  suivante. `journee()` dédoublerait par `vus`, mais non les six autres lecteurs d'`occurrenceDu` / `occurrences` : rappel
  du matin (« Neuf premiers vendredis 3/9 et Premier vendredi du mois »), vue Semaine, Imprimer › mois, Historique,
  carte de communion, page Dévotions. Il faudrait masquer le doublon à six endroits (CLAUDE.md § 10) ;
- deux pratiques pour un seul acte : deux coches, deux fiches ;
- `importerPlan` ne tournant qu'au premier lancement, il faudrait aussi une livraison dans `seed.ts`.

Avec `ensuite`, chaque jour du plan appartient à une seule pratique et à une seule année liturgique : aucun recouvrement
par construction (le fichier de l'année suivante commence au premier dimanche de l'Avent).

## 5. Tests (écrits d'abord)

| Fichier | Test |
|---|---|
| `plan.test.ts` | vendredi et samedi : `dates(titre)` égale **tous** les jours `vendredi1` / `samedi1` du calendrier, sur 2026-2027 et 2027-2028 (le test actuel ne compare que les libellés à compteur, d'où le défaut resté invisible) ; rang 0 après la série ; identifiants et titres inchangés |
| `plan.test.ts` (`regleAJour`) | règle `mensuel` en base sans `ensuite` → reçoit la règle livrée ; `debut` différent, pratique modifiée, arrêtée ou supprimée → `null` |
| `pratiques.test.ts` | `occurrences` avec `ensuite: 3` : 12 dates, rangs 1 à 9 puis 0 ; sans `ensuite` : inchangé ; `etat()` au 10 sept. 2027, neuf coches : `faites` 9, `manquees` vide, phase `permanente` ; au 10 sept. sans coche après un premier jour coché : pas de jour manqué au-delà du 9e ; `regleEnClair` |
| `journee.test.ts` | pour chaque jour `vendredi1` du calendrier, du 4 déc. 2026 au 5 nov. 2027 puis sur 2027-2028 (`planDe(calendrierDe('2027-2028'))`) : `jardin:premiers-vendredis-du-mois` est dit, une seule ligne ou mention de la pratique ; pour chaque `samedi1` : une annotation et une seule sous `prog:chapelet`, aucune ligne `plan:` de plus ; titre sans compteur après la série |
| `pourquoi.test.ts` | 3 sept. 2027 : « Premier vendredi du mois, en l'honneur du Sacré-Cœur. » ; 1er mai 2027 : la phrase du premier samedi sans rang |
| `donnees-anciennes.test.ts` | `ensuite` négatif, non entier ou sans `debut` : pas d'erreur, pas de boucle |
| existants | `unicite.test.ts` (année entière : `jardin:premiers-vendredis-du-mois` paraît trois jours de plus), `couronnes.test.ts`, `rappels*.test.ts`, `communion.test.ts`, `migration.test.ts`, `composees.test.ts` verts |

Chaîne `hortus-qa` : `check`, `lint`, `test`, `build`. Playwright seulement si `regleEnClair` ou la page Dévotions change
de rendu (clair, sombre, téléphone). Moteur Python non touché : ni `pytest`, ni `compare_2026.py`.

## 6. Lot

Un seul lot, une seule PR (`claude/premiers-vendredis-samedis`).

| Étape | Fichiers | Risque | Dépend de |
|---|---|---|---|
| a. tests rouges | `plan.test.ts`, `pratiques.test.ts`, `journee.test.ts`, `pourquoi.test.ts`, `donnees-anciennes.test.ts` | nul | — |
| b. règle | `app/src/lib/types.ts`, `pratiques.ts` (`occurrences`, `etat`, `regleEnClair`) | moyen : `etat()` sert la page Dévotions et les couronnes | a |
| c. plan | `app/src/lib/plan.ts` (l. 83, `regleAJour`) | faible | b |
| d. livraison | `app/src/lib/seed.ts` (clé de `datesDuPlan`) | moyen : surcouche ; couvert par les gardes de `regleAJour` et son test | c |
| e. documentation | `docs/REPRISE.md` (décision de reprise), ce document passé en « Réalisé » | nul | d |

Risques restants, hors lot :

- la synchronisation porte la règle telle quelle ; un appareil resté à l'ancienne version ignore `ensuite` (il garde le
  défaut, sans rien casser) ;
- le plan de l'année 2027-2028 n'est importé qu'au premier lancement ou par le bouton de la page Dévotions : propriété
  commune à toutes les séries datées, à traiter à part ;
- garde d'unicité : si un jour de septembre à novembre porte déjà `jardin:premiers-vendredis-du-mois` par une autre
  ligne, `journee()` fusionne en annotation (mécanisme existant) ; le test de l'année le dira.

## 7. Questions pour l'utilisateur

| N° | Question | Choix par défaut |
|---|---|---|
| 1 | Après la série, la ligne s'appelle toujours « Neuf premiers vendredis du mois » (sans « 10/9 ») ; la mention sous le Chapelet, « Cinq premiers samedis du mois ». Faut-il le libellé du calendrier (« Premier vendredi du mois ») ? | garder le titre de la pratique : aucun second titre à stocker ; la phrase « Pourquoi aujourd'hui ? » dit déjà « Premier vendredi du mois, en l'honneur du Sacré-Cœur » |
| 2 | Série jamais commencée (aucune coche) : continuer à l'afficher chaque mois après le neuvième ? | oui, comme le plan accepté |
| 3 | Que faire après les neuf vendredis et les cinq samedis (nouvelle série, autre texte) ? | non tranché ici ; le plan de l'année suivante recommence à 1/9 et 1/5 en décembre |
