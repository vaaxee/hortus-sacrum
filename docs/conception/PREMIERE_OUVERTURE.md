# Première ouverture : questionnaire, « Vos réponses », effets sur « Aujourd'hui »

Plan du 27 décembre 2026, relu et corrigé le même jour contre `main` et le texte des livres (corrections au § 7). Il fait
foi pour les lots à venir. **Réserve sur les textes** : les citations du plan viennent de l'OCR d'archive.org ; celles du lot 3
ont été relues sur l'image (§ 9), les autres restent à relire avant d'entrer dans `data/`. Les décisions de l'utilisateur
(§ 8) priment sur le reste du plan.

**Depuis le 1er janvier 2027, le parcours lui-même (lot 4) et la question du temps sont ceux de `QUESTIONNAIRE_2027-01.md`** : le
temps, les prières à cocher, puis « Me parler de vous ». Le socle décrit ici (réponses, `Quand.reponses`, dates) ne change pas.

## État (27 déc. 2026, branche `claude/reponses-socle`)

Lots 1 et 2 du § 4.6 réalisés (PR #254). Lot 3 réalisé (branche `claude/reponses-textes`). Lot 4 réalisé (branche
`claude/premiere-ouverture`, partie de la précédente). Les lots 5 à 7 restent à faire.

### Lot 1, socle (aucun changement visible)

- **Une clé de plus dans `Quand`** : `reponses` (`app/src/lib/programme/types.ts`, évaluée par `vaut()` dans `quand.ts`),
  sur le modèle d'`examen_actif`. Sans réponse à une clé, la condition n'est jamais vraie. Pas de second système de règles.
- **Stockage** : `meta['profil-reponses']` (`app/src/lib/reponses.ts`), `{ date, vu, etape, reponses: { cle: { v, le } } }`,
  rangé dans `META_DU_COMPTE` (collection « reglages »). Ni table, ni migration Dexie. Une réponse effacée garde sa date
  avec une valeur vide, pour l'emporter sur une plus ancienne venue d'un autre appareil.
- **Fusion** : réponse par réponse, la plus récente (`le`) l'emporte (`fusionnerReponses`), à la première connexion et à
  chaque rencontre d'une écriture locale en attente avec celle du compte (`sync.ts`).
- **Contexte** : `Contexte.reponses` est fourni aux quatre appels de l'app : `vivant.svelte.ts`, `rappels.ts` (heures
  fixes et reste du jour), Historique. `scripts/ordo.ts` reste sans réponses : c'est le programme commun.
- **Une réponse ne vaut qu'à partir de son jour** (`reponsesDu(profil, date)`) : l'Historique, et Aujourd'hui ouvert sur
  un jour passé, recalculent les jours d'avant sans elle ; aucune ligne « manquée » après coup. Limite : changer une
  réponse efface l'ancienne ; les jours d'entre les deux se recalculent comme sans réponse.
- **Deux oublis corrigés au passage** : les rappels à heure fixe et l'Historique reçoivent maintenant les dates du profil
  (et l'examen en cours pour les rappels), comme Aujourd'hui.
- **Rang affiché** : `seuil-habituel` (`LOCAL_DU_COMPTE`, `app/src/lib/seuil.ts`), repli de `seuil:<date>`, lu par
  Aujourd'hui, le rappel du soir et les rappels à heure fixe (une ligne cachée ne sonne plus).
- **Surcouche** : `ReglageProgramme.rang`, facultatif, lu par `appliquerReglages` (« l'essentiel et ce que je choisis »).
- **Tests** (`app/src/lib/programme/reponses.test.ts`) : sans réponse, chaque jour de 2026-2027 est celui du programme
  privé de toute condition `reponses` ; « je ne sais pas » et « oui » n'ajoutent ni n'enlèvent rien ; tout « non » ;
  indépendance des réponses ; branchement d'une insertion nouvelle avec des entrées fictives ; rang de surcouche.
  `rappels.test.ts` (heures fixes), `sync.test.ts` (fusion entre deux appareils). Contrôle fait une fois, hors dépôt :
  sans réponse, les années 2026-2027 et 2027-2028 sont identiques, jour pour jour, à celles de `main` d'avant le lot.

### Lot 2, « Vos réponses » dans le Profil (`app/src/lib/VosReponses.svelte`)

Questions 1, 1 bis, 2, 3, 4 et 9 du § 1, en simples réglages, « non renseigné » d'abord, chacune avec l'explication du
plan et sa source. Clés : `scapulaire-carmel` (impose, porte, non, inconnu), `carmel-office` (chapelet, autre, non,
inconnu), `medaille-miraculeuse`, `scapulaire-saint-michel`, `cordon-saint-joseph` (oui, non). « Effacer mes réponses »
remet tout à « non renseigné ».

Effets livrés (seulement ceux qui retirent, ou ne demandent aucun texte nouveau) :

| Réponse | Effet | Où |
|---|---|---|
| Cordon de saint Joseph : non | `prog:cordon-gloria` s'en va ; le mercredi, le renouvellement et les sept Gloria s'en vont de `prog:devotion-mercredi` ; la prière pour la pureté reste chaque jour (`prog:purete-saint-joseph` hors mercredi, « À saint Joseph, pour la pureté ») | `programme.json` |
| Médaille miraculeuse : non | `prog:supplique-medaille-miraculeuse` s'en va, et son rappel de 17 h 30 avec elle ; l'invocation des dizaines reste | `programme.json` |
| Temps : l'essentiel | `seuil-habituel` = `praecipua` | `seuil.ts` |
| Temps : l'essentiel et ce que je choisis | de plus, rang `praecipua` en surcouche pour celles des trois dévotions cochées (petite couronne, chapelet de saint Michel, oraisons de sainte Brigitte) | `db.programme` |
| Temps : tout | `seuil-habituel` = `supererogatoria` | `seuil.ts` |
| Scapulaire brun, scapulaire de saint Michel, cordon ou médaille « oui », 1 bis | aucun effet sur la journée ; une phrase dans « Vos réponses » (« Demandez l'imposition à un prêtre », « Le chapelet seul ne le remplace pas »…) | `VosReponses.svelte` |

`/programme` signale « Selon vos réponses » sur les lignes qui en dépendent.

### Lot 3, textes (27 déc. 2026)

| Réponse | Effet | Où |
|---|---|---|
| Scapulaire brun : imposé, ou porté sans imposition | à la fin du chapelet, une partie « À Notre-Dame du Mont-Carmel » : « Regina decor Carmeli, ora pro nobis. », puis « Reine, parure du Carmel, priez pour nous. », **une fois**, après « Dieu seul » et avant les litanies du jour | `prog:reine-du-carmel`, point `fin` de `prog:chapelet` ; texte `ench1952:regina-decor-carmeli` |
| Scapulaire brun : imposé ou porté, **le 16 juillet** | à la fin de la prière du matin, sous le titre « À Notre-Dame du Mont-Carmel » : le *Flos Carmeli*, deux strophes latines puis le français | `prog:flos-carmeli`, point `fin` de `prog:priere-du-matin`, `dates: 07-16` ; texte `carmes1953:flos-carmeli` |
| Scapulaire de saint Michel : oui | chaque soir, à la fin de la prière du soir, avant le *Sub tuum* : la courte prière de La Porte Latine, seule | `prog:saint-michel-du-soir`, point `fin` de `prog:priere-du-soir` ; texte `laportelatine:courte-priere-saint-michel` |

- **Latin d'abord, français en regard** : une page composée n'affiche que le `corps` d'un texte ; la pièce porte donc la formule
  latine de l'Enchiridion, puis le français de Beringer, dans cet ordre. Fiche d'indulgence : n° 405, 300 jours chaque fois,
  `formule_originale` (la formule latine de la concession est dite). L'indulgence est ouverte à tous : elle ne dépend pas du
  scapulaire, et aucune indulgence de confrérie n'est comptée.
- **Saint Michel** : prière courante, source La Porte Latine (page lue le 27 déc. 2026, adresse dans la pièce) ; jamais dite
  ancienne ; aucune indulgence (`sans_compte`). L'invocation de l'Ench. n° 442 n'est pas ajoutée (décision 1 du § 8).
- **Unicité** : la courte prière du soir est un autre texte que le chapelet de saint Michel (`jardin:chapelet-de-saint-michel-archange` ; le mardi jusqu'au 28 déc. 2026, chaque matin depuis, sur sa ligne `prog:couronne-angelique`),
  qui reste pour tous ; la garde ne se déclenche aucun jour et rien n'est à déclarer dans `repetitions`. Vérifié sur l'année
  2026-2027 avec trois profils de réponses et trois jeux de dates du profil (`unicite.test.ts`).
- **Conditions sur `insertion.quand`**, jamais sur l'entrée : l'entrée s'éteint dans « Régler le programme ». Chapelet éteint :
  l'invocation devient d'elle-même une ligne à part (testé).
- **« Vos réponses »** dit ce qui s'ajoute, avec la source ; « Pourquoi ? » de chaque ajout (`motif.pourquoi`).
- ***Flos Carmeli*, 16 juillet : mis** (décision de l'utilisateur du 27 déc. 2026 : « prends celle tradi qu'on trouve sur
  internet »). Brocard 1866 ne donnait qu'une citation coupée. **Latin** : missel des Carmes de 1953 (latin-anglais, Typis
  polyglottis Vaticanis ; archive.org `carmelite-daily-missal-1953_202610`), séquence de la messe du 16 juillet, p. 1157, relue
  sur l'image : les deux strophes, « Carmelitis da privilegia », closes par l'Alleluia de la séquence (gardé, comme les accents).
  **Français** : La Porte Latine, page du 21 août 2016 sur l'apparition à saint Simon Stock, qui cite les « Fioretti de Notre
  Dame du Mont-Carmel » : deux sources, dites dans la pièce. **Forme courte** retenue : c'est celle du missel de l'Ordre et de la
  prière de saint Simon Stock dans les récits anciens (Brocard 1866, Jourdain 1900) ; la forme longue en huit strophes (« esto
  propitia… Radix Jesse… ») n'a été lue que sur des sites récents : notée dans `A_FOURNIR.md`, avec le français ancien qui manque.
  Aucune indulgence (absent de l'Enchiridion de 1952 : `sans_compte`). Place : fin de la prière du matin (§ 6), jour et place
  étant un choix de l'app, dit dans « Pourquoi ? ». Sans réponse, « non » ou « je ne sais pas » : rien.
- **Tests** (`reponses.test.ts`) : sans réponse, l'année reste celle du programme privé de toute condition `reponses` ; place
  exacte et mot pour mot de chaque ajout, chaque jour ; rien d'autre ne bouge ; 300 jours comptés ; indépendance des quatre
  réponses.

### Lot 4, première ouverture (27 déc. 2026)

Le parcours (`app/src/lib/ouverture/`, chargé à part par `import()`, seulement quand il s'ouvre) :

- **Pour qui.** Il s'ouvre de lui-même une seule fois, sur une **app neuve** (`appNeuve()` : ni compte, ni date, ni coche, ni
  note ; lue une seule fois, à l'ouverture) où rien n'a été répondu ni remis (`jamaisVu`, `ouverture/etat.ts`) et sans temps
  choisi. Un utilisateur actuel ne voit rien s'ouvrir : l'écran d'accueil lui montre, en petit, « Dites-nous ce que vous
  portez » (vers « Vos réponses » du Profil), qui disparaît dès qu'on l'ouvre ou le ferme (`localStorage['invite-reponses']`).
- **Sans réponse à la question du temps, l'essentiel d'abord** (décision de l'utilisateur, 30 déc. 2026) : pour une installation
  nouvelle seulement, « Commencer » et « Plus tard » posent `localStorage['seuil-depart']` (`seuil.ts`), à part du choix habituel :
  toute réponse, « Tout » compris, l'emporte. Sous la liste, « Tout afficher » rouvre le reste pour le jour. Qui utilisait déjà
  l'app garde sa liste entière : à la première rencontre d'un appareil et d'un compte, si l'un des deux servait sans ce départ,
  il disparaît des deux (`sync.ts`, `accorderLeDepart`) ; de même à l'import d'une sauvegarde qui ne le porte pas. La sauvegarde
  garde désormais le temps choisi (`temps`). `journee()` ne change pas : seul l'affichage est réglé.
- **Écran A, Bienvenue** : « Commencer », « J'ai déjà un compte », « Plus tard ». Une phrase dit où vont les réponses. Sur
  iPhone dans Safari, app non installée : conseil d'installer d'abord, et « Continuer quand même » (`iphone.ts`, le même
  test que pour les rappels). Ce bouton reste à l'écran sans défiler (30 déc.) ; la consigne est celle de
  `ConsigneIphone.svelte`, d'après Apple (iOS 26 et 27).
- **« J'ai déjà un compte »** : le « Mon compte » du Profil (`MonCompte.svelte`), dans le parcours. La synchronisation finie,
  si le compte porte des réponses (ou un parcours déjà vu), on entre aussitôt, sans questions ; sinon elles commencent.
- **Sept questions, une par écran** (« 4 sur 7 ») : 1 scapulaire brun (1 bis, l'Office changé, seulement s'il est imposé :
  même rang), 2 médaille miraculeuse, 3 scapulaire de saint Michel, 4 cordon de saint Joseph, 5 baptême (date, neuvaine,
  cérémonies suppléées), 6 première communion, communion solennelle, confirmation, 7 temps de chaque jour, avec les
  durées du jour calculées par `journee()`. Les questions 5 (autres scapulaires) et 8 (engagements) du plan attendent leurs
  textes (lot 7). Chaque écran : la question, ses choix, ce que la réponse change (dit aussitôt), l'explication du plan,
  « D'où cela vient » (la source), « Retour », « Plus tard », « Passer » (ou « Continuer » une fois répondu).
- **Rien d'obligatoire qui ne le soit** : phrases du lot 2, « conseillé », « choix de l'application » ; un test relit le mot.
- **Stockage : aucun de plus.** Les réponses passent par `repondre()` (`meta['profil-reponses']`), les dates par
  `dates-profil.ts` (`db.fetes`, une ligne par sacrement, module commun tiré du Profil), le temps par `seuil-habituel` et
  `ReglageProgramme.rang` (`vos-reponses.ts`, commun avec « Vos réponses »). **« Passer » n'écrit aucune réponse** ; seul
  l'avancement est noté (`noterParcours` : `vu`, `etape` = nombre de questions passées).
- **Dates en trois champs courts** (jour, mois, année facultative, clavier numérique, 16 px) : `FetePerso.annee` était déjà
  facultatif. Le Profil dit « le 20 mai (année non dite) » pour une date sans année. `communion-solennelle` s'ajoute aux
  sacrements (Profil, anniversaires, fusion au compte).
- **Neuvaine avant l'anniversaire du baptême : proposée, à cocher** (décision 3 du § 8). Clé `neuvaine-bapteme` (oui, non) ;
  `prog:neuvaine-quatorze-auxiliaires` porte `sauf: { reponses: { 'neuvaine-bapteme': 'non' } }`. Dans le parcours, donner
  la date sans cocher écrit « non » ; pour qui avait déjà sa date, rien ne change (sans réponse, la neuvaine reste). « Vos
  réponses » la règle ensuite.
- **Écran B, « Votre journée »** : le nombre de prières et la durée du jour (`lignesAuRang`, `minutesDeLaLigne`), puis ce que
  les réponses changent ce jour-là, par comparaison de `journee()` avec et sans elles (`changements`, `vie.sansReponses`) :
  lignes ajoutées, prières insérées (avec leur phrase « Pourquoi ? »), lignes retirées ; puis les anniversaires donnés.
  Les rappels (case « Me le rappeler » du plan) restent dans le Profil : non repris ici.
- **Écran C, « Garder vos réponses »** : le même « Mon compte » ; « Continuer sans compte ». Il dit que les données du
  compte ne sont pas chiffrées de bout en bout. Déjà connecté : l'écran est sauté. Puis « Votre jardin est prêt », « Entrer
  au jardin ».
- **Interrompre, reprendre.** « Plus tard » : l'app s'ouvre comme chaque jour (accueil du jour). L'accueil propose ensuite,
  en petit, « Reprendre mes questions (4 sur 7) » ; jamais de réouverture forcée. Le retour du téléphone recule d'une
  question (état dans l'historique, `page.state.ouverture`), il ne ferme pas l'app.
- **Illustrations** : seulement des œuvres anciennes en couleur déjà livrées (`illustrations.json`), une par question, dans
  l'arche, créditées (titre, auteur, date, musée) : `vierge-memling`, `therese-rubens` (pis-aller : une Notre-Dame du
  Mont-Carmel est à fournir), `immaculee-murillo`, `michel-lathem`, `joseph-kupelwieser`, `bapteme-flandes`,
  `communion-heures`, `jerome-cima`. L'image suivante est décodée d'avance.
- **Mouvement** (§ 5, mouvements 1 et 2) : l'arche est la barre d'avancement (`ArcheAvancement.svelte`, `arche.ts`) : un
  segment (rameau d'or au trait, deux feuilles) par question passée, la croix à la clef à la fin ; en grecque, un portique
  droit qui se garnit de tesselles. Passage d'un écran à l'autre : 140 ms puis 260 ms et 16 px. « Entrer au jardin » : la
  feuille avance et s'efface (360 ms), sans retenir le toucher. Opacité et transformation seulement ; ce qui est déjà
  poussé à la réouverture ne rejoue pas ; mouvement réduit : l'état final, sans déplacement. Aucune dépendance.
- **Tests** : `ouverture/parcours.test.ts` (questions, reprise, récapitulatif tiré de la vraie journée, dates, arche),
  `reponses.test.ts` (neuvaine), `tests/e2e/premiere-ouverture.spec.ts` (app neuve, tout passer, tout répondre, reprise,
  utilisateur actuel, compte retrouvé avec le serveur simulé, mouvement, mouvement réduit, petit iPhone).

### Remis aux lots suivants

- **Titre du mercredi** : il reste « Dévotion du mercredi : saint Joseph et le cordon », même pour qui a répondu « non »
  (le § 4.3 le raccourcit pour tous : changement visible, laissé à la décision de l'utilisateur). La phrase
  « Pourquoi ? » du mercredi, elle, ne parle plus du cordon après un « non ».
- *Flos Carmeli* : fait (français ancien et forme longue à fournir) ; « Pourquoi ? » personnalisé du chapelet (1 bis) ; « Me le rappeler » à l'écran B ;
  « Ajouter une autre date » à la question des sacrements (mariage, ordination, saint patron : dans le Profil) ; essai sur un
  vrai iPhone ; mouvements (lots 5 et 6) ; compléments (lot 7 : questions 5 et 8).

### Écart avec `docs/cahier/CONTEXTE.md`

« Pas de scapulaires » (§ 2 de ce document) visait le livret. La demande du 27 déc. 2026 l'emporte pour l'app : les
scapulaires y entrent par « Vos réponses », sans texte nouveau tant que la source n'est pas relue.

---

# Le plan

Sigles : **B1, B2** = Beringer, *Les Indulgences*, trad. Mazoyer, 4e éd., Paris, Lethielleux, 1925, t. I et II (archive.org/details/lesindulgences0001beri et …0002beri). **E52** = *Enchiridion indulgentiarum*, 1952 (archive.org/details/enchiridion_indulgentiarum_1952). **Ami** = *L'Ami du Clergé* (archive.org). **Montfort 1896** = *Traité de la vraie dévotion*, Montréal, 1896 (archive.org/details/cihm_06362). **Méthode 1785** = *Méthode ou conduite chrétienne*, Lyon, 1785 (archive.org/details/mthodeoucondui00pr).

---

## 0. Règles du parcours

1. **Une question n'est posée que si la réponse change quelque chose.** Un scapulaire sans prière sourcée reste cochable, avec la mention « prière à venir ».
2. **Passer n'écrit rien. « Je ne sais pas » n'enlève et n'ajoute rien.** Seul un « non » donné à sa propre question enlève une ligne existante.
3. **Trois mots, jamais confondus** : « obligatoire » (seulement si le livre le dit), « conseillé », « choix de l'app ».
4. **Peu de lignes nouvelles.** Les prières courtes entrent dans le matin, le chapelet ou le soir : elles restent visibles même quand on choisit « l'essentiel », et la liste ne s'allonge pas.
5. Aucune indulgence de confrérie ou d'objet bénit n'est comptée. Seules celles d'E52 ouvertes à tous le sont.
6. **Une question qui donne deux fois le même effet n'a qu'une réponse « oui ».** « Imposé ou non » n'est demandé que pour le scapulaire brun.
7. **Annoncer la charge.** Une réponse qui ajoute plus d'une minute le dit sur l'écran même.
8. Chaque écran : la question, 2 à 4 choix, une phrase d'explication, « Passer », « Retour », « Plus tard ». Un lien « En savoir plus » déplie la source.

## 1. Le parcours

**9 questions**, plus deux sous-questions qui n'apparaissent qu'à certains. Visée : moins de 3 minutes, à chronométrer avec une vraie personne (ce n'est pas mesuré). Avant la PR 7, la question 8 n'existe pas encore : le compteur dit « sur 8 ».

### Écran A. Bienvenue
> **Bienvenue dans Hortus Sacrum.** Quelques questions, et votre journée de prière sera faite pour vous.
> *Vos réponses restent sur cet appareil. Si vous créez un compte, elles y sont gardées aussi.*

- **Commencer**
- **J'ai déjà un compte** : connexion (`MonCompte`). Si le compte porte déjà des réponses, on entre directement ; sinon le parcours commence.
- **Plus tard** (petit) : « Aujourd'hui », inchangé.

**Sur iPhone, dans Safari, app non installée** : avant « Commencer », une phrase, « Ajoutez d'abord l'app à l'écran d'accueil : Safari et l'app ne partagent pas vos réponses », avec le geste (Partager, puis « Sur l'écran d'accueil ») et « Continuer quand même ». Le test existe déjà dans `Reglages.svelte` (`iphoneSansInstall`).

Œuvre : `vierge-memling`. L'arche est nue, au trait ; rien ne se joue avant le premier toucher.

### Les 9 questions

Chaque question a aussi « Passer ».

| # | Question exacte | Choix | Explication affichée | Œuvre (déjà dans l'app) |
|---|---|---|---|---|
| 1 | **Portez-vous le scapulaire brun du Mont-Carmel ?** | Oui, un prêtre me l'a imposé · Je le porte, sans imposition · Non · Je ne sais pas | « Deux morceaux de laine brune reliés par des cordons : l'habit du Carmel en petit. « Imposé » veut dire qu'un prêtre autorisé l'a béni et vous l'a remis. Aucune prière quotidienne n'est exigée pour être de la confrérie. » (B2 n° 239, p. 187-190) | `therese-rubens` : l'habit brun et le manteau blanc du Carmel. Pis-aller ; une vraie Notre-Dame du Mont-Carmel est à fournir |
| 1 bis | *(si imposé)* **Un prêtre a-t-il changé pour vous le petit Office de la sainte Vierge en une autre prière ?** | Oui, en chapelet · Oui, en autre chose · Non · Je ne sais pas | « Seulement pour ceux qui cherchent le privilège du samedi : il demande de porter le scapulaire, de garder la chasteté de son état, et de dire chaque jour le petit Office. Un prêtre qui en a le pouvoir peut changer cette prière. On ne la change pas soi-même. » (B2 p. 190-192) | même image, même segment d'arche |
| 2 | **Portez-vous la médaille miraculeuse ?** | Oui · Non | « Aucune prière n'est obligatoire ; on conseille de redire souvent son invocation. Faites-la bénir : ses indulgences le demandent. » (B1 n° 911-912, p. 475-477) | `immaculee-murillo` |
| 3 | **Portez-vous le scapulaire de saint Michel ?** | Oui · Non | « Deux petits écussons, un bleu et un noir, avec les mots *Quis ut Deus ?*, « Qui est comme Dieu ? ». Aucune prière n'est obligatoire. » (B2 n° 264 et 264 a, p. 251-253) | `michel-lathem` (1469) : **l'épée, les ailes et le bouclier y sont** (image revue) |
| 4 | **Portez-vous le cordon de saint Joseph ?** | Oui · Non | « Un cordon bénit, porté pour honorer la pureté de saint Joseph. Sept *Gloria* par jour sont conseillés, non obligatoires. » (B2 n° 266, p. 256-257) | `joseph-kupelwieser` |
| 5 | **Portez-vous autre chose ?** (plusieurs choix) | Scapulaires : rouge de la Passion · noir des Sept-Douleurs · bleu de l'Immaculée · blanc de la Trinité · du Sacré-Cœur · vert · « les cinq ensemble » (coche le brun et les quatre premiers). Cordons : saint Thomas · saint François. Médaille de saint Benoît. Autre. **Aucun** | « Pour un scapulaire, l'essentiel est de le porter toujours. Les prières proposées sont conseillées. » Le vert porte sa propre note : « ce n'est pas l'habit d'une confrérie ». (B1 n° 934 ; Mott, 1942, p. 23) | `reine-anges-lucie`, cadrée sur la Vierge |
| 6 | **Quand avez-vous été baptisé ?** | Date · Je ne sais pas. Si une date est donnée : « Les cérémonies ont-elles été faites plus tard ? » Oui, le… · Non | « L'anniversaire de votre baptême sera rappelé, et une neuvaine y préparera, environ 14 minutes par jour. » Source de l'usage : Croiset ; Méthode 1785, p. 336-340 | `bapteme-flandes` |
| 7 | **Et vos autres sacrements ?** | Trois dates facultatives : première communion · communion solennelle · confirmation. « Ajouter une autre date » : mariage, ordination ou profession, saint patron | « Un rappel la veille, et une action de grâces le jour même. » | `communion-heures` ; confirmation seule : `pentecote-orley`, sans écrire que c'est une confirmation |
| 8 | **Avez-vous pris l'un de ces engagements ?** (plusieurs choix) | Consécration à Jésus par Marie (Montfort), le… · Tiers-ordre : saint François, Carmel, saint Dominique · Apostolat de la prière · Garde d'honneur, à… h · **Aucun** | « Suivez toujours la règle qu'on vous a remise ; l'app vous aide seulement à la tenir. » | `catherine-sienne-habit` : elle reçoit l'habit de saint Dominique |
| 9 | **Combien de temps voulez-vous prier chaque jour ?** | L'essentiel · Tout · L'essentiel et ce que je choisis | Les durées sont **calculées par l'app** pour le jour même. « Ce que je choisis » ouvre trois cases : petite couronne (16 min), chapelet de saint Michel (16 min), oraisons de sainte Brigitte (20 min) | `jerome-cima` |

Chaque image est légendée (auteur, date, musée).

### Écran B. Votre journée
Un récapitulatif court, écrit d'après la vraie journée calculée : « Au chapelet : l'invocation à la Reine du Carmel. Le soir : saint Michel. Le 27 : la supplique de la médaille. » Puis la durée du jour, et « Modifier ».

Dessous, une seule case : **« Me le rappeler »** (matin 7 h, soir 21 h, modifiables). L'autorisation du téléphone n'est demandée qu'à ce toucher. Sur iPhone, la case n'existe que dans l'app installée. À côté : « Pour vous les envoyer, le texte des rappels passe par notre serveur. »

### Écran C. Garder vos réponses
> **Créez un compte pour ne rien perdre**, même si vous supprimez l'icône.

Courriel et mot de passe · **Continuer sans compte**. Facultatif, mais mis en avant : c'est la perte de profil vécue par l'utilisateur. Puis **« Entrer au jardin »**.

### Interrompre, revenir, reprendre
- Chaque réponse est enregistrée aussitôt. Fermer l'app ne perd rien.
- « Plus tard » mène à « Aujourd'hui ». L'écran d'accueil montre ensuite, en petit, « Reprendre mes questions (4 sur 9) », et le Profil garde l'entrée « Vos réponses ». Jamais de réouverture forcée.
- Le retour système recule d'une question ; il ne ferme pas l'app.

### Questions écartées
- **Latin ou français** : simple affichage, trois réglages déjà dans le Profil. Pas une question essentielle.
- **État de vie** (célibataire, parents, prêtre) : aucune prière quotidienne sourcée ne s'y attache aujourd'hui. Les dates de mariage et d'ordination suffisent. À rouvrir si des textes sont fournis.
- **Confrérie du Rosaire** : le chapelet du jour donne déjà les trois séries dans la semaine ; la réponse ne changerait rien.
- **Vœux privés** : aucune source ancienne, affaire de confesseur.
- **Tempérament, examens** : déjà dans l'app, trop long ici.

## 2. Réponse → effet

« Ajout » = estimé à 120 mots par minute. **Les Pater, Ave et Gloria non écrits en toutes lettres sont comptés ici** ; dans l'app il faudra déclarer `duree` sur ces entrées, sinon elle les croit gratuits.

### 2.1 Livrable d'abord

| Réponse | Où, quand | Texte exact et source | Statut | Ajout |
|---|---|---|---|---|
| **Scapulaire brun** (imposé ou porté) | **Chapelet, une fois**, après la dernière dizaine et *Dieu seul*, avant les litanies du jour | « Regina decor Carmeli, ora pro nobis. » E52 n° 405, p. 289. Français : « Reine, parure du Carmel, priez pour nous. » B2, Supplément, n° 5, p. 26-27 (date : 1921 dans E52, 1922 dans B2 ; suivre E52) | Conseillé ; 300 jours, ouvert à tous : compté | < 30 s |
| … le 16 juillet | Fin de la prière du matin | *Flos Carmeli*. Latin : missel des Carmes, 1953, séquence du 16 juillet, p. 1157 (archive.org/details/carmelite-daily-missal-1953_202610, relu sur l'image) ; français : La Porte Latine, page du 21 août 2016 (prière courante, décision du 27 déc. 2026). Brocard 1866 (lat. p. 178-179, fr. p. 176) n'en donne qu'une citation coupée | Choix de l'app, sans indulgence comptée | 30 s, un jour par an |
| … office changé **en chapelet** | « Pourquoi ? » du chapelet | « Un prêtre a changé pour vous le petit Office en chapelet. » Usage attesté : Ami, 2 mai 1901, **p. 421** : « Le chapelet de chaque jour, ou douze Pater et Ave, comme pour le Tiers Ordre de Saint-François, sont certainement des compensations suffisantes. » | **Votre** engagement, tel que le prêtre l'a fixé ; condition du privilège, non de la confrérie | 0 |
| … **en autre chose** | « Vos réponses » | « Tenez-vous à ce que le prêtre vous a fixé. » L'app n'ajoute rien | idem | 0 |
| … **non changé** | « Pourquoi ? » du chapelet et « Vos réponses » : lien vers le petit Office (Lecture › Office) | Officium parvum. Dire clairement que **le chapelet seul ne le remplace pas** | Condition du privilège du samedi seulement | 0 sur la liste ; l'office s'il est choisi |
| … **je ne sais pas** | Rien. « Demandez-le à votre prêtre. » | - | - | 0 |
| **Porté, non imposé** | Même invocation, plus « Demandez l'imposition à un prêtre » | - | aucun privilège évoqué | < 30 s |
| **Scapulaire de saint Michel** | **Prière du soir**, au point `fin`, chaque jour | « Sancte Michaël Archangele, defende nos in prælio ut non pereamus in tremendo iudicio. » E52 n° 442. Français : « Saint Michel archange, défendez-nous dans le combat, afin que nous ne périssions pas au jour du jugement redoutable. » B1 n° 468, p. 248 | Conseillé. Beringer la propose lui-même aux confrères du Mont-Saint-Michel : « On pourrait ajouter l'autre invocation : « Saint Michel archange, défendez-nous, etc. », indulgenciée pour tous les fidèles » (B2 n° 264 a, p. 253). 300 jours ; plénière, aux conditions ordinaires, si dite chaque jour du mois | < 30 s |
| … mardi et neuvaine du 29 septembre | Chapelet de saint Michel, déjà là pour tous | `jardin:chapelet-de-saint-michel-archange` ; « Pourquoi ? » personnalisé | Conseillé (B2 n° 264) | 0 |
| **Cordon de saint Joseph** : non | Retire la notice et les sept *Gloria* ; le mercredi, retire aussi le renouvellement. **La prière pour la pureté reste chaque jour** (décision du 26 décembre), sur une ligne « À saint Joseph, pour la pureté » | aucun texte nouveau : `beringer:saint-joseph-purete` | - | négatif |
| … oui, passé | Rien ne change | `hortus:cordon-sept-gloria`, déjà là | Conseillé (B2 n° 266) | 0 |
| **Médaille miraculeuse** : non | Retire la supplique du 27 **et son rappel de 17 h 30** | L'invocation des dizaines reste pour tous (E52 n° 357) | Conseillé | négatif |
| … oui, passé | Rien ne change | supplique du 27 et invocation déjà là ; « aucun livre ancien trouvé » pour la supplique | Conseillé | 0 |
| **Baptême** | **Neuvaine des quatorze Auxiliaires, les 9 jours d'avant** ; puis l'anniversaire, son rappel, ses prières proposées | `hammer1909:neuvaine-quatorze-auxiliaires`, déjà là ; à cocher ou non selon la décision 3 (`sauf: { reponses: { 'neuvaine-bapteme': 'non' } }`). À terme, l'exercice « Pour l'Anniversaire de sa Naissance et de son Baptême », Méthode 1785, p. 336-340, à la place de `thesaurisons:au-christ-roi` | Neuvaine : choix de l'app. Exercice : conseillé par l'auteur | **environ 14 min par jour pendant 9 jours** ; le jour même, 7 à 9 min si l'exercice est adopté |
| **Cérémonies suppléées** | Page mensuelle et page d'anniversaire : déjà là | déjà dans l'app | Choix de l'app | un jour par mois |
| **Communions, confirmation, mariage, ordination** | Anniversaire, rappel, prières proposées sous le titre du jour (elles ne sont pas une ligne à cocher) | `paroissien:te-deum`, `thesaurisons:action-de-graces`. Clé nouvelle : `communion-solennelle` | Choix de l'app ; aucune prescription ancienne trouvée pour les communions et la confirmation | un jour par an |
| **Saint patron** | Rappel la veille | mécanisme du Profil | - | 0 |
| **Temps : l'essentiel** | Lignes principales seules : matin, Angélus, chapelet, soir, et les dévotions du plan de l'année. La neuvaine du baptême se cache aussi | réglage durable, repli du réglage du jour | - | négatif |
| **Temps : ce que je choisis** | L'essentiel, plus celles des trois dévotions cochées | leur rang passe à « principal » pour cette personne (voir § 4.2) | - | + 0 à 51 min sur l'essentiel |
| **Rappels** | matin, soir | `rappels`, réglage existant | - | 0 |

### 2.2 Ensuite (compléments de la question 5, puis question 8)

Toutes ces lignes ont le rang « surérogatoire », sauf la règle d'un tiers-ordre : elles sont les premières à s'effacer un jour chargé.

| Réponse | Où, quand | Texte et source | Ajout |
|---|---|---|---|
| Cordon de saint Thomas | Matin, chaque jour | `troisconfreries:priere-quotidienne-milice-angelique`, déjà là. Ne pas ajouter `jardin:priere-de-la-milice-angelique`, autre version de la même prière | 2 à 3 min |
| Cordon de saint François | Ligne propre | `cordon1876:six-pater-ave-gloria`, déjà là : « Il est d'usage, mais simplement d'usage » | environ 6 min |
| Rouge de la Passion | Vendredi | « Nous vous en supplions, Seigneur, secourez vos serviteurs que vous avez rachetés de votre sang précieux. » B1 n° 941, p. 504. C'est un verset du *Te Deum* : le retirer le 31 décembre et les anniversaires où le *Te Deum* est dit | < 30 s |
| Noir des Sept-Douleurs | Vendredi, sauf septembre, le 15 septembre et les neuvaines (déjà dit) | `jardin:les-sept-douleurs-de-marie`, déjà là | environ 6 min |
| Bleu de l'Immaculée | Samedi | `weber:petit-chapelet-immaculee-conception`, déjà là. Il redit douze fois l'invocation des dizaines, et nomme le *Souvenez-vous* : répétition **que la garde d'unicité ne voit pas** (elle compare des identifiants, pas des mots). À trancher à la relecture | 4 à 5 min |
| Blanc de la Trinité | Dimanche, sauf pendant la neuvaine à la Trinité (même texte) | `beringer:trinite-trois-offrandes`, déjà là | environ 4 min |
| Sacré-Cœur | Fin du soir | « Marie, Mère de la grâce, Mère de la miséricorde, défendez-nous contre l'ennemi et recevez-nous à l'heure de la mort. » B1 n° 943, p. 508 | < 30 s |
| Les cinq ensemble | Effets du brun, du rouge, du bleu, du noir et du blanc | pas de prière propre (B1 n° 935) | somme, répartie sur vendredi, samedi, dimanche |
| Vert, autre | « Prière à venir » | texte français ancien à fournir | 0 |
| Médaille de saint Benoît | Aucune ligne. Ses devises, expliquées dans « Dévotions » | « aucune prière n'est prescrite », B1 n° 915, p. 481-482 | 0 |
| Consacré selon Montfort, avec la date | Ce jour-là : renouvellement | « Tous les ans au moins, le même jour, ils renouvelleront la même consécration, observant les mêmes pratiques pendant trois semaines » (Montfort 1896, p. 166). **Le plan a déjà 33 jours de préparation (3 mars au 4 avril 2027) et un renouvellement à date fixe pour tous** : il doit céder à la date de la personne. Clé de date propre `montfort` : la rubrique « consecration » du Profil mélange toutes les consécrations | un jour par an |
| Tiers-ordre de saint François | Ligne principale : douze Pater, Ave, Gloria, sauf si l'on dit l'office | Léon XIII, *Misericors Dei Filius*, § 7 (B2 p. 360-364) | environ 12 min |
| Tiers-ordre du Carmel | Lien vers le petit Office ; demi-heure d'oraison rappelée. Le chapelet ne suffit pas de soi | règle de 1921, B2 p. 379-382 | selon la règle |
| Tiers-ordre de saint Dominique | Lien vers l'office. « Quand le temps fait défaut […], un simple chapelet de cinq dizaines, en y ajoutant le Salve Regina » ; c'est une **exception**, à présenter ainsi. Le *Salve* est déjà dit le matin. L'office de l'app est romain, non dominicain | Charland, 1904, p. 9 (archive.org/details/tiersordredesain00char) | 0 si chapelet |
| Apostolat de la prière | Matin, après l'offrande : la seule formule entre guillemets de Ramière, non la page entière | `ramiere:offrande-quotidienne`, extrait. L'offrande de chaque jour est ce qui fait l'associé (B2 n° 231, p. 145) | 30 s |
| Garde d'honneur, avec l'heure | Ligne à cette heure | `garde1886:offrande-heure-de-garde` (B2 p. 138-139) | 1 min 30 |

### 2.3 Impossible aujourd'hui, faute de source
- **« De votre épée…, de vos ailes…, de votre bouclier… »** : introuvable, à fournir. Rien trouvé dans un livre d'avant 1955 (archive.org cherché ; Gallica et Google Livres non consultés). La forme courante dit lumière, ailes, épée, **sans bouclier** (La Porte Latine, 21 sept. 2023, sans source ancienne). `REPRISE.md` admet ce site pour les prières courantes : l'utilisateur peut donc la vouloir, dite « récente ».
- **« Notre-Dame du Mont-Carmel, priez pour nous » à chaque dizaine** : aucun usage ancien trouvé. L'usage du Carmel est de dire *Regina decor Carmeli* aux litanies de la sainte Vierge, après *Regina pacis*. Ces litanies sont maintenant dans la petite couronne, et on ne touche pas à leur texte : d'où l'invocation séparée, en fin de chapelet. **Cette place exacte est un choix de l'app, à dire comme tel.**
- Scapulaire vert : texte français ancien à fournir. Anniversaires de la confirmation et des communions : aucune prescription trouvée.
- Tableau de Notre-Dame du Mont-Carmel ; image de confirmation : à fournir.

### 2.4 Durée de la journée
La liste était déjà longue : 2 h 34 relevées le 20 novembre, **avant** la petite couronne (16 min). Total actuel non recalculé ici.
- Questions 1 à 4 : **moins d'une minute par jour**, tout « oui ».
- Question 6 : **deux heures en neuf jours**, une fois par an. C'est la plus grosse charge cachée du plan d'origine ; elle est maintenant écrite sur l'écran.
- Question 5, tout coché : environ 9 minutes chaque jour, et 4 à 6 de plus le vendredi, le samedi et le dimanche. D'où leur rang « surérogatoire ».
- Tiers-ordre de saint François et cordon de saint François ensemble : dix-huit Pater. Ne garder que les douze de la règle, et le dire.
- Question 9 : la vraie soupape. Les invocations du chapelet et du soir restent sous « l'essentiel » ; les lignes propres se cachent, et le récapitulatif le dit.

## 3. Qui voit quoi

| Personne | Ce qui se passe |
|---|---|
| **A déjà l'app** (une date, une coche, une note ou un compte) | Rien ne s'ouvre, rien ne disparaît, rien ne s'ajoute. Une entrée « Vos réponses » dans le Profil, et un petit lien sur l'écran d'accueil, « Dites-nous ce que vous portez », qui disparaît dès qu'on l'ouvre ou le ferme. (La page « Ce qui a changé » actuelle ne sert qu'à la migration : ne pas la détourner.) Les dates et consécrations déjà écrites sont reprises comme réponses de dates ; un scapulaire écrit en texte libre est rappelé, jamais deviné |
| **Répond « non » ou « aucun » partout** | Le programme commun, plus léger : plus de cordon (la prière pour la pureté reste, chaque jour), plus de supplique du 27. Aucun reproche, aucune invitation répétée. Tout se rallume dans le Profil |
| **Passe tout** | Exactement la journée d'aujourd'hui |
| **Porte sans imposition** | L'invocation, plus « Demandez l'imposition à un prêtre ». Pas de question sur la commutation, aucun privilège évoqué |
| **Réinstalle et se connecte** | Ses réponses reviennent, pas de questionnaire |

Une app installée mais jamais touchée (aucune date, coche ni note) compte comme neuve : le questionnaire s'y ouvre, sans rien retirer à qui le passe.

Les insertions du scapulaire de bénédiction (Jahenny) restent chez tous : elles ne sont pas l'objet d'une question, et s'éteignent dans « Régler le programme ».

### Vie privée
Ces réponses disent la foi de la personne : donnée sensible.
- **Sans compte ni rappels** : tout reste sur l'appareil.
- **Avec un compte** : réponses et dates vont sur le serveur (Supabase), lisibles par ce seul compte entre utilisateurs, mais **non chiffrées de bout en bout** : l'administrateur du projet peut les lire. Ne pas écrire « personne ne peut les lire ».
- **Avec les rappels, même sans compte** : le texte des rappels, un mois d'avance, passe par le serveur sous un identifiant d'appareil. Il peut contenir « Anniversaire de mon baptême » ou le nom d'une dévotion à heure fixe. À dire à l'écran B.
- Rien n'est coché d'avance ; aucune mesure d'audience sur les réponses. « Vos réponses » permet de tout effacer. « Effacer mes données du serveur » vide les données du compte, pas l'adresse de connexion : le dire.

## 4. Mécanisme

### 4.1 Une seule clé de plus dans `Quand`
Sur le modèle de `examen_actif`, sans second système de règles :
```ts
/** Réponses du profil ; une liste = l'une de ces valeurs. Sans réponse : jamais vrai. */
reponses?: Record<string, string | string[]>;
```
- Valeurs : `impose`, `porte`, `oui`, `non`, `inconnu`, ou l'absence.
- **Ligne nouvelle** : `reponses: { 'scapulaire-carmel': ['impose', 'porte'] }` → absente sans réponse.
- Sur un cas à plusieurs conditions, `sauf` est un ET : écrire `sauf: { ou: [...] }`.
- **Ligne existante** : `sauf: { reponses: { 'cordon-saint-joseph': 'non' } }` → reste sans réponse.
- Fournie par `Contexte.reponses` aux **quatre** appels de l'app : `vivant.svelte.ts`, `rappels.ts` (deux fois), Historique. Les deux qui oublient déjà le profil (heures fixes des rappels, Historique) sont corrigés au passage. `scripts/ordo.ts` reste sans réponses : c'est le programme commun.
- Limite : l'Historique recalcule les jours passés avec les réponses d'aujourd'hui. Répondre « oui » à saint François ajouterait une ligne « manquée » aux jours d'avant. Le champ `le` de chaque réponse sert à ne l'appliquer qu'à partir de sa date.
- `journee()` reste déterministe : mêmes date, réglages et réponses, même journée.

### 4.2 Données et synchronisation
- Une clé `meta['profil-reponses']`, ajoutée à `META_DU_COMPTE` : `{ date, vu, etape, reponses: { cle: { v, le } } }`. Ni table, ni migration Dexie.
- Première connexion : fusion réponse par réponse, la plus récente l'emporte.
- Dates : toujours `db.fetes`, par un module commun tiré du Profil. `communion-solennelle` s'ajoute aux quatre listes en dur (deux dans le Profil, `anniversaires.ts`, `sync-fusion.ts`).
- « L'essentiel » : une clé `seuil-habituel` dans `LOCAL_DU_COMPTE`, repli de `seuil:<date>`, lue par « Aujourd'hui », par le rappel du soir **et par les rappels à heure fixe** : ceux-ci suivent aujourd'hui un autre réglage (`rangMini`), et sonneraient pour des lignes cachées.
- « Ce que je choisis » : `ReglageProgramme` n'a pas de rang. Y ajouter un champ `rang` facultatif, lu par `appliquerReglages`. Éteindre les dévotions non cochées ne suffit pas : sous « l'essentiel », les cochées resteraient cachées.
- La migration serveur `collection_reglages` est **appliquée en production depuis le 27 déc. 2026** (`supabase/README.md`) : les réponses reviennent après une réinstallation. (Le plan d'origine la donnait pour bloquante.)

### 4.3 Points d'insertion
- Un point `fin` au chapelet, entre « Dieu seul » et « Litanies du jour ».
- L'invocation y entre avec son titre de partie : la page du chapelet se suit partie par partie. Le « grain à grain » s'arrête après les cinq dizaines et rend la main à la page : l'invocation n'y manque pas.
- Si la personne a éteint le chapelet, l'invocation devient d'elle-même une ligne à part : voulu, à tester.
- Soir : point `fin` existant ; le *Sub tuum* reste le dernier.
- Condition sur `insertion.quand`, jamais sur l'entrée (la surcouche l'effacerait).
- Cordon quotidien : `sauf: { ou: [mercredi, réponse non] }`. Entrée nouvelle `prog:purete-saint-joseph`, seulement si « non » et hors mercredi : les deux ne sont jamais là le même jour. Mercredi : condition sur les deux sections du cordon ; titre raccourci en « Dévotion du mercredi : saint Joseph ».
- `/programme` indique « selon vos réponses » avec un lien.

### 4.4 Tests
1. **Sans réponse**, chaque jour de 2026-2027 identique à aujourd'hui, titre du mercredi excepté.
2. **Unicité sur l'année.** Inutile d'essayer toutes les combinaisons : les réponses n'agissent que par ajout ou retrait, sans dépendre l'une de l'autre. Suffisent : tout « oui » ; chaque valeur qui en exclut une autre (chapelet ou office, tiers-ordres) ; chaque réponse seule ; tout « non ». Un test vérifie cette indépendance, sinon l'argument tombe.
3. Mêmes profils avec des dates du profil placées aux jours chargés : 8 mai, 16 juillet, 15 et 29 septembre, 8 et 31 décembre, un mercredi, un vendredi.
4. **Proximité non détectée par la machine** : le chapelet de saint Michel s'ouvre déjà par « défendez-nous dans le combat pour que nous ne périssions pas au jour du Jugement », traduction voisine du n° 442. Il contient aussi la prière de Léon XIII, « défendez-nous dans le combat ». Le mardi, la même pensée revient donc le soir en d'autres mots, et la page des cérémonies du baptême la porte aussi. Conseil : la garder, car l'indulgence plénière demande chaque jour ; le déclarer dans les notes.
5. Tout « non » : pas de rappel le 27 ; pas de cordon, même le mercredi.
6. « Pourquoi aujourd'hui ? » pour chaque ligne nouvelle ; mot pour mot des insertions.
7. Fusion au compte ; sauvegarde et restauration.
8. Playwright : app neuve ; compte retrouvé ; « Passer » ; « Plus tard » puis reprise ; fermeture à la question 6 ; retour ; iPhone (petit écran, clavier et roue de date ouverts, encoche) ; clavier et lecteur d'écran ; mouvement réduit ; quatre apparences ; hors ligne.

**Piège** : lire `appNeuve()` une seule fois. La première date saisie la rend fausse ; la reprise se fonde sur `profil-reponses.vu`.

### 4.5 iPhone
- Boutons de 44 px au moins, dans la zone du pouce, au-dessus de la barre du bas (`safe-area-inset-bottom`) ; texte des champs à 16 px au moins, sinon Safari agrandit la page.
- La roue de date d'iOS s'ouvre sur aujourd'hui : reculer de quarante ans est long. Trois champs courts (jour, mois, année) au clavier numérique. **L'année est facultative** : seul l'anniversaire compte, et beaucoup ne la savent pas. `FetePerso.annee` est déjà facultatif.
- Hauteur en `svh`/`dvh`, jamais `100vh` ; la page défile si le clavier est ouvert.
- Le glissement depuis le bord recule d'une question (historique du navigateur).
- Aucun essai sur un vrai iPhone n'a été fait.

### 4.6 Lots, une PR courte chacun

| PR | Contenu | Utile seule ? |
|---|---|---|
| **1. Socle** | Clé `reponses`, quatre appels, stockage, fusion, tests 1 à 3 | Corrige l'Historique et les rappels |
| **2. Vos réponses** | Entrée du Profil (scapulaires, cordon, médaille), communion solennelle, cordon et médaille reliés | Oui, pour les utilisateurs actuels |
| **3. Textes** | Relecture sur l'image de E52 n° 405 et 442, B1 p. 248, B2 suppl. p. 26-27, Brocard p. 176 et 178-179, Ami p. 421 ; insertions chapelet et soir ; 16 juillet ; comptes d'indulgences ; `SOURCES_UTILISEES`, `A_FOURNIR` | Oui |
| **4. Première ouverture** | Écrans A à C, questions 1 à 7 et 9, rappels, iPhone, arche, passage | Oui |
| **5. Saison et rinceau** | Mouvements 1 et 2 | Oui |
| **6. Jardin clos** | Mouvement 5 | Oui |
| **7. Compléments** | Prières de la question 5 ; question 8 ; exercice de baptême de 1785 | Oui |

Dépendances : 2 et 3 après 1 ; 4 après 2 et 3 ; 5 et 6 indépendantes. Jusqu'à la PR 7, la question 5 ne montre que les choix dont la prière est prête, et le compteur dit « sur 8 ». PR 4 attend aussi la migration serveur (§ 4.2).
Documents à mettre à jour : `REPRISE.md` (dont : « Pas de scapulaires » de `CONTEXTE.md`, ligne 32, est remplacé), `LISTE_DU_JOUR.md`, `DESIGN.md`.

## 5. Mouvements du film retenus

On reprend les dessins du film, **pas son moteur** : il met 446 ms par image sur un processeur bridé, pour un objectif de 16,7 ms.

| Ordre | Mouvement | Où | Durée | Poids estimé |
|---|---|---|---|---|
| 1 | **L'arche pousse** d'un segment par réponse ou « passer » ; « 4 sur 9 » écrit | Questionnaire | 450 ms | 3 à 5 Ko |
| 2 | **Entrer au jardin** : la feuille avance et s'efface | Questionnaire et accueil | 360 ms | < 1 Ko |
| 3 | **Saison du décor** ; Vendredi saint nu | Partout | aucun mouvement | 1 Ko |
| 4 | **Rinceau du moment** : pousse à chaque prière cochée | « Aujourd'hui », à la place du filet | 300 ms | 4 à 6 Ko |
| 5 | **Jardin clos** : une feuille par jour prié | Historique | 300 ms, la feuille du jour seule | 6 à 10 Ko |

Dans le questionnaire :
- l'ancienne question s'efface en 140 ms, la suivante entre en 260 ms ; un seul mouvement fort, l'arche ;
- l'image est décodée une question d'avance, jamais animée ni attendue ;
- l'illustration n'est jamais redessinée en faux ancien : de vraies œuvres, dans l'arche de l'app ;
- à la dernière réponse, la croix se pose à la clef ;
- version grecque : un portique droit, tesselle par tesselle ;
- mouvement réduit : le segment est déjà là, sans glissement.

**Budget** : 30 Ko compressés en tout, aucune dépendance nouvelle. Le questionnaire et le jardin sont chargés à part : rien de plus pour qui n'en a pas besoin. Coche visible en moins de 100 ms ; aucune image de plus de 50 ms à processeur bridé 4 fois ; jardin posé en moins de 50 ms ; aucun déplacement de mise en page ; aucune animation qui tourne en boucle.
**Limite** : ces mesures se font sur Chromium. La fluidité sur iPhone doit être jugée sur un vrai appareil. Un mouvement saccadé est simplifié ou retiré.

**Plus tard** : feuilles et roses au chapelet, lumière de Pâques, fondu des apparences, filet d'or sous la source.
**Écartés** : moteur du film, graine et livre au lancement, haie dans les marges, pétales, neige, flammes, zoom dans les œuvres, vidéo dans l'app.
**Vérité de la vidéo** : la haie et le jardin clos n'existent pas encore dans l'app. Si la vidéo sort avant les PR 5 et 6, l'écrire dans sa description.

## 6. Décisions à demander

1. **Saint Michel, le soir.** a) L'invocation ancienne n° 442, « défendez-nous dans le combat… » (**conseillé**) ; l'épée, les ailes et le bouclier sont sur l'enluminure de 1469. b) En plus, la formule de La Porte Latine, « de votre lumière, de vos ailes, de votre épée », signalée « prière récente, aucun livre ancien trouvé », sans bouclier.
2. **Reine du Carmel au chapelet.** a) Une fois, à la fin (**conseillé**). b) À chaque dizaine : choix de l'app, et une quatrième petite prière à chaque dizaine.
3. **Neuvaine avant l'anniversaire du baptême**, environ 14 minutes par jour pendant 9 jours. a) La proposer, à cocher sur l'écran du baptême, pour les nouveaux ; inchangée pour vous (**conseillé**). b) La donner à tous ceux qui écrivent leur date, comme aujourd'hui.
4. **Jour du baptême.** a) L'exercice de 1785, écrit pour ce jour, à la place de la prière actuelle : 7 à 9 minutes, langue sévère (danses, romans, jeux) (**conseillé**, après relecture sur l'image). b) Garder la prière actuelle.
5. **Jardin de l'année.** Une feuille dès qu'une prière est cochée dans la journée (**conseillé**), ou seulement si toute la liste est faite.

La migration du serveur est appliquée (27 déc. 2026). L'envoi de courriels est abandonné (décision de l'utilisateur, 1er janv. 2027 ; `supabase/README.md`).

Choix pris sans les demander, réversibles : qui passe la question du cordon le garde ; compte conseillé mais facultatif ; préparation de Montfort inchangée (33 jours) ; Vendredi saint seul à décor nu.

## 7. Ce que la relecture a corrigé

| Était écrit | En vérité |
|---|---|
| *Ami du Clergé*, p. 429 | p. 421 : l'en-tête de la page le dit, entre 420 et 422. Le 429 vient de la table de l'année. À confirmer sur l'image |
| *Flos Carmeli*, latin et français, p. 178-179 | latin p. 178-179, français p. 176 |
| Baptême : « un jour par an » | neuf jours de neuvaine en plus, environ 14 min chacun |
| Bleu et blanc : 1 min 30 | 4 à 5 min et environ 4 min : les Pater et Ave n'étaient pas comptés |
| Cordon « non » : la prière pour la pureté ne restait que le mercredi | contraire à la décision du 26 décembre (chaque jour) |
| « Ce que je choisis » : éteindre les dévotions non cochées | sous « l'essentiel », les cochées restaient cachées |
| Migration serveur « à vérifier » | les documents la disaient non appliquée ; elle l'est depuis le 27 déc. 2026 |
| Saint-Dominique : chapelet « faute de temps » présenté comme équivalent | exception, à présenter comme telle |
| « Imposé ? », « bénit ? » pour saint Michel et saint Joseph | sans effet sur la journée : retirés |
| Réponse « en autre chose » (1 bis) | n'avait aucun effet écrit |
| 12 questions | 9 |
| Vie privée, iPhone, renouvellement de Montfort déjà à date fixe | manquaient |

**Contrôlé dans le texte des livres** : E52 n° 357, 405, 442, 443 ; B1 n° 468, 911-912, 915, 941, 943 ; B2 n° 231, 239, 264, 264 a, 266, règles des tiers-ordres ; Ami 1901 et 1905 ; Brocard ; Montfort 1896 ; Méthode 1785 ; Croiset ; Charland. La formule de La Porte Latine est relue en ligne ; *Regina decor Carmeli* suit bien *Regina pacis* dans le *Manual of the Third Secular Order*. **Non recontrôlé** : Mott 1942 (scapulaire vert) ; la date « 21 sept. 2023 » de La Porte Latine. Rien n'a été relu sur l'image.

## 8. Décisions de l'utilisateur (27 déc. 2026)

Elles priment sur les § 2 et 6.

1. **Scapulaire de saint Michel, chaque soir : la courte prière de La Porte Latine seule** (« Saint Michel archange, de votre
   lumière, éclairez-nous, Saint Michel archange, de vos ailes, protégez-nous, Saint Michel archange, de votre épée,
   défendez-nous. »). Source citée : La Porte Latine, site admis pour les prières courantes ; pas d'indulgence. L'invocation
   de l'Ench. n° 442 n'est pas ajoutée.
2. **Scapulaire brun : « Regina decor Carmeli, ora pro nobis. » une fois, à la fin du chapelet**, avant les litanies (Ench.
   1952, n° 405, p. 289 ; français de Beringer, t. II, Supplément, p. 26).
3. **Neuvaine avant l'anniversaire du baptême : proposée, à cocher** pour les nouveaux ; inchangée pour qui l'a déjà.
4. **Jardin de l'année : une feuille dès une prière cochée**, fleur quand la liste est faite.
5. Jour du baptême (exercice de 1785 ou prière actuelle) : non encore demandé.

## 9. Ce que la relecture sur l'image a corrigé (27 déc. 2026)

Ces corrections priment sur le § 2.

| Était écrit | Sur l'image |
|---|---|
| Beringer, t. II, Supplément, « p. 26-27 » | **p. 26** ; Beringer met une virgule après « Regina » et date de 1922 : suivre l'Enchiridion (sans virgule, 8 nov. 1921) |
| Ench. n° 442, « in prælio ut non pereamus » | « in praelio**,** ut non pereamus in tremendo iudicio » |
| « On pourrait ajouter l'autre invocation… » dit des porteurs du scapulaire de saint Michel | dit des confrères du **Mont-Saint-Michel** (B2 n° 264 a), qui ne parle pas du scapulaire ; le scapulaire relève du n° 264 (archiconfrérie de Rome) |
| *Ami du Clergé*, 2 mai 1901, p. 421 | **p. 420-421** |
| *Flos Carmeli* | « stella maris » en minuscule ; « O Mère aimable », « priviléges » ; citation dans un récit, close par une virgule |
| Formule « épée, ailes, bouclier » | absente aussi de Gallica, de Google Livres et des *Annales du Mont-Saint-Michel* ; aucune forme avec « bouclier » |
| — | prière ancienne possible pour les porteurs du scapulaire brun : Beringer, t. I, n° 463, p. 246 (non ajoutée) |
