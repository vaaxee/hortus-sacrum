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
3. **Catalogue** : `app/src/lib/choix.ts`, seize cases en trois groupes (`CHOIX`, `GROUPES`). Un essai exige que chaque entrée du
   programme soit l'une des quatre, ou dans une seule case, ou demandée par ailleurs (`DEMANDEES`). **Toute entrée ajoutée au
   programme doit donc y trouver sa place** : l'essai la nomme.
4. **Calcul** : `appliquerChoix(reglages, reponses)`, pure, appelée par `journee()` avant la surcouche. « non » éteint les entrées,
   « oui » les passe au premier rang ; `planEcarte` saute les pratiques du plan. **Sans réponse `choix:*`, elle rend les
   réglages tels quels.** Un réglage fait à la main dans « Régler le programme » l'emporte.
5. **« Passer » et « Plus tard »** : `seuil-depart` = `quatre` (app neuve seulement) ; les « non » de l'essentiel sont alors
   sous-entendus (`duDepart`, `reponses.ts`) et jamais écrits. L'ancien `seuil-depart` = `praecipua` garde sa liste.
6. **Écriture** : `choisir.ts` (`choisirNiveau`, `cocher`), pour le parcours comme pour le Profil.
7. **Le temps est aussi une réponse datée** (`choix:temps`) et chaque case garde ce qui valait avant (`avant`, un état par jour,
   douze au plus) : changer de temps ne change aucun jour passé. « Mon année de prière » part de ce qui a été prié ; une prière
   dite puis décochée le même jour y garde son détail (`avecLesPriees`, `annee-priere.ts`).
8. **Deux appareils** : choisir un temps redit toutes les cases, vides comprises, à la même date ; le dernier temps l'emporte donc
   en entier. Un `seuil-depart` = `praecipua` n'est jamais remplacé par `quatre`.
9. **Annonces** : les rappels et les promesses d'Aujourd'hui taisent une pratique du plan écartée
   (`planEcarte`) ; jamais une pratique ajoutée à la main.
10. **Décocher une prière** réglée à la main dans « Régler le programme » l'éteint sans effacer le rang choisi.

## 3. Durées

Moyennes et médianes sur les 364 jours de 2026-2027, lectures non comptées (`minutesDeLaLigne`) :

| Temps       | Moyenne | Médiane | De … à          |
| ----------- | ------- | ------- | --------------- |
| L'essentiel | 48 min  | 48 min  | 47 à 51         |
| Un peu plus | 1 h 13  | 1 h 12  | 62 à 96         |
| Tout        | 2 h 05  | 2 h 04  | 1 h 54 à 2 h 28 |

À la première ouverture (§ 6), « Un peu plus » et « Tout » cochent moins : 1 h 04 et 1 h 42 en moyenne (53 min à 1 h 29, 1 h 31 à 2 h 05).

Les durées montrées sont toujours celles du jour, calculées (`choix-vivants.svelte.ts`), jamais écrites.

## 4. Écrans et mouvement

Bienvenue, temps, trois groupes (« 1 sur 4 » à « 4 sur 4 »), « Votre journée », entrée. L'arche (`ArcheVivante.svelte`) reste
d'un bout à l'autre : un rameau par prière gardée, depuis les deux pieds ; la croix à la clef quand tout est pris ; une prière
touchée y montre son œuvre. À la fin, l'embrasure s'ouvre sur la liste du jour, déjà là dessous (`clip-path`, 850 ms, une fois).
Plein cintre (latine, française), portique à tesselles (grecque). Tout est immédiat avec `prefers-reduced-motion`. À regarder
sur un vrai iPhone : seul Chromium a servi aux essais.

Au Profil : « Mes prières » › « Choisir mes prières » (`/profil/prieres/choisir`, `ChoisirMesPrieres.svelte`), les mêmes lignes
(`ListeDesChoix.svelte`). `/profil#prieres` et `/profil/moi/reponses?temps` y mènent. « Effacer mes réponses » n'y touche pas.

## 5. Essais

`choix.test.ts` (toute l'année, trois temps, chaque case seule, unicité, aucune différence sans réponse), `choisir.test.ts`
(écriture, jours passés, deux appareils), `sync.test.ts`, `rappels.test.ts`, `ouverture/parcours.test.ts`, `e2e/premiere-ouverture`, `premiere-visite`, `vos-reponses`, `regler-rang`.

## 6. Pour tous : ce qu'un nouveau trouve coché (2 janvier 2027, branche `claude/questions-pour-tous`)

L'app était faite pour une personne ; ses goûts se cochaient chez tout le monde. Décidé par l'utilisateur le 1er janvier :

- **À la première ouverture seulement**, « Un peu plus » ne coche plus les Gloria de saint Joseph, le salut aux plaies ni les
  dévotions sur plusieurs semaines ; « Tout » ne coche plus sainte Brigitte, le petit bréviaire ni la Somme (`ECARTES_NEUF`, `choix.ts`).
  Ce sont des « non » écrits au moment où l'on choisit son temps, comme `ECARTES`. Au Profil, un temps coche ce qu'il a toujours
  coché. Un parcours commencé ainsi s'écrit `etape` 1 (`COMMENCE`) : interrompu, il se reprend avec les mêmes règles ; un parcours
  laissé avant cette version, sans étape, garde celles d'avant.
- **« Les petites prières » coupées en deux** : les courantes (`courtes`) et les moins connues (`particulieres` : Flèche d'or, louange de
  sainte Mechtilde, prière de Marie-Julie Jahenny), jamais cochées chez un nouveau. Sans réponse à elle, la seconde **suit** la première
  (`Choix.suit`) : qui avait les deux les garde, qui les avait ôtées aussi, sans qu'aucune réponse soit réécrite. Toucher l'une fixe
  l'autre dans l'état où elle était (`basculer`, `suites`).
- **« En voir d'autres »** (`Choix.derriere`, `ListeDesChoix.svelte`) : les prières plus particulières attendent derrière une ligne, sous
  « Jésus » ou « Les saints ». La ligne dit combien y sont prises : rien de coché ne se cache. Mêmes lignes au Profil.
- **Une seule question sur ce que l'on porte** (`OBJETS`, `parcours.ts`) : « Me parler de vous » passe de six questions à trois. Les clés et
  les valeurs sont celles de « Vos réponses ». Une case n'écrit que « je le porte » ; décocher efface, ou rend la réponse d'avant,
  sans jamais écrire « non ». Un « non » se dit au Profil.

Contrôle : la journée de l'année 2026-2027, calculée avec seize jeux de réponses d'avant, est identique (lignes, lectures et textes) à celle de
`main` (78d9d8a) ; `e2e/premiere-ouverture` (« appareil déjà réglé »), `choix.test.ts` et `choisir.test.ts` gardent cette règle.

## 7. Pour tous : des prières et des appartenances en plus (2 janvier 2027)

Accord de l'utilisateur du 1er janvier. **Rien n'est coché d'avance** ; rien ne change pour qui ne coche rien.

**Mécanisme.** Une case `ajoutee` (`choix.ts`) n'appartient à aucun temps. Son entrée du programme ne vaut que sur la réponse « oui »
(`quand.reponses`, `choix:<id>`). Changer de temps la garde ; décocher efface la réponse. Elle ne compte pas dans la croix de l'arche.

| Case | Place | Règle |
|---|---|---|
| Communion spirituelle (saint Alphonse) | fin du matin | |
| Souvenez-vous ; N.-D. de Lourdes ; pour les prêtres ; pour la France (et sainte Jeanne d'Arc) | fin du chapelet, avant les litanies | |
| Prière d'une mère | fin du chapelet | le samedi |
| Pour votre famille | fin du soir | se tait quand la prière à la Sainte Famille se dit (février, sa fête) |
| Pour vos défunts (De profundis) | soir, après la prière pour les âmes du purgatoire | le lundi, il quitte la dévotion du jour : une seule fois |
| Pour un malade ; sainte Thérèse de l'Enfant Jésus | fin du soir | |
| Saint Antoine | fin du soir | le mardi ; se tait pendant les treize mardis |
| Chemin de la Croix | sa ligne, 24 min | le vendredi ; ni temps pascal, ni Noël, ni grandes fêtes, ni récollection de la Passion |

**« Faites-vous partie de l'une d'elles ? »** (`APPARTENANCES`, `parcours.ts`), quatrième et dernière question de « Me parler de vous »
(il y en avait six avant le § 6) :

- **Apostolat de la prière** : l'offrande du P. Ramière, au matin. Elle prend la place de l'acte d'abandon ou de la recommandation de la
  journée ; l'acte pour gagner les indulgences reste. Le jeudi, en avril et dans l'octave de la Fête-Dieu, où l'on dit un acte de
  communion et non une offrande, elle s'ajoute. Aucune intention du pape régnant.
- **Confrérie du Rosaire, Rosaire vivant** : rien, le chapelet suffit.
- **Tiers-ordre de saint François** : douze Pater, Ave et Gloria (Beringer, t. II, n° 372).
- **Garde d'honneur** : l'offrande de l'Heure de garde.

**Objets** : médaille de saint Benoît, autre scapulaire, médaille-scapulaire, cordon de saint François ou de saint Thomas. Ils ne changent
rien à la journée, et la page le dit.

Essais : `unicite.test.ts` (chaque case seule, puis toutes avec les confréries, toute l'année), `choix.test.ts` (« les prières qu'on ajoute soi-même »).
