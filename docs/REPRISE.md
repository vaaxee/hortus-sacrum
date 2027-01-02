# Reprise du travail (session cloud / téléphone)

À lire en premier par toute nouvelle session Claude, **avec la fiche de passation `docs/CONSIGNES_SESSION_SUIVANTE.md`**. Lire ensuite `docs/PLAN_ETAPES.md`, `docs/LISTE_DU_JOUR.md`, `SOURCES_UTILISEES.md`, `A_FOURNIR.md`.

## Règles absolues

- Aucun texte de prière, de méditation, de vie de saint ou d'indulgence écrit de mémoire. Uniquement des sources anciennes identifiées, recopiées mot pour mot, avec leur référence. Texte introuvable : l'inscrire dans `A_FOURNIR.md` et le demander.
- Prières courantes : seulement sites sédévacantistes et/ou FSSPX (ex. La Porte Latine), ou Catholique de France.
- **Bannis** : Hozana, Aleteia, Notre-Dame de Chrétienté — ne jamais utiliser ni citer.
- Exception : Guéranger, *L'Année liturgique*, transcrit par l'abbaye Saint-Benoît de Port-Valais.
- Éviter l'OCR quand une transcription propre existe ; sinon corriger l'OCR en relisant les scans (archive.org, Gallica).
- **Manuels d'archiconfréries** d'avant Vatican II : sources validées par l'utilisateur (22 nov.). Pour un manuel en
  langue étrangère, on cherche d'abord la version française ancienne de chaque pièce (manuel français, Beringer 1925) ;
  à défaut seulement, **traduction de travail** autorisée par l'utilisateur : original gardé dans la fiche (`anglais`),
  mention `traduction: "Hortus Sacrum, traduction de travail du …, à relire"`, aucune indulgence comptée (can. 934 § 2),
  liste des traductions à relire dans l'audit du manuel.
  Second dépouillement (29 déc., branche `claude/manuels-suite`) : 131 pièces, non branchées ; bilan, douteux et textes
  laissés dans `docs/audits/MANUELS_SUITE_2026-12-29.md`.
- **Recueils des saints, fin du dépouillement** (29 déc., branche `claude/recueils-saints-fin`) : 102 pièces (Eudes, d'Alcantara,
  Olier, Bonaventure), non branchées ; tableau à jour dans `docs/audits/RECUEILS_DES_SAINTS_2026-12-03.md` § 6.
- **Livres de bibliotheque-catholique.com** (décision du 2 janv. 2027 : « tout, doucement, dans cet ordre ») : étape 1 faite, 30 pièces
  (saint Vincent 1808, Huguet 1863, Weber, Prie-Dieu de Ségur) et deux neuvaines au calendrier ; étape 2 faite, cinq neuvaines de plus
  (Bon Conseil, âmes du purgatoire, sainte Thérèse, sainte Philomène, saints Anges ; `NEUVAINES_2026-11-26.md`, point 24) ; restent
  l'octave de saint Joseph (Huguet, *Pouvoir de saint Joseph*), le Rosaire de Mgr Gay, puis les
  livres entiers. `docs/audits/BIBLIOTHEQUE_CATHOLIQUE_TEXTES_2027-01-02.md`.
- Arbitrage : piété, cohérence, praticité, tradition. Tout doit rester modifiable dans l'app.
- Secrets Supabase (VAPID, clé cron) : dans le Vault, jamais dans le dépôt.

## Déploiement

Chaque push sur `main` reconstruit automatiquement https://hortus-sacrum.vercel.app (≈ 30 s ; Vercel : racine `app`, `npm run build`, dont le prebuild lance `scripts/seed.mjs` qui copie `data/` vers `app/static/data`). `deployer.ps1` ne sert plus. Avant de pousser : `npm run check` et `npm run build` dans `app/`.

**Passage d'une version à l'autre** (26 déc., branche `claude/version-a-jour` ; `app/src/lib/mise-a-jour.ts`,
`app/src/service-worker.ts`). Cause mesurée des nouveautés invisibles : une app laissée ouverte et reprise n'était jamais
rechargée (la nouvelle version s'installait derrière, seul un bandeau en haut de page le disait), et chaque version retéléchargeait
34 Mo, 295 fichiers, d'un seul tenant : app quittée avant la fin, tout était à refaire. Désormais :
- la page prend la nouvelle version au premier lien touché, ou au retour dans l'app sur Aujourd'hui, Lecture, Prières, Dévotions et
  Calendrier ; jamais d'elle-même sur une prière, une lecture ou une saisie, et une seule tentative par version (pas de boucle) ;
- l'installation reprend ce qui n'a pas changé (nom à empreinte, ETag) et continue où elle a été coupée ;
- `vercel.json` (deux copies, `app/` et `app/static/`) : un fichier de l'app disparu donne 404, non plus la page d'accueil.
- Dans les deux : `git.deploymentEnabled` : les branches `claude/…` n'ont plus d'aperçu Vercel (30 déc. 2026). Ils usaient le quota
  quotidien de mises en ligne (124 aperçus sur 155 en 24 h). Avant de fusionner : la chaîne du skill `hortus-qa` en local ; après : l'état
  Vercel de `main`.
Test : `app/tests/e2e/mise-a-jour.spec.ts` (deux versions, installation coupée, prière en cours, note en cours de saisie).

## Architecture en bref

- SvelteKit (Svelte 5 runes, adapter-static) dans `app/`, Dexie local-first, imports `#lib/*`.
- **Recherche des prières** (24 déc., branche `claude/recherche`) : `app/src/lib/recherche.ts` (module pur). Accents, ligatures,
  apostrophes et tirets ne comptent pas ; chaque mot saisi est un début de mot ; une seule liste : titre, puis auteur,
  ouvrage ou partie, puis texte (avec un extrait recopié tel quel). Recherche, filtres et place sont gardés au retour d'une
  fiche (`sessionStorage`), pas en venant d'une autre page.
- Données : `data/prieres/sources.json`, `data/recueils/` (hamon, chaignon, breviaire, mois-*, gueranger/index + vNN), `data/calendar/*.json` généré par `engine/hebdo` (champ `tempora`).
- Reprendre une lecture (`app/src/lib/reprise.ts`, `ligne-lue.ts`) : la page d'une pratique garde la place par section et
  paragraphe (`localStorage`, sur l'appareil seulement), propose « Reprendre à : … » en tête, s'y remet d'elle-même après un
  rechargement ou un retour, et l'oublie avec « Fait » ou le lendemain (règle des deux heures de `jour.ts`). Une mise à jour ne
  recharge jamais pendant une saisie. Le mode église garde la ligne lue, à une ligne près.
- Livraison des textes aux appareils existants : étapes de migration dans `app/src/lib/seed.ts` (une méta par étape ; ne pas écraser ce que l'utilisateur a modifié, comparer `modifieLe === DEPART`).
- Polices : livrées avec l'app (`app/static/polices`, `lib/design/polices.css`, licence OFL dans `OFL.txt`), plus rien chez Google.
  ✠ et ☩ manquent à EB Garamond : la famille « Croix » (Noto Sans Symbols) les donne.
  EB Garamond romain écrivait tous les u latins en v (forme locale `locl` de `lang="la"`) : la règle est retirée des trois
  fichiers `ebgaramond-*-normal.woff2` (26 déc., décision de l'utilisateur ; système « LAT » de la table GSUB). Si la police est
  reprise de Google Fonts, refaire ce retrait : `latin-et-texte-agrandi.spec.ts` le vérifie.
- **Barre du bas** (téléphone, modèle choisi le 31 déc.) : Aujourd'hui au milieu dans un médaillon à douze perles, raccourcis à
  l'appui long, barre effacée en descendant : `docs/conception/BARRE_DU_BAS_2026-12-31.md`.
- Texte agrandi à 150 % au téléphone (26 déc.) : les titres (`--hs-t3` à `--hs-t6`) et les noms des onglets ne grandissent que de la
  place disponible, le reste suit le réglage ; à 100 %, rien ne change. Même test.
- `data/recueils/breviaire.json` se régénère par `python3 engine/recueils/breviaire.py` : les conditions et renvois de Divinum
  Officium y sont tranchés par `engine/office/lire.py` (« Divino Afflatu - 1954 »). Aucune `revision` : les recueils sont lus dans le
  fichier livré, pas recopiés dans la base.
- Finitions de l'audit du 24 décembre : la carte de communion est une étape de l'historique (`page.state.carte`), donc le bouton
  retour du téléphone la ferme ; le médaillon des récitations n'ajoute que, seule la case décoche ; décocher ne ramène pas à la
  liste ; les paragraphes latins sont annoncés `lang="la"` au rendu (`langueDuLatin`), sans toucher aux textes.
- Méditation du jour : `app/src/lib/meditations.ts` (livre du mois d'abord — en novembre Berlioux les années paires, Palatin 1877 les impaires, `recueilDuMois` ; le 30 avril, l'ouverture du mois de Marie —, sinon Hamon dimanches et temps forts, Chaignon en semaine ordinaire, celle de l'office du jour passant toujours devant : la Fête-Dieu et son octave avant le parcours, le dimanche avant une date fixe non célébrée ; les autres restent au choix, 29 déc. ; Guéranger = lecture, même règle : celle de l'office d'abord, aucune cachée).
- **L'année au téléphone** (25 déc., branche `claude/annee-telephone`) : sous 700 px, la frise de `calendrier/annee` se range en
  semaines (dimanche en tête, comme la vue de la semaine) : même page, même balisage, disposition en CSS. La case porte la couleur
  **du jour** et son nom (la frise, en page large, garde celle du temps) ; débuts des temps et dévotions sont écrits sous le mois.
  Ouvrir un jour note `m=AAAA-MM` dans l'adresse : au retour, la page revient à ce mois. Toucher la roue mène au mois au téléphone,
  au jour en page large.
- **Clarté du calendrier de l'année** (demande du 26 déc., branche `claude/calendrier-annuel`) : en tête, où l'on en est (jour, office,
  temps et sa fin, prochaine fête de 1re classe, bouton vers la case) ; les mois en miniature, soulignés de leurs temps, groupés par
  année civile ; chaque mois nomme ses temps et ses fêtes par rang (`fetesParRang`, titres du calendrier ; octaves de Pâques et de la
  Pentecôte sur une ligne) ; anneau = jeûne. Les cases portent la couleur **du temps** partout ; celle **du jour**, écrite sous 900 px,
  est au choix (« Couleur des cases », clé locale `annee-couleur`). En page large, chaque dévotion a sa ligne nommée au lieu d'un
  couloir coloré ; sous 900 px (au lieu de 700), les semaines, et les dévotions du mois se déplient. Un arrêt de tabulation par mois,
  flèches pour les jours. Aucune donnée ni règle liturgique touchée.
- **Jeûne et abstinence, vue Mois** (branche `claude/jeune-vue-mois`) : la ligne du bas se calcule sur `jeune_abstinence` du calendrier
  (`observances`, `lib/calendrier.ts`), une ligne par libellé, repris mot pour mot : jeûne et abstinence, jeûne, abstinence, et les
  libellés nuancés (« jusqu'à midi », « sauf là où… ») à part. Plus de « Abstinence tous les vendredis » écrit en dur : rien le
  vendredi 25 décembre 2026, et une abstinence hors vendredi serait dite. Aucune donnée touchée.
- **Dimanche dans l'octave de Noël dit le 30 décembre** (29 déc., branche `claude/note-dimanche-octave`) : quand une fête prend ce
  dimanche (25 au 28 décembre), l'office du 30 le disait sans explication. Présentation seule : hors d'un dimanche, le rang `dim.` se
  montre « semi-double » (`rangAffiche`, `rangLisible` dans `lib/calendrier.ts` ; aussi les dimanches anticipés au samedi) ; une note
  nomme la fête et donne la source (`noteDuReport`, `NoteDuReport.svelte`) sur Aujourd'hui et la page du saint, sans la source en Mois et
  Semaine. Le champ `report` est ajouté à la lecture (`avecReports`) ; `data/calendar`, `Jour.rang` et le moteur ne changent pas.
- **Calendrier lisible sans la couleur** (29 déc., branche `claude/calendrier-sans-couleur`) : en Mois et en Semaine, le nom de la
  couleur est écrit après le rang (« double de 1re classe · noir »), comme sur Aujourd'hui ; il n'était que dans une infobulle, hors
  de portée du doigt. Pastilles cernées d'encre douce, non plus d'or (3:1 au moins, deux directions, jour et nuit, impression
  comprise). Clé de l'année : « or (blanc de 1re classe) », la teinte que `teinte()` donne à ces jours. ✦ est le seul signe des dates
  personnelles (✠ reste aux saints et aux prières). Restent à décider : la légende commune aux trois vues, le rouge des titres. Test :
  `calendrier-sans-couleur.spec.ts`.
- **Lecture au téléphone** (25 déc., branche `claude/lecture-telephone`) : sous 700 px, le texte suivi est au fer à gauche
  (`text-align: var(--hs-appui)`, jamais `justify` dans une page) ; un texte de recueil se rend par `rendreLecture()`, qui
  marque ses paragraphes latins. Mesures : `docs/audits/LECTURE_TELEPHONE_2026-12-25.md`.
- **Couronnes des quêtes** (25 déc., branche `claude/couronnes-quetes`) : couronne de feuillage choisie par l'utilisateur, avec
  l'emblème de la dévotion (`lib/design/Couronne.svelte`, `couronnes-dessin.ts`, qui ne servent plus qu'à « En chemin »). Profil › Couronnes montre aussi
  les quêtes « En cours » au trait (`quetesEnCours`, tout est déduit des coches : séries sans jour manqué, mois, Évangiles). La
  constance n'y paraît pas. L'or en surface n'est admis que là (DESIGN.md).
  Depuis le 1er janvier 2027, l'historique n'est plus relu à chaque coche : lu une fois après l'affichage de la liste, puis tenu à
  jour en mémoire ligne à ligne (`couronnes-memoire.ts`). Mesures : `docs/conception/COURONNES_2027-01.md`, § 2.
  Depuis le 2 janvier 2027, chaque couronne a l'une de cinq formes, avec un tableau (`Recompense.svelte`, `recompenses.ts`) ; la page est
  refaite, une carte s'ouvre et se ferme par le retour du téléphone. Les titres conviennent à tous ; une couronne achevée avant
  le 4 janvier garde le sien. Restent à venir : les médailles nouvelles et cachées, puis les réceptions animées.
- **Introït absent** (24 déc., branche `claude/introit-semaine-sainte`) : le Vendredi et le Samedi saints n'ont pas
  d'Introït (`introit` et `introit_incipit` à `null` dans `data/calendar`) ; l'app montre la station seule. Détail :
  `docs/cahier/DECISIONS_ET_LIMITES.md`, « Introït du jour ».
- **Occurrences rares du calendrier** (24 déc., branche `claude/calendrier-2029-2030`) : Annonciation 2029 remise au 9 avril ;
  9 et 30 décembre 2030 nommés, avec leur Introït. Règles, autres jours touchés et écarts restants à trancher :
  `docs/cahier/DECISIONS_ET_LIMITES.md`, « Occurrences rares ». Suite (25 déc., branche `claude/calendrier-occurrences`) : fêtes qui
  l'emportent sur un petit dimanche, samedis de la Sainte Vierge, dimanche anticipé, commémoraisons ; les points où Divinum Officium
  contredit le calendrier papier de 2026-2027 y sont listés, sans changement. Décisions du 25 déc. (branche
  `claude/saint-samedi-neuvaine`) : le saint du samedi est commémoré sous un dimanche anticipé (4 jours) ; la neuvaine de
  l'Annonciation suit la fête transférée (ancre `{ fete }` de `Quand.autour`). Test : `cd engine && python3 tests/test_occurrences_1954.py`.
- **Fluidité** (24 déc., branche `claude/fluidite`) : ce qui coûte ne se fait que si l'on en a besoin. Détail et mesures :
  `docs/audits/FLUIDITE_2026-12-24.md`. Un texte corrigé **sans monter sa `revision`** n'est pas livré aux appareils déjà amorcés.
- **Textes livrés en deux temps** (31 déc., branche `claude/optimisation` ; mesures : `docs/audits/OPTIMISATION_2026-12-31.md`).
  `scripts/lots.mjs` range `sources.json` en lots : « jour » (tout texte que nomme le programme, ses données ou le code : ce que la
  journée peut montrer), livré avant le premier écran par `amorcer`, et huit « suite » par ouvrage, livrés juste après par
  `livrerLaSuite`. `sources-manifeste.json` (identifiant → `revision` et lot) dit quels lots relire ; `sources.json` n'est plus dans
  le site. Rien à déclarer : `programme/lots.test.ts` refuse qu'une journée demande un texte de la suite. Seuls Aujourd'hui et
  `/pratique/` s'ouvrent sans la suite, les autres pages l'attendent (`sansLaSuite`, `+layout.svelte`) ; la synchronisation aussi,
  mais ce que l'utilisateur note entre-temps entre déjà dans la file d'envoi. La suite ne part qu'après `premierEcran`
  (`attente.ts`) : son écriture ferait attendre ce que l'accueil lit encore ; un appareil déjà servi (`toutEstLa`) n'attend rien. Il le
  reste quand des nouveautés sont refusées (meta `sources-entieres`) : ses pages s'ouvrent, et sa synchronisation se fait sans ces
  textes ; le curseur du compte n'avance pas, pour tout relire une fois qu'ils sont là (`sync.ts › recevoir`). Un texte d'un lot que le
  manifeste n'annonce pas est laissé pour le passage suivant. Un lot refusé par le serveur vaut une coupure : on garde
  ce qui est arrivé et l'app propose « Réessayer ». Livret non reçu (`amorce` absente) : la suite est refusée, tout reprend du début.
  **Un texte encore en route n'est jamais un effacement** (`textesEnRoute`, lu par `rattraper`) ; changer de compte attend la
  suite ; une copie l'attend aussi et se lit d'un seul tenant (`exporter`). Sans réseau, la copie part quand même : sa meta
  « sources » dit ce qui manque, et l'app le livre de nouveau après la restauration.
- **Calendrier livré sans le martyrologe** (31 déc., branche `claude/optimisation`). `data/calendar` ne change pas ;
  `scripts/martyrologe.mjs` sort les éloges à la construction (`calendar/martyrologe/MM.json`, chacun une seule fois) et `jourDu`
  les réunit au jour. `anneeLiturgique` et `moisDu` rendent des `JourDeLAnnee`, sans éloges : pour les lire, passer par `jourDu`.
- **Notes de travail** (29 déc., branche `claude/petits-defauts-affichage`) : `titre`, `usage`, `indulgence` d'une prière, `note`,
  `ref`, `sans_compte` d'une indulgence et `provenance` d'un recueil **se lisent dans l'app** : n'y écrire que ce qui sert à celui
  qui prie. Fautes gardées, lots, scan, fichiers, renvois par identifiant vont dans `note_interne` (ou `notes_internes`,
  `provenance_interne`), jamais affichés. `engine/contenu/notes_internes.py` a fait le tri (relevé avant et après :
  `docs/audits/NOTES_INTERNES_2026-12-29.md`) et se relance sans risque ; `petits-defauts.test.ts` refuse qu'elles reviennent. Un
  doute réel sur une indulgence reste affiché, en mots simples. Même branche, une seule fonction pour chaque chose : `pages()`
  (`sources.ts`, « p. » seulement devant un chiffre), `annonceDuJour()` (`indulgences.ts`), `martyrologe.ts` (marques de la source
  rendues, texte livré intact), `abstinenceDeLAnnee()` (`calendrier.ts`), `leconsDeMatines()` (`office/breviaire.ts`, pour `/saint`).
- **La page qui se déploie** (25 déc., branche `claude/anim-page`) : `app/src/lib/deploiement.ts`, appelé par `onNavigate` dans
  `+layout.svelte`, dessin dans `design/deploiement.css`. De la liste à une prière, la page s'ouvre depuis la ligne touchée (420 ms) ;
  au retour, elle s'y range (340 ms), et la case dessine son brin ensuite. Une page dit qu'elle est prête par `data-prete` sur
  `<main>` ; au-delà de 900 ms, ou sans l'API, ou avec le mouvement réduit, ou pendant le glissement de retour d'iOS, le changement
  est immédiat. Quitter une prière sans la cocher ramène aussi à sa ligne. Pas de vignettes dans la liste : une image par page.
- **Pages aérées** (26 déc., branche `claude/pages-aerees`) : les pages d'Aujourd'hui qui réunissent plusieurs prières s'entrecoupent
  de petites œuvres (trois au plus) et d'ornements ; règles dans `ILLUSTRATIONS_2026-12-24.md`, « Pages aérées ». Calcul pur dans
  `app/src/lib/aeration.ts`, déduit de la composition : ne rien déclarer à côté du programme.
- **Le jour courant** (24 déc., branche `claude/date-du-jour`) : une seule source, `app/src/lib/jour.svelte.ts` (règles pures dans
  `jour.ts`) ; ne plus écrire `iso(new Date())` dans une page, mais `dateDeLaPage()` ou `jourCourant.date`. La liste, les
  calendriers et les dévotions changent à minuit (heure locale) et au retour sur l'app. Une page où l'on prie ou lit
  (`dateDeLaPage({ priere: true })` : pratique, lectures, office, saint, méditation, examen, prière seule) garde le jour où elle a
  été ouverte ; sa coche va à ce jour. Elle passe au jour nouveau après deux heures sans présence (app cachée, appareil en
  veille ou sans aucun geste). `?date=` choisi ne bouge jamais ; seuls s'effacent, au même retour, celui que l'app a posé
  en quittant après minuit une page gardée et celui d'un rappel (`&rappel=1`). Tests : `jour.test.ts`, `e2e/date-du-jour.spec.ts`.
- Rappels push : Supabase `jlbcpkmysmdehjocqzmb`, `supabase/functions/*`, sans compte (identifiant d'appareil).
- **Rappels fiables** (26 déc., branche `claude/rappels-fiables`, SPEC § 7) : `suivreRappels` (`rappels.ts`), appelé par
  `+layout.svelte`, vérifie, réabonne et prépare 30 jours ; état dans `meta` « rappels-etat » (ni synchronisé ni exporté) ; avis et
  proposition dans `AvisRappels.svelte`, sur Aujourd'hui seulement (elle est notée dans `meta` « rappels-propose » après une seconde
  vraiment à l'écran, donc ni sous l'écran d'accueil ni dans un onglet caché, depuis le 29 déc.) ;
  `pushsubscriptionchange` dans `rappels-sw.ts` ; textes dans
  `rappels-textes.ts` ; compte du soir partagé avec Aujourd'hui (`programme/compte.ts`). Côté serveur, **à déployer dans cet ordre** :
  1. migration `20261226180000_rappels_fiables.sql` ; 2. fonction `rappels-appareil` ; 3. fonction `envoyer-rappels` (deux fichiers :
  `index.ts` et `regles.ts`) ; toutes deux sans vérification JWT, comme avant. Avant ce déploiement, l'app neuve marche avec les
  anciennes fonctions (le soir, elle replanifie tout) ; après, l'ancienne app encore installée marche avec les nouvelles.
- Charte : grecque (outremer `#0E0C52`, cobalt) et latine (nacre `#faf5ef` / rubis `#7a1f2b` le jour ; bordeaux `#22080f` / rubis vif `#f08593` la nuit) ; française, refaite le 1er janv. 2027 (blanc `#ffffff` / bleu de roi `#1f3c96` / or le jour ; azur `#0c1a4a` et or la nuit) ; motifs fleur de lys, croix pattée, rinceaux.
- **Mode église** (décision du 22 nov.) : bouton-cierge (`app/src/lib/ModeEglise.svelte`) sur `/pratique/[id]` et `/lecture/office` ; pose `<html data-eglise>` (lecture ×1,3 par `--hs-echelle-eglise`, barre d'onglets, profil, ornements du bandeau et liens « la prière seule » masqués, dans `app.css`), garde l'écran allumé (Screen Wake Lock, repris à `visibilitychange`, relâché à la sortie du mode ou de la page ; sans l'API, le mode marche quand même). Choix gardé sur l'appareil (`hs-eglise`, `apparence.ts`), appliqué seulement sur ces pages. Test : `app/tests/e2e/mode-eglise.spec.ts`.
- **Chapelet de chaque jour** (1er janv. 2027, branche `claude/chapelet-du-jour`) : réglage « Méditer selon le temps et le jour » sur la
  page du chapelet, **éteint au départ** (réponse `chapelet-selon-le-temps`). Allumé : avant chaque dizaine, une ou deux phrases d'un seul livre
  ancien pour les cinq dizaines, à la place du fruit du Rosaire-Vivant ; les mystères du jour restent. Règle, sources et essais :
  `docs/conception/CHAPELET_DU_JOUR_2026-12-31.md`. *Rose mystique*, p. 25, 2e considération
  du 4e mystère joyeux : d'abord laissée dehors, remise mot pour mot par décision de l'utilisateur (1er janv. 2027, « B, la remettre »).
- **Le chapelet grain à grain** (25 déc., branche `claude/anim-chapelet`) : une autre façon de dire les cinq dizaines de
  `prog:chapelet`, en plein écran (`design/ChapeletGrains.svelte`, étape de l'historique `page.state.grains`). Un toucher, un grain.
  Aucun texte propre : titres, offrandes et fins de dizaine sont lus dans les sections de la page (`mystereDe`, `chapelet.ts`), prières
  insérées comprises. Compte gardé sur l'appareil pour le jour et ses mystères (règle de `reprise.ts`) ; il ne coche rien : « Fait »
  reste sur la page. L'écran allumé est désormais dans `veille.ts`, partagé avec le mode église.

## Bibliothèque (14 nov.)

- **Sainte Face** (abbé Janvier, *Manuel de l'Archiconfrérie de la Sainte-Face*, 3e éd., Tours 1895, revue d'après les décrets du Saint-Office ; `vendor/sources/face/janvier.pdf`) : Flèche d'or, amende honorable, consécration, promesses, petite couronne (`janvier:*` dans `data/prieres/sources.json`) ; prière de sainte Thérèse à la sainte Face (Thésaurisons n° 235, 500 jours). Neuvaine, petit chemin de croix, rosaire et petit office faits ensuite ; le 22 nov., dix pièces de plus (litanies de l'Écriture, consécration des membres, actes, louanges, couronnes) avec les manuels du Cœur de Marie (Desgenettes 1852) et de la Garde d'honneur (Bourg 1886) : `docs/audits/ARCHICONFRERIES_FR_2026-11-22.md` (proposition d'intégration à trancher, rien de branché).
- **S. Alphonse, Visites au Saint-Sacrement et à la sainte Vierge** (Lyon, Perisse, 1862, trad. revue par le P. Baudrant) : recueil `data/recueils/liguori-visites.json` (I:0 introduction et prières de chaque visite, J:1…J:31), construit par `engine/recueils/liguori/visites.py` (couche texte Google, traits d'union perdus retrouvés grâce à la seconde lecture Tesseract, mots collés ou coupés d'après le dictionnaire, corrections relues `visites_corrections.json`, décisions `liguori/relecture/`). Lisible dans Méditations → bibliothèque.

## Le latin sous un bouton (31 déc., branche `claude/bouton-latin`)

Une seule langue à l'écran, l'autre sous un bouton, le même partout (`app/src/lib/langues.ts`, `BoutonLangue.svelte`). Le français
d'abord ; le latin d'abord pour la liturgie (`LATIN_DABORD`) et les prières dont l'indulgence demande le latin. Le choix se garde
par prière sur l'appareil (`langues-depliees`). Pour montrer une prière qui a du latin : `rendrePriere()` ; une lecture :
`lecturePliee()`. Listes : `docs/audits/LATIN_SOUS_UN_BOUTON_2026-12-31.md`. Le Bréviaire romain suit la même règle depuis le 1er janvier 2027.

## Chantiers ouverts au 26 novembre (pour la session suivante)

**Lire d'abord `docs/CONSIGNES_SESSION_SUIVANTE.md`** : la fiche de passation. Elle contient l'état de `main`, les décisions
déjà prises qu'il ne faut pas redemander, les chantiers par priorité (neuvaines d'abord), et ce que l'utilisateur
doit fournir ou relire. Les branches `claude/neuvaines`, `claude/prieres-obligatoires`, `claude/archi-lot-a` et
`claude/archi-lot-a-integration` sont fusionnées (PR #82 à #85), comme le travail en cours du psautier de Fillion et
de la Somme.

## Décisions du 2 décembre

- **Petit bréviaire du Sacré-Cœur au masculin** : ce qui désigne la personne qui prie passe au masculin ; le texte
  imprimé reste dans `corps_source`. Ni Marie, ni la sainte, ni l'âme ne sont changées. Cas douteux tranchés le même
  jour : les paroles du Christ à sainte Marguerite-Marie au masculin (« mon fils », « je t'ai choisi ») ; « épouse »
  (sens mystique, dit par celui qui prie) → « serviteur » ; maximes du mercredi et Épître au masculin ; D3 (image nuptiale
  dans les paroles du Christ) : « Je t'ai choisi pour serviteur », mais « le lit de mes épouses » et « une épouse
  infidèle » restent comme dans le livre : `docs/audits/MASCULIN_BREVIAIRE_SC_2026-12-02.md`.

## Hors ligne (27 nov.)

Demande de l'utilisateur : l'app doit marcher sur un téléphone **sans carte SIM**, donc souvent sans réseau.

- **Service worker** (`app/src/service-worker.ts`) :
  - la page unique (`/`) est préchargée et sert toutes les navigations depuis le cache ;
  - les chemins sont absolus (`paths.relative = false` dans `vite.config.ts`), sinon la page gardée cherchait ses
    fichiers dans `/lecture/_app/` ;
  - un cache à part (`hortus-donnees`), gardé d'une version à l'autre, contient les recueils et les jours du
    Bréviaire. La page demande (`tout-garder`) de les télécharger d'avance, ~26 Mo, tant qu'il y a du réseau ;
  - de l'Écriture (1ᵉʳ janv.), les quatre Évangiles et les psaumes s'installent avec l'app (la journée s'en sert sans réseau) ;
    les autres livres suivent, comme la Somme, et d'abord ceux des messes des huit semaines à venir (`livresAVenir`) ;
  - la Somme (1ᵉʳ janv.) : son index s'installe avec l'app, ses questions sont prises d'avance ensuite, comme les recueils ; un
    appareil déjà installé garde les siennes (`reprendreDesAnciennes`, avant que l'ancienne version soit effacée) ;
  - pour le reste, le réseau est borné à 8 s.
- **Ouverture** : elle n'attend plus la session Supabase, qui pouvait attendre jusqu'à 30 s sans réseau. La
  synchronisation ne part pas hors ligne. Le stockage persistant est demandé au navigateur.
- **Test** : `tests/e2e/hors-ligne.spec.ts`.
- **Grandes images (31 déc., décision de l'utilisateur)** : Profil › L'application › Sans réseau › « Garder aussi les grandes images » (éteint
  d'office, propre à l'appareil, poids mesuré à la construction) prend `/oeuvres/` après tout le reste ; décocher arrête
  sans rien effacer. Il laisse toujours 50 Mo libres, pour que les notes et les coches s'enregistrent encore. Test : `tests/e2e/grandes-images.spec.ts`.
- **Attention** : `vite preview` ne sert pas `/index.html` (404). Ne jamais ajouter ce chemin au préchargement : un
  seul fichier en échec fait échouer toute l'installation du service worker.
- **Première visite (30 déc., branche `claude/premiere-visite`)** : l'attente est écrite dans `app.html`, sans script ; à la
  première visite, le service worker s'installe après l'ouverture de l'app (`lib/hors-ligne.ts` : l'enregistrement de SvelteKit est
  coupé dans `vite.config.ts`). Un fichier manquant faute de réseau se dit (`PasEncoreLa.svelte`), et n'est plus pris pour un jour
  sans texte. Mesures et détails : `docs/audits/PREMIERE_VISITE_2026-12-30.md`.
- **L'essentiel d'abord pour les nouveaux (30 déc., décision de l'utilisateur)** : une installation nouvelle sans réponse à la
  question du temps commence par « L'essentiel » (`seuil-depart`, `seuil.ts`) ; qui utilisait déjà l'app ne voit rien changer.
  Règles et cas : `docs/conception/PREMIERE_OUVERTURE.md` › Lot 4.

## Bréviaire en français, Hugueny : lot 0 (31 déc., branche `claude/breviaire-hugueny`)

Prime et Complies de l'Ordinaire, *Quicumque* et antiennes de ces heures au Psautier :
`data/office/breviaire-fr/hugueny/ordinaire.json`, non branché, contrôlé par `engine/office/test_hugueny.py`. Décisions de
l'utilisateur, format et suite : `docs/conception/plans/BREVIAIRE_HUGUENY_2026-12-29.md`, § 7 et 8.

**Lot 1, premier morceau** (31 déc., branche `claude/breviaire-hugueny-lot1`) : Ordinaire de Laudes, Tierce, Sexte, None et Vêpres,
`hugueny/ordinaire-jour.json`, même essai, non branché (plan, § 9). **Deuxième morceau** (branche
`claude/breviaire-hugueny-psautier`) : Psautier de ces heures, `hugueny/psautier-jour.json` (plan, § 10). **Troisième morceau**
(branche `claude/breviaire-hugueny-matines`) : Matines, `hugueny/matines.json` (plan, § 11). **Lot 2** (branche `claude/breviaire-hugueny-commun`) : Commun des saints, un
fichier par morceau, `hugueny/commun-*.json` (plan, § 12 ; les quatre morceaux sont faits : Apôtres et Évangélistes, martyrs, confesseurs, vierges à souverains pontifes). **Lot 2 fini.**

**Affichage** (1er janvier 2027, branche `claude/breviaire-hugueny-affichage`) : Ordinaire, Psautier, Matines et Commun en regard du
latin, sous le bouton « Français », **replié au départ** comme ailleurs (règle du 31 déc.). `seed.mjs` écrit un fichier par heure
(`static/data/office/breviaire-fr/hugueny/<heure>.json`), chargé seulement quand on ouvre le français de cette heure ;
`app/src/lib/office/hugueny-fr.ts` pose chaque ligne en face de son latin, et laisse le latin seul quand le livre n'a rien.
Dans la donnée, `fr` reste la forme imprimée ; `a_l_ecran` dit les mots remplacés à l'affichage (le nom du saint). `temps-pascal.json`
est calculé (`engine/office/hugueny_pascal.py --ecrire`) : ne pas le corriger à la main. Détail : plan, § 13.
**Coquilles du livre** (1er janvier 2027) : vingt et une des vingt-deux de la liste, corrigées à l'écran par `a_l_ecran` (accord de l'utilisateur, « 22
coquilles : tout corriger. ») ; `fr` garde la forme imprimée ; tableau dans l'audit. Une coquille nouvelle se soumet avant d'être corrigée.

**Propres, Carême du temps** (1er janvier 2027, branche `claude/hugueny-careme`) : `hugueny/careme-temps.json`, 630 pièces, des Cendres
au samedi avant la Passion (fasc. V et VI ; plan, § 14). **Temps de la Passion** (même jour, branche `claude/hugueny-passion`) : `hugueny/passion-temps.json`,
358 pièces, jusqu'au mercredi saint (fasc. VI ; plan, § 15). **Saints de février et mars** (même jour, branche
`claude/hugueny-saints-fevrier-mars`) : `hugueny/saints-fevrier-mars.json`, 633 pièces, du 1er février au 24 mars (fasc. II à IV des saints ;
plan, § 16). **Triduum et octave de Pâques** (même jour, branche `claude/hugueny-triduum-paques`) : `hugueny/paques-temps.json`, 497 pièces
(fasc. VII du temps ; plan, § 17). **Septuagésime** (même jour, branche `claude/hugueny-septuagesime`) :
`hugueny/septuagesime-temps.json`, 437 pièces, jusqu'au mardi de la Quinquagésime (fasc. IV et V du temps ; plan, § 18). **Saints du 14 au 31
janvier** (même jour, branche `claude/hugueny-saints-janvier`) : `hugueny/saints-janvier.json`, 235 pièces (fasc. II des saints ; plan, § 19).
**Épiphanie et temps après l'Épiphanie** (2 janvier, branche `claude/hugueny-epiphanie`) : `hugueny/epiphanie-temps.json`, 637 pièces, du 5 janvier au soir au
samedi avant la Septuagésime (fasc. III et IV du temps ; plan, § 20).
**1er-5 janvier** (2 janvier, branche `claude/hugueny-circoncision`) : `hugueny/circoncision-temps.json`, 344 pièces, Circoncision, Saint Nom de Jésus,
octaves, vigile de l'Épiphanie (fasc. II du temps ; plan, § 21). Ses 13 coquilles sont corrigées à l'écran (accord du 2 janvier 2027). Janvier à l'octave de Pâques est fini.
**Temps pascal, 1** (2 janvier, branche `claude/hugueny-temps-pascal-1`) : `hugueny/quasimodo-temps.json`, 565 pièces, de Quasimodo au samedi de la IIIe
semaine après Pâques, saint Joseph et son octave compris (fasc. VIII du temps ; plan, § 22). Ses 19 coquilles sont corrigées à l'écran (même accord), et un endroit du latin du
14 avril à vérifier : audit. **Saints d'avril** (2 janvier, branche
`claude/hugueny-saints-avril`) : `hugueny/saints-avril.json`, 149 pièces, Annonciation comprise (fasc. IV des saints ; plan, § 23). Ses neuf coquilles sont corrigées à l'écran (même accord).
**IVe dimanche après
Pâques à la veille de l'Ascension** (2 janvier, branche `claude/hugueny-rogations`) : `hugueny/rogations-temps.json`, 203 pièces (fasc. IX, pp. 4-66 ; plan, § 24) ;
quatre coquilles corrigées (PR à part) ; latin du 14 avril corrigé. **Ascension à la vigile de la
Pentecôte** (2 janvier, branche `claude/hugueny-ascension`) : `hugueny/ascension-temps.json`, 311 pièces (fasc. IX, pp. 64-203 ; plan, § 25) ; six coquilles à
soumettre ; latin des 13 et 14 mai corrigé. **Pentecôte et son
octave** (2 janvier, branche `claude/hugueny-pentecote`) : `hugueny/pentecote-temps.json`, 190 pièces (fasc. X, pp. 4-62 ; plan, § 26) ; coquilles des fascicules IX et X corrigées à l'écran (2 janvier) ;
latin du 19 mai corrigé. **Saints de mai** (2 janvier, branche
`claude/hugueny-saints-mai`) : `hugueny/saints-mai.json`, 286 pièces (fasc. V des saints, pp. 8-123 ; plan, § 27) ; huit coquilles corrigées. **Trinité et Fête-Dieu** (2 janvier, branche
`claude/hugueny-trinite`) : `hugueny/trinite-temps.json`, 495 pièces (fasc. X, pp. 60-216 ; plan, § 28) ; huit coquilles corrigées ; dix fautes du latin corrigées. **Sacré-Cœur et son octave** (2 janvier, branche
`claude/hugueny-sacre-coeur`) : `hugueny/sacre-coeur-temps.json`, 286 pièces (fasc. XI, pp. 4-146 ; plan, § 29) ; cinq coquilles corrigées ; dix autres fautes du latin corrigées. **Saints du
28 mai au 26 juin** (2 janvier, branche `claude/hugueny-saints-juin`) : `hugueny/saints-juin.json`, 251 pièces (fasc. VI des saints, pp. 6-126 ; plan, § 30) ;
douze coquilles corrigées, deux à soumettre (« Calendes de Juin » pour *Júlii*, pp. 82 et 94) ; huit fautes du latin corrigées. **Suite** : semaines après la Pentecôte (fasc. XI, pp. 147 et suivantes, puis XII), puis le reste de l'année.
**Règle de l'utilisateur, 2 janvier 2027** : les fautes évidentes du livre imprimé (accents, lettres, points, guillemets) se corrigent à l'écran sans être
soumises ; forme imprimée et page gardées (`fr`, `a_l_ecran`, audit). On soumet seulement les cas douteux et ceux qui changent le sens (un nom, un chiffre, un mot
pour un autre).
Les 64 coquilles des cinq premiers lots de propres sont corrigées à l'écran (accords du 1er janvier 2027) : audit. Trois mots du latin de Divinum
Officium suivent le bréviaire imprimé : table `engine/office/corrections_latin.json`, appliquée à la génération ; toute correction du latin passe par elle.
Celles des saints de janvier (14, le n° 12 est laissé) et de l'Épiphanie (12) le sont aussi (accord du 2 janvier 2027).
Latin des 18 et 29 janvier : cinq endroits de plus dans la table
(accord du 2 janvier 2027, branche `claude/latin-janvier`), contrôlés sur un bréviaire de 1942 ; 28 et 30 janvier laissés, le latin livré est bon.
Accord du 2 janvier 2027 : « S. Hieronymi Presbyteri » pour « Presbyteris », titre de S. Jérôme, d'après le bréviaire de Tournai, 1942.

## IXe leçon et jours dans l'octave (2 janv. 2027, branche `claude/propre-de-france`)

Le moteur de Divinum Officium donnait, le 5 juin 2027 (Marie Reine), une IXe leçon tirée du jour dans l'octave du Sacré-Cœur. Les Rubriques
générales du Bréviaire l'interdisent (tit. IX, n. 10) : « nec etiam nona Lectio legitur de die infra Octavam, quando de ea fit commemoratio […]
licet habeat Evangelium proprium et Homiliam ». `engine/office/breviaire.py` corrige la condition dans une copie du moteur (`moteur_corrige`) ;
la IXe leçon est celle de S. Boniface, « pro hoc Festo simplificato » (bréviaire de 1942, p. 598-599). Seul jour touché en 2026-2027 ; neuf
autres de 2028 à 2031 : 31 mai, 24 et 29 juin 2028 ; 9 juin 2029 ; 31 mai, 24 et 29 juin, 2 juillet 2030 ; 24 juin 2031. Les fichiers sont renumérotés (paragraphes
communs), sans autre changement de texte. `test_breviaire.py` s'arrête si le dépôt de Divinum Officium manque : il passait alors sans
comparer une seule oraison.

## Communion des Vendredi et Samedi saints (29 déc., branche `claude/vendredi-saint-communion`)

`cartesDuJour()` (`app/src/lib/communion.ts`) dit quelles cartes le jour offre : le Vendredi saint, la communion spirituelle seule ; le
Samedi saint, les deux, avec la règle dite en une ligne (Code de 1917, can. 867 ; Missel de 1920). Tout bouton « Communion » nouveau
passe par elle. Les rappels ne parlent pas de communier. Détail : `docs/conception/CARTE_COMMUNION_2026-12-24.md`.

## Psaumes du Bréviaire en regard (29 déc., branche `claude/psaumes-versets-en-regard`)

Le français de Fillion glissait parfois d'une ligne sous le latin (Ps 92 aux Laudes de Noël) : il était rangé d'après les numéros
de lignes de Divinum Officium, qui coupe pour le chant. Chaque verset est désormais en face de la ligne où il commence, lue mot à
mot dans la Vulgate livrée : `engine/recueils/relecture/fillion/aligner.py` (champs `ligne_la` et `rang_la`), 92 versets
déplacés, aucun mot changé. Ne pas corriger ces champs à la main : relancer le script. Mesure et liste :
`docs/audits/PSAUMES_EN_REGARD_2026-12-29.md`.

## Impression : les encres du jour, le nom à l'aise sous l'arc (29 déc., branche `claude/impression-grandes-fetes`)

Les jetons de nuit (`tokens.css`, `habits.css`, `grecque.css`) ne valent plus que pour l'écran (`@media screen`), comme
la direction française l'écrivait déjà : **le papier prend toujours le jour**, dans les trois directions. Toute nouvelle règle de nuit
s'écrit de même. Sur papier, pas de transition (l'encre de nuit y paraissait encore), et le nom de la fête se mesure à la largeur de
l'arche (`Arche.svelte`), avec ou sans habit. Essai : `tests/e2e/impression-fetes.spec.ts`.

## Martyrologe : la liste de 1954 (29 déc., branche `claude/martyrologe-1954-suite`)

Les éloges du jour suivent la liste latine de 1954, dans son ordre et selon l'année (`do.liste_1954`, `do.martyrologe_1954`) : quatre éloges
de 1955 ou 1960 retirés, deux montrés en latin seul (6 et 29 juillet), février bissextile juste (vigile de S. Matthias le 24). Quatorze
clés de la liste sont vides dans la source, en latin aussi : à voir sur un Martyrologe imprimé (`A_FOURNIR.md`). Années 2025-2031 régénérées ;
le test compare l'ordre et le latin à Prime du Bréviaire livré.

## Guéranger : latin et français remis à leur place (30 déc., branche `claude/gueranger-colonnes-melees`)

Première tranche, tomes I à XI et XV (68 lectures, dont saint Alban au t. XII) : les colonnes mêlées par la lecture automatique sont relues sur
l'image. Relues trois fois de plus le 1er janvier 2027 (2 311 corrections), puis les 1 030 dernières pages, en entier (branche
`claude/gueranger-pages-restantes`, 275 mots et 30 suites d'alinéas). Tomes XII à XIV et fin du t. XV : faits le 2 janvier 2027
(branche `claude/gueranger-tomes-12-14`, 49 lectures, 810 pages). `app/src/lib/gueranger-colonnes.test.ts` garde les quinze tomes. Liste, coquilles gardées, pages non relues : `docs/audits/GUERANGER_COLONNES_2026-12-30.md`.

## Guéranger : chaque jour sa lecture (2 janv. 2027, branche `claude/gueranger-jours-propres`)

Le découpage d'origine avait laissé 113 jours à la suite d'un autre : la Chandeleur sous saint Pierre Nolasque, saint Martin sous le 9 novembre,
presque tout le temps pascal sous le 2e dimanche après Pâques. Chaque jour a maintenant sa lecture (`jours_separes.tsv`), **ajoutée en fin de
tome** : aucun rang ne change, les corrections de l'utilisateur restent à leur place. Fêtes de dimanche mises à leur date de 1954. Essai :
`app/src/lib/gueranger-jours.test.ts`. Détail et textes encore absents : `docs/audits/GUERANGER_JOURS_2027-01-02.md`.

## Oraison à saint Gabriel (29 déc., branche `claude/oraison-saint-gabriel`)

Décision de l'utilisateur : dite le mardi, l'oraison ne nomme plus la fête ; en français, « que, l'honorant sur la terre, nous ressentions
sa protection dans le ciel ». Texte à part (`hortus:saint-gabriel-hors-de-sa-fete`), dit le mardi et à la neuvaine ; le 24 mars garde
l'oraison du livret, mot pour mot (`jardin:a-saint-gabriel-archange`).

**Latin : décision du 30 déc. 2026** (branche `claude/saint-gabriel-commemorationem`) : hors de la fête, « qui **commemorationem** ejus
celebramus » au lieu de « festum » ; aucun autre mot ne change, et le 24 mars garde « festum ». Rubrique du Missel, en tête du *Proprium de
Sanctis*, pour les messes votives : « immutantur voces *natalis, natalitium, festivitas* in *commemoratio, memoria* » (Ratisbonne, Pustet,
22e éd., 1939, p. [461], vu sur l'image ; même texte en 1920). Elle ne nomme pas « festum », mais l'édition de 1920 (p. 567, recomposition en ligne)
imprime « festum (commemorationem) » dans l'oraison même ; l'édition Pustet (p. 543) n'a que « festum ».

**Indulgence** (Ench. 1952, n° 449, 3 ans, formule avec « festum ») : comptée le 24 mars seulement. Hors de la fête elle est incertaine : le
changement ne la fait cesser que s'il touche à la substance (S. Pénit., 26 nov. 1934, Ench. p. XVI), et rien de trouvé ne tranche pour ce mot.
La prière le dit (`sans_compte`) ; elle n'est plus comptée.

## Martyrologe latin de 1954 (29 déc., branche `claude/martyrologe-latin-1954`)

`martyrology()` (`engine/hebdo/do.py`) suit les conditions « (rubrica …) » de Divinum Officium : 169 éloges latins rendus à l'état de
1954, 5 latins de 1955 ou 1960 retirés, 3 jours où le français se répétait. Années 2025-2031 régénérées ; test
`engine/tests/test_martyrologe_1954.py`. Audit : `docs/audits/MARTYROLOGE_LATIN_1954_2026-12-29.md`.

## Guéranger chez Oudin, et « Cour » pour « Cœur » (29 déc., branche `claude/provenance-gueranger-oudin`)

L'exemplaire d'archive.org est de **H. Oudin (Paris et Poitiers)**, non de Mame : année et édition de chaque tome lues sur la page de titre
(`EDITIONS`, `engine/recueils/gueranger.py`). « Cour » lu pour « Cœur » ou « pour » : quatre passages corrigés d'après l'image, et la
table de Hamon (`engine/recueils/relecture/cour_29dec/corriger.py`). Reste celui du Petit bréviaire du Sacré-Cœur, image à fournir
(`A_FOURNIR.md`). Non traités : « Coeur » sans ligature, capitales sans accents.

## Coquilles de la bibliothèque (29 déc., branche `claude/coquilles-bibliotheque`)

Décision : une coquille évidente du livre est corrigée (forme imprimée gardée dans `note_interne`), une orthographe ancienne est gardée,
un cas sans image reste tel quel. Outils et décisions : `engine/recueils/relecture/bibliotheque/` ; test : `coquilles.test.ts` ; audit :
`docs/audits/COQUILLES_BIBLIOTHEQUE_2026-12-29.md`. **Fait** : les prières de la journée ; saint Anselme, t. I
et II, entier ; saint Alphonse (1841), relu une seconde fois en entier le 1er janv. 2027 ; les petits recueils. **Reste** : le Petit bréviaire du Sacré-Cœur (image à fournir), et les
recueils de lecture et l'office français, en liste seulement (`liste_lectures.tsv`, triée dans
`liste_lectures_triee.tsv` : 1 567 fautes probables hors Chaignon).

## Compte et données gardées (26 déc., branche `claude/connexion-mot-de-passe`)

Demande de l'utilisateur : une app supprimée puis réinstallée doit retrouver ses données. Décision : courriel et mot de passe ; mot de
passe oublié par code reçu par courriel et saisi dans l'app. La connexion par code reste comme secours.
- **Côté serveur** (`supabase/README.md`) : la migration `collection_reglages` et les réglages d'authentification (compte ouvert sans
  attendre de courriel, mot de passe de 8 caractères) sont **appliqués en production depuis le 27 déc. 2026**. **Envoi de
  courriels abandonné** (décision de l'utilisateur, 1er janv. 2027 : « on abandonne de brancher les courriels ») : ni service d'envoi, ni
  réglage. « Mot de passe oublié » et la connexion par code restent fermés ; ne plus le proposer.
- **Où** : « Mon compte » en haut du Profil (`MonCompte.svelte`) ; « Retrouver mes données » sur l'accueil d'une app neuve ; un avis dans
  le Profil, refermé une fois pour toutes (`AvisCompte.svelte`).
- **Ce qui est gardé** : ce que l'utilisateur a touché, dans toutes les tables (textes modifiés ou ajoutés, pratiques, programme, recueils,
  méditations, fêtes, notes, coches, versions, examens), et la collection « reglages » : inventaire unique dans
  `sync-reglages.ts`. **Toute nouvelle clé `meta` ou `localStorage` y est à classer** (compte, livraison ou appareil). Restent sur
  l'appareil : l'abonnement aux notifications (à réactiver après une réinstallation ; les heures reviennent), les marques de livraison, les textes
  livrés non modifiés (l'app les a déjà).
- **Qui l'emporte** (`sync-fusion.ts`) : le plus récent ; la base livrée d'une app neuve n'écrase jamais le compte ; une vieille copie du
  compte ne fait pas reculer une révision livrée ; ce qui a été saisi avant la connexion est ajouté au compte, et la version perdante va
  dans l'historique. Autre compte sur le même appareil : rien n'est mêlé sans un choix.
- Tests : `sync.test.ts` (faux serveur), `sync-reglages.test.ts`, `compte.test.ts`, `e2e/compte.spec.ts` (Supabase intercepté).
- **Rien ne se perd (31 déc., branche `claude/securite-donnees`)**, sans changement de base ni de serveur. Audit :
  `docs/audits/SECURITE_DONNEES_2026-12-31.md`.
  - *Deux appareils* (choix 1A de l'utilisateur) : deux versions d'une note libre (jour, intentions) se gardent l'une sous l'autre
    (`notes-libres.ts`) ; pour une prière, la plus récente s'affiche et l'autre va dans l'historique ; examens et listes se réunissent.
    Chaque attente de `sortie` retient dans `connues` les versions dont elle descend : c'est ce qui distingue un conflit d'une suite.
  - *App fermée trop tôt, mémoire pleine* : les clés pas encore en file attendent dans `sync-a-noter` ; l'app dit que la mémoire est
    pleine (`place.ts`) ; la note tapée reste à l'écran (`NoteLibre.svelte`).
  - *Sauvegarde* : le fichier porte aussi les réglages locaux ; il est vérifié avant tout changement ; une table absente du fichier
    n'est plus vidée ; « Fusionner » garde tout ; « Revenir à l'état d'avant ».
  - *Sans compte* (choix 2A) : un seul avis dans Aujourd'hui après une semaine, fermé une fois pour toutes (`sans-compte.ts`).
  - *Mot de passe oublié* (choix 3A) : remplacé par la décision du 1er janv. 2027 (plus haut) : `static/secours.json` reste à `courriel: false`, et
    l'app dit qu'elle ne peut pas remplacer un mot de passe oublié.

## Clair ou sombre selon l'heure (28 déc., branche `claude/theme-selon-heure`)

Décision de l'utilisateur : bascule **allumée d'office**, sombre à 17 h, clair à 7 h, heures réglables, option que l'on peut
éteindre (Profil › Apparence). Un thème choisi à la main vaut jusqu'à la bascule suivante ; `hs-theme` n'est jamais réécrit
par la bascule (le choix d'avant la mise à jour revient en décochant la case). La page restée ouverte bascule, et au retour
au premier plan. Quatre clés synchronisées (`hs-theme-heure`, `-soir`, `-matin`, `-choisi`). **Les tests Playwright éteignent
la bascule** (`storageState` de `playwright.config.ts`), sauf `theme-heure.spec.ts` et `compte.spec.ts`. Détail :
`docs/conception/THEME_SELON_HEURE_2026-12-28.md`.

## Questionnaire du début : le temps, puis les prières à cocher (1er janv. 2027, branche `claude/questionnaire`)

Conception : `docs/conception/QUESTIONNAIRE_2027-01.md`. Il remplace les sept questions du lot 4 ci-dessous.
- **Parcours** : temps (l'essentiel, un peu plus, tout), trois pages de cases, « Votre journée », entrée. Les quatre prières (matin,
  Angélus, chapelet, soir) sont toujours là ; « Passer » et « Plus tard » les laissent seules (`seuil-depart` = `quatre`).
- **Un seul système** : le temps est le rang habituel ; une case note seulement son écart (`choix:<id>` dans les réponses).
  Catalogue et calcul : `choix.ts` ; écriture : `choisir.ts` ; Profil : `/profil/prieres/choisir`.
- **Ajouter une entrée au programme** oblige à la ranger dans une case de `choix.ts` (`choix.test.ts` la nomme sinon).
- **Qui a déjà l'app** : rien ne change tant qu'aucune case n'est touchée (essai sur l'année entière).
- Aujourd'hui ne compte plus comme « laissé de côté » ce que le choix habituel n'a pas pris ; seul un choix d'un jour se compte.

## « Vos réponses » et socle du questionnaire (27 déc., branche `claude/reponses-socle`)

Conception et plan des lots : `docs/conception/PREMIERE_OUVERTURE.md` (lots 1 à 4 faits, 5 à 7 à faire).
- **Mécanisme** : une clé `reponses` dans `Quand` (modèle d'`examen_actif`, pas de second système de règles) ; réponses dans
  `meta['profil-reponses']` (`reponses.ts`), synchronisées avec la collection « reglages » et réunies réponse par réponse ; fournies à
  `journee()` par `Contexte.reponses` dans Aujourd'hui, les rappels (deux appels) et l'Historique.
- **Règles** : sans réponse, la journée est celle de tous (test sur l'année) ; seul un « non » retire une ligne ; une réponse ne vaut
  qu'à partir de son jour (l'Historique ne marque rien « manqué » avant) ; une ligne existante se garde par
  `sauf: { reponses: { cle: 'non' } }`, une ligne nouvelle s'ouvre par `reponses: { cle: [...] }`, posée sur `insertion.quand` pour
  une prière insérée.
- **Dans le Profil** (`VosReponses.svelte`) : scapulaire brun (et office changé ou non), médaille miraculeuse, scapulaire de saint
  Michel, cordon de saint Joseph, temps de chaque jour. Effets livrés : cordon « non » (plus de sept Gloria ni de renouvellement ; la
  prière pour la pureté reste chaque jour, `prog:purete-saint-joseph`), médaille « non » (plus de supplique du 27 ni de rappel),
  temps (`seuil-habituel` dans `seuil.ts`, et rang de surcouche `ReglageProgramme.rang` pour « ce que je choisis »).
- **Lot 3, textes (27 déc. 2026, décisions de l'utilisateur du même jour).** Scapulaire brun, imposé ou porté : *Regina decor
  Carmeli, ora pro nobis*, puis le français de Beringer, **une fois, à la fin du chapelet**, avant les litanies du jour
  (`prog:reine-du-carmel`, point `fin` de `prog:chapelet` ; Ench. 1952, n° 405, 300 jours comptés, formule latine en tête).
  Scapulaire de saint Michel : **la courte prière de La Porte Latine seule**, chaque soir (`prog:saint-michel-du-soir`, point
  `fin` de la prière du soir, avant le *Sub tuum*) ; prière courante, sans indulgence, jamais dite ancienne ; l'invocation de
  l'Ench. n° 442 n'est pas ajoutée. Les deux conditions sont sur `insertion.quand`. *Flos Carmeli* du 16 juillet : **mis** (décision
  de l'utilisateur du 27 déc. : « prends celle tradi qu'on trouve sur internet ») : `prog:flos-carmeli`, point `fin` de la prière
  du matin, condition `dates: 07-16` et réponse « imposé » ou « porté » sur l'insertion ; texte `carmes1953:flos-carmeli`, latin du
  missel des Carmes de 1953 (deux strophes, relu sur l'image), français de La Porte Latine ; sans indulgence. Un français ancien
  et la forme longue restent dans `A_FOURNIR.md`. Le titre du mercredi nomme encore le cordon (décision à
  prendre).
- **Lot 4, première ouverture (27 déc. 2026).** Sur une app neuve seulement (ni compte, ni date, ni coche, ni note), un
  parcours s'ouvre une fois (`app/src/lib/ouverture/`, chargé à part) : bienvenue (« Commencer », « J'ai déjà un compte »,
  « Plus tard »), sept questions une par écran (scapulaire brun et Office changé, médaille, saint Michel, cordon, baptême,
  autres sacrements, temps de chaque jour), « Votre journée » tirée de `journee()` avec et sans les réponses, « Garder vos
  réponses » (le même « Mon compte »), « Entrer au jardin ». « Passer » n'écrit aucune réponse ; l'avancement seul est noté
  (`noterParcours`). **Aucun stockage de plus** : `repondre()`, `db.fetes` par `dates-profil.ts` (dates en trois champs, année
  facultative ; `communion-solennelle` ajoutée), `seuil-habituel` et rang de surcouche par `vos-reponses.ts`. **Neuvaine avant
  l'anniversaire du baptême : proposée, à cocher** (clé `neuvaine-bapteme` ; `sauf` sur `prog:neuvaine-quatorze-auxiliaires` ;
  sans réponse, elle reste comme avant). Un utilisateur actuel ne voit rien s'ouvrir : un lien refermable sur l'écran
  d'accueil. « Plus tard » : l'accueil du jour, qui propose ensuite « Reprendre mes questions (4 sur 7) ». L'arche de
  l'illustration est la barre d'avancement (un rameau par question ; portique à tesselles en grecque). Illustrations :
  œuvres anciennes déjà livrées, créditées ; sainte Thérèse d'Avila tient lieu de Notre-Dame du Mont-Carmel, à fournir.
- **`docs/cahier/CONTEXTE.md`, « Pas de scapulaires »** : cela visait le livret ; la demande du 27 déc. l'emporte pour l'app.
- **Corrigé au passage** : les rappels à heure fixe et l'Historique ignoraient les dates du profil ; les rappels à heure fixe
  sonnaient pour des lignes cachées par le rang du jour.
- Tests : `programme/reponses.test.ts`, `rappels.test.ts`, `sync.test.ts`, `ouverture/parcours.test.ts`, `e2e/vos-reponses.spec.ts`,
  `e2e/premiere-ouverture.spec.ts`.

## Régler le rang de chaque ligne (27 déc., branche `claude/regler-rang`)

Demande de l'utilisateur : « un truc pour régler ce qui est dans optionnel ». Aucun système de plus : le champ
`ReglageProgramme.rang` de la surcouche (PR #254), lu par `appliquerReglages`.
- **« Régler le programme »** (`routes/programme/+page.svelte`) : chaque ligne active qui a sa page sur Aujourd'hui porte trois
  boutons, **Principale / Ordinaire / Optionnelle** (`RANGS[].simple` dans `rangs.ts` : praecipua, pia, supererogatoria). Le rang
  livré est dit (« Rang par défaut. », ou « Par défaut : ordinaire. » avec « Revenir au défaut ») ; une ligne sans rang
  déclaré est ordinaire. Choisir le rang livré efface le réglage. Une phrase en tête lie ces rangs aux trois boutons du bilan
  du jour (« Præcipua tantum », « Sine supererogatoriis », « Omnia »). Les prières insérées dans une autre page n'ont pas de
  rang à elles : elles suivent leur hôte.
- **Prière principale rétrogradée** : rien n'est bloqué (choix de l'utilisateur), l'écran le dit (« Prière principale du
  programme : elle ne paraîtra plus avec « Præcipua tantum ». »).
- **Un seul chemin d'écriture** : `reglerRang(id, rang?)` dans `vos-reponses.ts` ; `garderAvecLEssentiel` (« Vos réponses »,
  première ouverture) l'appelle. La dernière écriture l'emporte, les deux écrans lisent le même champ. Quitter « ce que je
  choisis » ne retire que le rang « principale » des trois dévotions proposées là, comme avant.
- **Ajouts personnels** : `appliquerReglages` leur applique aussi `rang` (il était ignoré pour eux).
- **Aujourd'hui** : sous la liste, seulement quand le choix du jour cache des lignes, « n dévotions laissées par le choix du
  jour · Choisir ce qui est optionnel » (`/programme#rangs`) ; le même lien dans le bilan du jour, près des trois boutons.
- **Vérifié** : les rappels à heure fixe et le rappel du soir suivent le rang réglé (ils passent `reglages` à `journee()` puis
  filtrent par `rangDeLaLigne`) ; après un changement de rang, les rappels déjà préparés sont refaits (`suiteDesReponses`).
  Une correction livrée (`revision`) ne touche pas la table `programme` : le rang choisi tient. **L'Historique** reçoit les
  réglages mais **compte toutes les lignes prévues, quel que soit leur rang** (il n'a jamais filtré par le choix du jour) :
  inchangé, à décider.
- Tests : `vos-reponses.test.ts`, `programme/reponses.test.ts`, `e2e/regler-rang.spec.ts`.

## Moins de notes, pages repliées (31 déc., branche `claude/suggestions`)

Choix de l'utilisateur sur les suggestions de la mission 14 (4 A et 5 A). Rien n'est supprimé des données ; `journee()` ne change pas.
- **Bilan du jour** : le français paraît sous chaque bouton latin ; la phrase « Textes encore à trouver pour ce jour » est retirée
  (`a_fournir` reste calculé, et `A_FOURNIR.md` tient la liste). Le titre du volet « Fins, objets, grâces, personnes,
  formes » ne cite plus les manques, qui restent dedans. La ligne sous la date reste, telle que la PR #330 l'a corrigée. Le compte
  de ce qui reste est gardé (choix 2 B).
- **« Régler le programme »** : les réglages de chaque ligne sont fermés ; « Régler · ordinaire » dit le rang et les ouvre.
- **« Imprimer »** : les parties du livret sont fermées ; la recherche (`recherche.ts`, sans accents, sur le titre, l'ouvrage et la
  partie) les ouvre. Les prières prises sont listées dans leur ordre, même quand leur partie est fermée.
- Tests : `e2e/pages-repliees.spec.ts`, `e2e/regler-rang.spec.ts`.

## Envoyer une prière (31 déc., branche `claude/suggestions`)

Choix 9 A de la mission 14. Sur la page d'une prière, « Envoyer » ouvre la feuille de partage du téléphone ; sans elle, le lien est
copié ; sinon il se montre, à copier à la main (`app/src/lib/envoyer.ts`).
- Le lien ne porte que l'identifiant livré (`/prieres/<id>`) : ni date, ni réglage, ni rien de la personne. Il s'ouvre sans compte.
- Un ajout personnel n'a pas de bouton : il n'existe que dans l'appareil. Une prière modifiée s'envoie dans sa version livrée, et
  l'écran le dit.
- Tests : `envoyer.test.ts`, `e2e/envoyer-priere.spec.ts`.

## Une seule liste d'intentions (1er janv. 2027, branche `claude/suggestions`)

Choix 8 A de la mission 14. « Mes intentions » est la même liste à la prière du matin et sur la carte de communion, d'un jour à
l'autre (`app/src/lib/intentions.ts`, `MesIntentions.svelte`).
- **Aucun second mécanisme** : c'est la liste `communion-intentions` (table `meta`), déjà dans le compte, la sauvegarde et la réunion
  de deux appareils. Elle remplace à l'écran le champ « Intentions particulières du jour » ; `programme.json` ne change pas.
- **Aucune reprise automatique** : les notes `intentions:<date>` et `note:<date>` restent telles quelles. Elles se lisent sous la liste,
  repliées (« Écrites dans vos notes »), et une ligne touchée entre dans la liste sans quitter sa note.
- **Écarter** : × retire une ligne de ce bloc, avec « Annuler » ; la note ne change pas. Les lignes écartées sont une liste à part
  (`intentions-ecartees`), réunie entre appareils et sauvegardée. Une ligne reprise puis retirée de la liste y entre aussi.
- La note du jour garde son champ ; son invite ne parle plus d'intention.
- Ce qui est tapé et pas encore ajouté attend dans l'appareil (`intention-attente`, `brouillons.ts`). Au changement de compte, il part
  avec l'ancien (`sync-intention:<compte>`) et revient avec lui.
- Qui n'écrit que des intentions a servi l'app : `appNeuve()`, `dejaServi()` et l'avis « sans compte » en tiennent compte.
- Tests : `intentions.test.ts`, `sync.test.ts` (réunion de la liste), `e2e/intentions.spec.ts`, `e2e/carte-communion.spec.ts`.

## L'oraison à ses heures (1er janv. 2027, branche `claude/suggestions`)

Choix 7 A de la mission 14. Les jours où Hamon ouvre la page Méditation, deux volets repliés : « L'oraison de demain » à la fin de la
prière du soir (le sommaire, que Hamon destine à la veille), « Bouquet spirituel de l'oraison » à l'Angélus.
- **Éteint d'office** : une case au bas de la méditation de Hamon le demande (`oraison-preparee`, gardée dans le compte).
- Mots du livre, sans rien d'ajouté (`app/src/lib/oraison.ts`) ; le bouquet est la fin du sommaire, en phrase entière.
- **Annexe d'écran** (`OraisonPreparee.svelte`) : ni ligne, ni case, ni durée ; `programme.json` et `journee()` ne changent pas.
  Rien ne paraît si la méditation est retirée du programme, si Hamon est masqué, ou si un livre de mois ou Chaignon passe d'abord.
- Le choix du livre se fait sur les tables légères (`recueils/index/`) ; le livre entier n'est lu qu'au toucher.
- L'Angélus se dit trois fois sur une seule page : le volet y est à chaque fois, sans dépendre de l'heure.
- Tests : `oraison.test.ts` (les 443 sommaires), `e2e/oraison-preparee.spec.ts`.

## Examen particulier (11 déc., branche `claude/examen-particulier`, PR #161)

Conception validée par l'utilisateur (§ 9 de `docs/conception/EXAMEN_PARTICULIER_2026-12-11.md`). Lot 1 (inventaire de
Tronson, t. II de Migne), lot 2 (CX-CXIX, charité envers le prochain) et lot 3 (CXXV-CXXXII humilité, CXXXIII-CXXXVIII
orgueil) faits, puis le lot 8 (12 déc. : CIV-CVI charité envers Dieu, CC oisiveté, CCIII emploi du temps, CCVI tiédeur,
pour les pentes du flegmatique) et le lot 9 (12 déc. : CIII, CLIX-CLX, CXCV-CXCVI, CCIV, CCV, pour le bilieux et le
mélancolique), enfin le lot 10 (12 déc. : CXXIII prudence, CLXI-CLXIII amour-propre et imagination, CLXV-CLXIX
mortification des sens) et le supplément XXXVI (13 déc. : médisance) : 47 examens dans `data/examens/tronson.json` (chaîne : vues archive.org, Tesseract par colonne, décisions
sur l'image, `engine/recueils/tronson1857/`). Méthode d'Ignace (trad. Debuchy 1910, p. 31-34 : `ignace:examen-particulier`,
`ignace:quatre-additions`) et *Manuel du chrétien* (Québec 1813, p. 228-230 : `manuel1813:examen`,
`manuel1813:penitences-conditionnelles`) faits, dans `data/prieres/sources.json` (partie « Examen particulier »).
**Lot 4 fait** : table Dexie v5 `examens` (un combat par
examen choisi, un seul actif), collection synchronisée `examens`, sauvegarde ; logique pure du carnet
`app/src/lib/examen/carnet.ts` (comptes midi/soir, + et −, semaines, quatre comparaisons d'Ignace, archivage, questions
retirées de l'édition) et tests ; migration `supabase/migrations/20261211200000_collections_programme_examens.sql`
**appliquée** le 11 déc. Elle répare aussi un défaut : la collection `programme`, synchronisée depuis la PR #160,
était refusée par le serveur, ce qui faisait échouer toute la synchronisation dès qu'un réglage du programme existait.
Un test vérifie désormais que la dernière contrainte des migrations couvre `COLLECTIONS`.
**Lot 5 fait** : entrée `prog:examen-particulier`
(`data/programme/programme.json`), présente seulement quand un combat est en cours ce jour-là (condition
`quand.examen_actif`, fournie par `Contexte.examenActif` ← `combatDuJour`) ; sections de genre `examen` : `matin` au point
`intentions` de la prière du matin, `midi` après l'oraison de l'Angélus de 12 h, `soir` au point `examen-particulier`
coupé dans la prière du soir avant « Me voici, Seigneur, tout couvert de confusion » ; tests dans `journee.test.ts`.
**Lot 6 fait** : page `/examen` (lien depuis Dévotions) : carnet du combat
en cours (comptes du jour, quatorze derniers jours, semaines, comparaisons, archives, « Passer à un autre examen »,
« Terminer »), méthode d'Ignace et page du *Manuel* repliées, liste des examens par groupe, page d'un examen (I. Point ;
II. Point avec une case par question ; III. Point : résolution du livre ou personnelle ; notes latines) ; composant
`ExamenDuJour.svelte` pour les sections de genre `examen` dans `/pratique/[id]` ; `data/examens` copié par
`scripts/seed.mjs` ; e2e `tests/e2e/examen-particulier.spec.ts` (3 projets, hors ligne compris).
**Lot 7 fait** : tempérament choisi à la main dans le Profil (dominante et composante ; note synchronisée
`profil:temperament`) ; `/examen` propose d'abord les examens qui répondent à ses pentes
(`app/src/lib/examen/temperaments.ts`, d'après la table de l'inventaire, restreinte aux examens transcrits ; pentes et
tempéraments de Temperamentum `src/data/defauts.ts`, d'après Hock).
**Lot 8 fait** (12 déc.) : CIV-CVI, CC, CCIII, CCVI transcrits (`decisions_flegmatique.txt`) ; pentes Paresse, Tiédeur,
Indifférence, Faiblesse devant l'occasion, Inconstance, Dissipation ajoutées à `PENTES` : le flegmatique a désormais ses
propositions. Le format accepte un dernier article sans numéro (« Enfin… » : `sans_numero`, rang suivant, numéro non
affiché) et un appel « [142*] » (`rendreExamen` le protège de l'italique).
**Lot 9 fait** (12 déc.) : CIII, CLIX-CLX, CXCV-CXCVI, CCIV, CCV (`decisions_bilieux_melancolique.txt`) ; pentes Colère,
Obstination, Tristesse, Irrésolution, Scrupule ajoutées, CCV joint au Ressentiment, CLIX à la Critique et aux Jugements
hâtifs. Vers imprimés ligne à ligne : « \n » dans `texte/` (hymne de CCV). **Suite** : CXXIII prudence (précipitation,
irrésolution), CLXI-CLXIII amour-propre et imagination (susceptibilité, dissipation), CLXV-CLXIX mortification des
sens (sensualité, intempérance) ; à chaque lot, compléter `PENTES`.
**Lot 10 fait** (12 déc.) : CXXIII, CLXI-CLXIII, CLXV-CLXIX (`decisions_dernier_lot.txt`) ; pentes Précipitation et
Recherche du plaisir ajoutées (en fin de liste), CXXIII jointe à l'Irrésolution, CLXI-CLXII à la Susceptibilité, CLXIII à
l'Inconstance et à la Dissipation ; groupe `mortification` renommé « Mortification ». La table « défaut → examens » est
entièrement transcrite ; l'Intempérance (aucun tempérament) ne propose rien.
**Supplément XXXVI fait** (13 déc.) : médisance (`texte/S-XXXVI.txt`, `decisions_supplement.txt`) ; le Supplément garde sa
numérotation (« XXXVI du Supplément », rang 1000 + n).
**Durée de l'examen** (13 déc., demande de l'utilisateur : « choisir un examen qui reste le même 1 à 3 semaines au lieu de
tous les jours ») : `semaines` sur le combat (1, 2 ou 3 au départ, 2 par défaut ; `avancement`, `prolonger` dans
`carnet.ts`). À l'échéance rien ne change seul : « Une semaine de plus » ou « Choisir le suivant ». Les combats d'avant
n'ont pas de durée : la page propose d'en fixer une.

## Cérémonies du baptême suppléées (26 déc., branche `claude/ceremonies-bapteme`)

Décision de l'utilisateur : pas d'exorcisme de Léon XIII, réservé aux prêtres par le Rituel ; une composition chaque mois et une
page solennelle à l'anniversaire (SPEC, dernière section).

- **Date** : rubrique `ceremonies-bapteme` du profil. C'est une donnée privée : jamais dans le dépôt, les tests ni les PR.
- **Règle** : `Quand.autour.ancre` admet `{ profil, chaque_mois: true }` (`quand.ts`) ; `sauf` écarte l'anniversaire.
- **Indulgences** : seul le signe de la croix avec l'eau bénite compte en plus du Te Deum, des litanies et d'« Auguste Reine »
  selon leurs fiches. La grande prière (Ench. n° 446) est concédée en **italien**, plus courte que le français de Beringer : non
  comptée, la formule italienne est à un lien. Rénovation du baptême (n° 679) : cérémonie publique, non comptée.
- **Tests** : `unicite.test.ts` prend chaque jour de l'année pour anniversaire, puis pour jour du mois.

## Petite couronne, litanies et chapelet lisible (26 déc., branche `claude/petite-couronne`)

Décisions de l'utilisateur : la petite couronne chaque jour, sur sa propre ligne après le chapelet ; les litanies du jour à la
fin du chapelet, celles de la sainte Vierge à la fin de la petite couronne ; un chapelet qui ne « fait pas gros bloc ».

- **Texte** : `querard1898:petite-couronne` (Quérard, 1898, approuvé ; français et latin lus sur l'image). La pièce du *Jardin*
  vient des *Œuvres complètes* de 1966 : gardée dans la bibliothèque, pas au programme. Le Traité (Gaume, 1843, p. 204) n'a
  que la rubrique : notice repliée. Le *Sub tuum*, dit en entier le soir, est un lien (`renvois`).
- **Programme** : `prog:petite-couronne` (ordre 41) ; litanies et raisons déplacées des sept dévotions vers `prog:chapelet` ;
  la roue du samedi (`roue:litanies-6`), inutile, s'écarte si l'utilisateur ne l'a pas touchée.
- **Page du chapelet** : mêmes mots (`composees.test.ts`). Parties repliables ; chaque dizaine à part (`.dizaine`), cinq points
  pour repère ; titres, raisons et sources des prières de fin de dizaine réunis une fois, repliés, après les dizaines. Le fruit
  passe sous le titre du mystère, sa prière reste après la dizaine (`fruitDe`, page et grain à grain) ; les trois Ave de sainte
  Mechtilde sont repliés (décisions du 26 déc.). `extrait.alineas` met une très longue prière à la ligne sans toucher un mot ;
  `partie.titres` garde le titre d'un texte qui change (litanies du jour).
- Durées : chapelet 24 min (20, et 4 de litanies en moyenne), petite couronne 16 min. Le quart d'heure de plus par jour est accepté
  (décision du 26 déc.). Pas d'images entre les dizaines ici : les pages aérées, autre branche, s'en chargent.

## Chapelet de saint Michel chaque matin, chapelet des Morts retiré (28 déc., branche `claude/chapelet-saint-michel`)

Demandes de l'utilisateur : retirer le chapelet pour les morts ; ajouter le chapelet de saint Michel. Ses trois décisions :
le texte de la couronne est remplacé par Beringer 1925 ; du lundi, le chapelet des Morts seul est retiré ; la couronne se dit
chaque jour, le matin.

- **Texte** : la pièce du livret `jardin:chapelet-de-saint-michel-archange` garde son identifiant et reçoit, à la place du
  français donné sous « Raccolta, 1910 » (édition anglaise : ce français ne venait d'aucune édition ancienne identifiée),
  celui de Beringer 1925, t. I, n° 913, p. 478-479, relu sur l'image (`engine/livret/couronne_angelique.py`, rejouable,
  comme `thesaurisons_livret.py`). `revision` 1 : `reviserLivret` remplace le texte, sa source et son usage sur les
  appareils, sauf s'il a été modifié. La prière de Léon XIII qui suit le chapelet dans le livret reste. La notice
  « Promesses » du livret, sans source, en sort : `moissaintmichel1893:origine-couronne-angelique` (*Nouveau mois de saint
  Michel*, Saint-Hyacinthe, 1893, p. 40-41) la remplace, en notice repliée, sous le titre « Origine et promesses de la
  couronne (révélation privée) ». Nouveau bloc du livret : `sous-titre` (« ### », `livret.ts`).
- **Programme** : `prog:couronne-angelique`, chaque jour, rang ordinaire (optionnel depuis le 31 déc.), 16 min, le **matin**, ordre 25 (après la prière du
  matin et le cordon de saint Joseph : la première promesse regarde la communion). Retirée de `prog:devotion-mardi` ; la
  neuvaine du plan (`neuvaine-a-s-michel`) demande le même texte et annote la ligne. `prog:devotion-lundi` : le chapelet des
  Morts seul est retiré (pièce `beringer:chapelet-des-morts` gardée dans Prières) ; le *De profundis*, sous son titre, et la
  prière de sainte Gertrude restent. La répartition des autres couronnes a été décidée le 31 décembre (section
  suivante).
- **Indulgences** : celles de Pie IX (8 août 1851) sont absentes de l'Enchiridion de 1952 : `sans_compte`, comme avant. Le
  n° 445 (quelques prières à saint Michel neuf jours de suite, en tout temps : 5 ans par jour, plénière à la fin) n'est pas
  propre à cette couronne : signalé ici, non compté.
- **Grain à grain** : le même composant (`ChapeletGrains.svelte`) reçoit une `Forme` (`chapelet.ts` : `ROSAIRE`, `ANGELIQUE` =
  neuf fois un gros grain et trois petits, puis quatre gros grains) ; chaque forme garde son propre compte.
- **Texte coupé par `coupures`** (et non par des extraits) : si l'utilisateur a retouché la pièce et que les ancres manquent, la
  page montre son texte en entier, sans grain à grain, au lieu de rester vide.
- « Vos réponses » : la ligne peut être gardée avec l'essentiel (`CHOISIES`).
- **Formule commune** : le verset « O Dieu, venez à mon aide. Hâtez-vous, Seigneur, de me secourir. » (*Deus, in adiutorium*),
  qui ouvre aussi les couronnes des Sept-Douleurs, entre dans `programme.json › formules` : il ne compte pas comme doublon.
- Durée de la journée de semaine : environ 2 h 23 (borne de `bilan.test.ts` portée à 2 h 30).

## Heure sainte du jeudi, petite couronne grain à grain (31 déc., branche `claude/heure-sainte-jeudi`)

- **Décisions de l'utilisateur** : trois chapelets par jour (petite couronne, chapelet, saint Michel) ; la Triple Couronne quitte
  Aujourd'hui et passe dans l'heure sainte de **chaque jeudi**, facultative (« si j'ai pas envie de le faire, je le fais pas ») ;
  les trois couronnes n'y sont pas dites à la suite, mais entrecoupées des autres prières ; on y entre par un bouton de la
  dévotion du jeudi.
- **`page.propose_dans`** (`types.ts`) : une page facultative n'est jamais dans `Journee.lignes` ; `journee()` la donne dans
  `Journee.proposees`, avec sa page hôte. Donc ni rappel, ni avancement, ni jour manqué. Cochée, ses indulgences sont gagnées
  (`bilan.ts`) ; elles ne sont pas comptées parmi les possibles. « Régler le programme » permet de la masquer.
- **`prog:heure-sainte`**, 72 min : notice de sainte Marguerite-Marie ; *Le Calice* ; litanies de Jésus agonisant ; première
  couronne ; *Fiat* ; *La sueur de Sang* ; deuxième couronne ; *L'Ange* ; *La plainte et le conseil de Jésus* ; troisième
  couronne ; acte de réparation. Colloques et litanies : *Nouveau manuel du Très-Précieux Sang*, Saint-Hyacinthe, 1890,
  p. 369-374 et 376-380, revus sur les images le 31 décembre (aucun écart ; « pêser » et « d'avantage » sont imprimés ainsi).
- **Choix de mise en page** : l'ouverture de la Triple Couronne est dite une fois, avec la première couronne, et ses prières
  finales une fois, avec la troisième ; les indications de jours de la semaine n'y sont plus. L'acte d'abandon du manuel
  (p. 374-376), « pour les religieuses », n'y est pas.
- **« Jésus, doux et humble de cœur », une fois chaque soir** (décision du 31 déc., branche `claude/invocation-du-soir`) : la
  Triple Couronne n'étant plus dite chaque jour, `prog:jesus-doux-et-humble` place l'invocation à la fin de la prière du soir.
  Ench. 1952, n° 227, p. 146, relu sur l'image : 500 jours ; plénière aux conditions ordinaires, dite chaque jour pendant un mois
  entier (signalée, non comptée). Le livret donnait le n° 221 : corrigé. Le latin de l'Enchiridion est sous le bouton (décision du 1ᵉʳ janv. 2027). Le jeudi, elle est aussi dans l'heure sainte : répétition
  déclarée dans `repetitions`.
- **Reprise des réglages** : `liste:16` n'a plus de cible ; les prières que l'utilisateur y avait changées sont gardées ; les
  couronnes de constance déjà gagnées pour la Triple Couronne restent.
- **Petite couronne grain à grain** : forme `PETITE_COURONNE` (`chapelet.ts`), trois Notre Père et douze Je vous salue dessinés en
  étoiles ; la louange de chaque Je vous salue paraît sur son grain.

## Oraison du saint fondue dans la prière de sainte Gertrude (26 déc., branche `claude/oraison-fondue`)

Demande de l'utilisateur : prendre en français l'oraison de la messe du saint et la fondre dans la prière de sainte
Gertrude. Une seule prière, un seul titre, un seul « Ainsi soit-il » : la prière de sainte Gertrude jusqu'à son
« Ainsi soit-il », l'oraison à la ligne avec sa conclusion, puis « Ainsi soit-il ». Aucun mot de liaison ajouté.

- **Français** : Hugueny (Labergerie, 1934), `data/office/breviaire-fr/oraisons-hugueny.json`, 169 oraisons pour 173 des
  177 fêtes de saints de 2026-2027, relues sur l'image des pages. Clé : le **latin** de l'oraison du jour, non la date
  (`app/src/lib/office/oraisons-fr.ts`) ; une nouvelle année calculée les reçoit d'elle-même. Hugueny abrège les
  conclusions : elles sont développées comme il les imprime en entier (Propre des saints, fasc. 13, p. 30 et 105).
  Les 22 et 26 avril (SS. Soter et Caius, SS. Clet et Marcellin) viennent d'un feuillet de Bruges, imprimé au singulier
  et mis au pluriel comme il le prescrit (décision de l'utilisateur du 26 déc., droits non établis ; dit sous la prière).
  Manquent S. Pie X et S. Jean Léonardi (A_FOURNIR.md) : le latin tient alors la même place.
- **Composition à l'affichage** : `fondre()` (`gertrude.ts`), `composerPriere()` (`priere-du-saint.ts`),
  `priereDuSaintVivante()` (`priere-du-saint.svelte.ts`) ; même prière dans le Martyrologe d'Aujourd'hui
  (`SaintDuJour.svelte`) et sur `/saint`. Les textes livrés restent entiers : pas de `revision`, `journee()` ne bouge pas.
  L'oraison n'a plus de section à elle ; son latin se déplie sous la prière ; les deux sources suivent.
- Tests : `priere-du-saint.test.ts` (toute l'année), `tests/e2e/saint-du-jour.spec.ts`.

## Saint du jour (22 déc., branche `claude/saint-du-jour-1797923350`)

Demande de l'utilisateur : avec la prière de sainte Gertrude, l'oraison de la messe du saint ; et le tout, avec la vie du
saint, sous le bouton « Martyrologe », pour le saint principal seulement.

- **Oraison** : celle de Laudes dans le Bréviaire déjà calculé (`oraisonDe()` / `oraisonDuJour()`,
  `app/src/lib/office/breviaire.ts`) : selon les rubriques, l'office d'un saint prend la collecte de sa messe, et Divinum
  Officium a déjà rempli le nom des communs (« beátum Ambrósium »). Aucune donnée nouvelle. Français d'Hugueny depuis le
  26 déc. (ci-dessus). Tests : `breviaire.test.ts` (chaque fête de saint de l'année a la
  sienne).
- **Martyrologe** : composant `app/src/lib/SaintDuJour.svelte` en tête du `<details class="martyrologe">`, deux parties
  repliées (sa vie = leçons du IIe nocturne ; prière de sainte Gertrude avec le nom, l'oraison fondue à la fin). Affiché quand
  `priereDuSaint()` répond : fête sanctorale d'un saint, non les commémoraisons ni les autres éloges. Aucune ligne
  ajoutée à la journée (même textes que `/saint`, second accès) : `journee()` et l'unicité ne bougent pas.
- **`priereDuSaint()`** reconnaît aussi « Ss. » (le calendrier écrit « Ss. Philippe et Jacques ») et les fêtes de saints
  au titre sans « S. » en tête (« Les Ss. Apôtres Pierre et Paul », « Nativité de Saint Jean-Baptiste », « Conversion de
  S. Paul », « Les Saints Innocents ») : prière générale ; toujours rien pour les fêtes du Seigneur, de la sainte Vierge,
  de la Croix, des anges, les dédicaces, la Toussaint, les défunts et les vigiles.
- E2E : `tests/e2e/saint-du-jour.spec.ts`.
- **Prières propres** (demande du 22 déc.) : le livre de Denis (VIIe partie, p. 223-231) donne une prière propre à
  saint Michel (29 sept., 8 mai), l'ange gardien (2 oct.), saint Jean (27 déc. et son octave), saint Benoît, sainte
  Anne, sainte Madeleine et sainte Gertrude (la « Demande à Jésus-Christ par les mérites de sainte Gertrude ») : elles
  remplacent la prière par catégorie ce jour-là (`PRIERES_PROPRES`). Cinq transcrites le 22 déc. (scan archive.org
  de la même 11e édition), avec la prière à sainte Gertrude dans la tentation (bibliothèque). Saint Benoît et sainte
  Gertrude étaient déjà dans la roue `roue:gertrude-2` du mardi : ces deux jours, la roue donne l'invocation de tous les
  Saints (`prog:devotion-mardi`, révision 5), testé sur chaque cran de la roue (`journee.test.ts`).

## Pratiques ajustées (25 déc., branche `claude/pratiques-ajustees`)

Décisions de l'utilisateur : salut des plaies de sainte Gertrude cinq fois par jour, sur sa propre ligne ; sainte Brigitte
chaque jour, sans terme ; neuvaines à saint Joseph du 10 au 18 mars une année sur deux (Montréal les années impaires, donc
2027) ; sept samedis de la Merci jusqu'au samedi qui précède la fête ; prière de trente jours tout le mois de mai ; titre du
mardi « les saints Anges et la sainte Face ». Mécanismes : REFONTE § 2.4, « Pratiques ajustées ».

## Premiers vendredis et samedis après la série comptée (28 déc., branche `claude/premiers-vendredis-samedis`)

Défaut corrigé : le plan accepté inscrit un premier vendredi et un premier samedi chaque mois, comptés pendant la série
(« 3/9 », « 2/5 ») puis sans compteur ; l'app ne gardait que les neuf et les cinq mois comptés (sept. à nov. 2027 perdus pour
le vendredi, mai à nov. 2027 pour le samedi). La règle `mensuel` porte un champ de plus, `ensuite` : nombre de mois qui
suivent la série, sans compteur (`types.ts`, `occurrences()`). `pratiquesDuPlan` le tire des libellés sans compteur du
calendrier ; même pratique, mêmes identifiants, mêmes coches. `journee()` n'est pas modifié. `etat()` ne forme les séries
que sur les jours comptés : les mois suivants ne sont jamais des jours manqués, et la pratique passe en phase `permanente`
une fois la série passée. Installations existantes : clé de livraison unique `plan-dates-2026-12-28` (`seed.ts`) ;
`regleAJour` ne livre à une série mensuelle que ce champ, et rien à une série recommencée, modifiée, arrêtée ou supprimée.
Choix par défaut, à confirmer par l'utilisateur : titre de la pratique gardé sans compteur après la série ; affichée chaque
mois même sans coche ; rien de décidé sur « que faire après les neuf et les cinq » (le plan de l'année suivante recommence à
1/9 et 1/5). Conception : `docs/conception/PREMIERS_VENDREDIS_SAMEDIS_2026-12-28.md`.

## « Pourquoi aujourd'hui ? » (25 déc., branche `claude/pourquoi-aujourdhui`)

Sous le titre de chaque prière, une ligne à toucher : la phrase du jour, puis sa source (maquette approuvée par
l'utilisateur). Phrases dans `programme.json` (`motif.pourquoi`, `plan[cle].pourquoi`) ; calcul et règles : REFONTE § 2.6. Pour
toute entrée ou pratique nouvelle, écrire sa phrase et sa source : `pourquoi.test.ts` échoue sinon. Décisions de l'utilisateur :
mardi d'après son livret ; Christ-Roi gardé, « choix de l’app » ; supplique du 27, « source imprimée à identifier » ; révélation privée
dite en petit ; défaut de l'examen particulier jamais nommé ; formule du cordon dite composée pour l'application.

**Mentions affichées impersonnelles** (26 déc., branche `claude/mentions-neutres`) : l'app est montrée publiquement. Rien de ce qui
s'affiche (source, usage, indulgence, « Pourquoi », provenance) ne renvoie à une personne, à une demande ou à une décision datée du
projet : « Livret Le Jardin de l’âme, p. … », « choix de l’app », « programme de l’app », « composée pour l’app ». Un texte sans
livre ancien le dit. « Votre choix » ne se dit que de ce que chacun règle (prière ajoutée, jours changés, examen particulier).
Les décisions restent dans les docs et dans la `source` des entrées de `programme.json` (non affichée). Test : `mentions.test.ts`.

## Chaignon : année liturgique recomposée (29 déc., branche `claude/relecture-chaignon-fin`)

- **Texte** : méditations I à CXXXIII recomposées page à page sur les images (quatre lectures, écarts tranchés à l'œil, notes tapées
  d'après l'image, second regard). Audit : `docs/audits/RELECTURE_CHAIGNON_2026-12-29.md` ; outils et décisions :
  `engine/recueils/relecture/chaignon/recomposition/`.
- **Rangs** : aucune entrée retirée ni déplacée ; onze méditations retrouvées sont ajoutées à la fin (`L:119` à `L:129`).
- **Parcours ordinaire** (branches `claude/chaignon-parcours-ordinaire`, `-2`, `-3`) : les 96 méditations recomposées de même. Treize pièces
  retrouvées, ajoutées à la fin du fichier.
- **Parcours renuméroté** (branche `claude/chaignon-renumerotation`) : dix des treize sont remises à leur place imprimée dans la suite, qui va
  maintenant de **S:1 à S:106**, sans trou d'après les tables des deux tomes. **La méditation d'un jour ordinaire donné change donc** : en
  2026-2027, à partir du 25 mai 2027 (janvier est inchangé). Les clés S: citées dans les documents, scripts et décisions d'avant sont les
  anciennes ; correspondance dans l'audit. Les rangs ne bougent pas. Hors du parcours : `L:137` (avant-propos), `L:139` (prières pour la fin
  de l'oraison), `L:140` (retraite du mois, réservée à l'audit d'usage).
- **Second regard sur tout le parcours** (branche `claude/chaignon-second-regard`) : les 708 pages comparées en entier à l'image, 58 fautes corrigées (une
  pour douze pages) ; coquilles évidentes de l'imprimé corrigées, forme imprimée dans `note_interne`. De même pour l'année liturgique (30 déc., branche
  `claude/chaignon-annee-second-regard`) : 813 pages, 68 fautes de transcription et 36 coquilles du livre corrigées ; préambule ajouté (`L:141`).
- **Hamon et Chaignon, passages de « Mon jardin »** (1er janv. 2027) : 19 fautes de transcription corrigées sur l'image ; 9 coquilles du livre corrigées avec
  l'accord de l'utilisateur ; 6 douteux et 7 formes imprimées gardés (`docs/audits/FAUTES_HAMON_CHAIGNON_2027-01-01.md`).
- Clés de jour : corrigées le 29 déc. (cinquante, d'après le titre imprimé ;
  essai sur 2026-2030 dans `meditations.test.ts`).

## Mois de saint Joseph relu en entier (30 déc., branche `claude/mois-joseph-relecture`)

- Les 350 pages du mois lues deux fois sur l'image (Lefebvre, 1890) ; jours 9, 18 et 24 recoupés à leur titre ; rangs et clés inchangés.
  Le recueil se monte par `engine/recueils/relecture/joseph/monter.py` depuis `texte/Jnn.txt` : corriger là, puis relancer. Audit :
  `docs/audits/RELECTURE_MOIS_JOSEPH_2026-12-30.md`.
- Suite convenue : année liturgique de Chaignon (Carême d'abord), mois de Marie, Sacré-Cœur, Palatin en entier, échantillon de 10 % pour Berlioux et
  le Précieux Sang.

## Mois de Marie relu en entier (30 déc., branche `claude/mois-marie-relecture`)

- Les 302 pages du mois lues deux fois sur l'image (Lefebvre, 1888) ; neuf jours recoupés (4, 6, 13, 14, 17, 18, 19, 26, 28) ; rangs et clés inchangés. Montage :
  `engine/recueils/relecture/marie/monter.py`. Audit : `docs/audits/RELECTURE_MOIS_MARIE_2026-12-30.md`.
- **« Le 30 avril »**, ouverture du mois (p. 13 à 20), ajouté le 30 déc. (décision du propriétaire, branche `claude/trente-avril`) : clé `J:0`, **au dernier rang** du fichier, lu
  avant le premier jour. Il passe en tête de la méditation le 30 avril ; le reste du jour est inchangé (`OUVERTURES`, `cleDuMois` dans `meditations.ts`).

## Mois du Sacré-Cœur relu en entier (30 déc., branche `claude/mois-sacre-coeur-relecture`)

- Les 313 pages imprimées du mois lues deux fois sur l'image (Lefebvre, 1869) ; le **23 juin**, qui manquait, est ajouté **au dernier rang** du recueil : aucun rang
  ne bouge, et la table se lit dans l'ordre des jours (`ordreDeLecture`). Jours recoupés : 14, 17, 18, 19, 21, 22, 26. Montage :
  `engine/recueils/relecture/sacre-coeur/monter.py`. Audit : `docs/audits/RELECTURE_MOIS_SACRE_COEUR_2026-12-30.md`.

## Palatin (novembre, années impaires) relu en entier (30 déc., branche `claude/mois-palatin-relecture`)

- Les 188 pages du mois lues deux fois sur l'image ; rangs, clés et pages inchangés, aucun jour recoupé. Montage : `engine/recueils/relecture/palatin/monter.py` depuis
  `texte/Pnn.txt` (corriger là, puis relancer). Audit : `docs/audits/RELECTURE_PALATIN_2026-12-30.md`.
- 16 novembre : l'alinéa que l'imprimeur a composé deux fois (p. 171-172) n'est plus gardé qu'une fois (décision du propriétaire du 30 déc., branche `claude/trente-avril`).

## Berlioux (novembre, années paires) relu en entier (30 déc., branche `claude/mois-berlioux-relecture`)

- L'échantillon avait des fautes sur 9 pages sur 29 : les 284 pages du mois ont été lues deux fois sur l'image ; rangs et clés inchangés, pages du livre indiquées. Montage :
  `engine/recueils/relecture/berlioux/monter.py` depuis `texte/Bnn.txt` (corriger là, puis relancer). Audit : `docs/audits/RELECTURE_MOIS_BERLIOUX_2026-12-30.md`.
- Les cinq mois sont ainsi contrôlés (Précieux Sang : `docs/audits/CONTROLE_PRECIEUX_SANG_2026-12-30.md`, une faute sur 37 pages).

## Mon jardin, la consécration de Montfort d'année en année (1er janv. 2027, branche `claude/jardin-spirale`)

Conception et sources : `docs/conception/JARDIN_SPIRALE_2026-12-31.md`. Page `/jardin`, facultative, absente d'Aujourd'hui, ouverte
depuis Dévotions et Profil › Moi. Un
tour dure trois ans (se purifier, s'éclairer, s'unir à Dieu) ; l'année suivante ne s'ouvre que par le geste de la personne, une
année manquée ne retire rien. Carnet : `meta['jardin']`. À savoir :
- pour **montrer** des pratiques, lire `lirePratiques()` (`jardin.ts`), non `db.pratiques` : les trente-trois jours de
  Montfort y suivent la date de la personne. Sans date, la liste est celle de la base ;
- lectures : cent huit renvois dans `data/programme/jardin.json` (Hamon pour les tours 1 et 2, Chaignon pour le troisième).

## Profil en trois portes, « Mon année de prière » (1er janv. 2027, branche `claude/profil-statistiques`)

- `/profil` : trois arches (Moi, Mes prières, L'application), une page par réglage ; les anciens liens y mènent. `/historique` devient
  « Mon année de prière », calculée d'après les seules coches, de l'Avent à l'Avent. Ni note, ni pourcentage, ni jour manqué ;
  les chiffres de l'examen particulier n'y entrent pas. Conception : `docs/conception/PROFIL_2027-01.md`.

## Audit à l'usage : un vrai niveau intermédiaire (31 déc., branche `claude/audit-usage`)

Petite couronne, chapelet de saint Michel et oraisons de sainte Brigitte sont livrés au rang **optionnel** (décision de
l'utilisateur) : « Omnia » les montre chaque jour, « Sine supererogatoriis » les laisse (1 h 12 au lieu de 2 h 04, en médiane).
Un rang réglé par l'utilisateur l'emporte. Chiffres sur cinq ans dans `docs/audits/USAGE_2026-12-31.md`.

**Deux rotations changées ensuite** (décision du 31 déc., branche `claude/audit-usage`) : vendredi, litanies du Sacré-Cœur et de la
Passion, samedi, les deux litanies des Sept Douleurs, une semaine sur deux (`roue:litanies-samedi`, nouvelle) ; les fêtes et le temps
pascal passent avant. Le parcours de Chaignon attend pendant les mois consacrés et les jours de fête qui ont leur méditation, et
continue d'une année à l'autre depuis l'Avent 2026 : les 106 passent en tête avant la fin d'août 2028. Le rang se compte sur le
calendrier (`rangParcours`, `anneesDuParcours`), il n'est pas enregistré.

## Grande bibliothèque (1er janv. 2027, branche `claude/grande-bibliotheque`)

Lecture › Bibliothèque (`/lecture/bibliotheque`) : des livres entiers, téléchargés à la demande, avec marque-page ; rien dans Aujourd'hui.
Premier livre : l'Imitation (abbé Dassance, Curmer, 1837). Données `data/livres/`, produites par `engine/livres/assembler.py` depuis
`engine/livres/<id>/texte.txt` : corriger là, jamais dans `data/livres`. Ordre des livres suivants (une PR chacun), droits et
méthode : `docs/conception/GRANDE_BIBLIOTHEQUE.md`.
Deuxième livre (branche `claude/introduction-vie-devote`) : l'Introduction à la vie dévote, texte de 1619 (abbé Boulenger, Poussielgue,
1909). « Un passage par jour » y donne le chapitre entier. Doutes et fautes gardées :
`docs/audits/INTRODUCTION_VIE_DEVOTE_2027-01-01.md`.
Troisième livre (2 janv. 2027, branche `claude/combat-spirituel`) : le Combat spirituel, traduction du P. Brignon (Montréal, 1912).
Sa couverture est toujours une peinture (`PEINTURE_SEULE`, `galerie-lecture.ts`). Doutes, et fautes de l'imprimé corrigées à la
demande de l'utilisateur (`revision` 2) : `docs/audits/COMBAT_SPIRITUEL_2027-01-02.md`.

## Prières en galerie (2 janv. 2027, branche `claude/lecture-devotions`)

Même direction, à la demande de l'utilisateur : la recherche seule, trois prières « Pour ce moment » choisies par une règle fixe et
jamais au programme, « Vos prières », dix portes (`?porte=`), et toutes les prières derrière une ligne. Une nouvelle prière entre
d'elle-même dans les portes par sa partie, ses dimensions relues, son type ou son titre ; une nouvelle partie dédiée à un objet
s'ajoute à sa porte dans `RAYONS`. Détail : `docs/conception/LECTURE_ET_DEVOTIONS_2027-01-01.md` ; code : `lib/galerie-prieres.ts`.

## Dévotions en galerie (1er janv. 2027, branche `claude/lecture-devotions`)

Même direction : les trois dévotions les plus proches en grandes arches, un rayon par mois sur trois mois, et toutes les autres, avec
leur règle et une recherche, derrière une ligne. Une série interrompue y est « à recommencer si vous voulez », sans reproche.
Détail et raisons : `docs/conception/LECTURE_ET_DEVOTIONS_2027-01-01.md` ; code : `lib/galerie-devotions.ts`.

## Lecture en galerie (1er janv. 2027, branche `claude/lecture-devotions`)

Direction choisie par l'utilisateur sur captures : l'Évangile seul dans une grande arche, les autres lectures du jour derrière une
ligne, puis des rayons d'arches (livres, office, saint et messe). Plus de compte « n / N » sur cette page. Conception et liste de ce
qui est gardé : `docs/conception/LECTURE_ET_DEVOTIONS_2027-01-01.md`. Composants : `Rayon.svelte`, `OeuvresDeLaPage.svelte`.

## Pensée du jour (1er janv. 2027, branche `claude/lecture-devotions`)

Dans Lecture, un seul élément de la roue par jour, accordé au temps, avec son verset ; ni case ni compte. Calendrier et séries
écartées (unicité) : `docs/conception/PENSEE_DU_JOUR_2027-01-01.md`. Elle ne lit ni ne change les réglages des roues ; `/roue` reste.
Code : `app/src/lib/pensee.ts` ; `programme/pensee.test.ts` la vérifie contre `journee()` sur les six années livrées.

## Chant grégorien (1er janv. 2027, branche `claude/chant-gregorien`)

Choix de l'utilisateur : l'Introït du jour et les quatre antiennes à la Sainte Vierge, avec les signes de Solesmes, sans aucun son.
- Un bouton « Partition », replié : sous l'Introït d'Aujourd'hui, sous les quatre antiennes des Prières, à la fin de Complies. Un
  jour sans partition contrôlée n'a pas de bouton.
- `engine/chant/construire.py` lit `gregobase.json` (saisies CC0), `releve.json` (livre, page, corrections vues sur l'image) et
  `choix.json` (quel Introït, quelle pièce), et écrit `data/chant/chant.json`. L'app lit ce fichier par `app/src/lib/chant.ts` et le
  dessine avec `exsurge-ts` (`app/src/lib/Partition.svelte`) ; les notes se chargent
  quand l'Introït se déplie (ou à l'appui, pour une antienne), l'outil de dessin à l'appui ; tout est gardé pour le hors-ligne.
- **Premier lot** : 105 Introïts et 4 antiennes, 850 jours sur 2 191 de 2025 à 2031, 288 dimanches sur 313 ; tous les dimanches du Temps y sont.
  Les 25 autres sont des fêtes tombées un dimanche (Apôtres, Assomption, Toussaint, Maternité…).
- **Second lot** (même branche) : 78 Introïts de plus (grandes fêtes, Apôtres, communs) ; 2 156 jours sur
  2 179 ont leur partition. Douze pièces, lues dans un livre ou sur un
  feuillet aux droits incertains, sont en notes seules. L'alléluia du temps pascal
  absent d'une page est contrôlé sur la table de 1908, p. 120*. Ajouter une pièce : la comparer à l'image, remplir `releve.json` et
  `choix.json`, relancer le script, puis `chant.test.ts`. Ce qui manque : `A_FOURNIR.md`.
- **Messes remises** (`messe_du_jour`, `engine/hebdo/enrich.py`) : l'Introït suit la messe, non l'office, pour les dimanches après
  l'Épiphanie repris en novembre (« Dicit Dóminus »), le dimanche dans l'octave de l'Épiphanie cédé à la Sainte Famille (« In excélso
  throno », le lendemain, ou le 19 janvier) et les féries entre la Trinité et la Fête-Dieu (« Dómine, in tua misericórdia »).
- Trois versets collés à leur référence (2 juin, français de quelques jours) se lisent de nouveau en entier.
- Huit coquilles de Divinum Officium trouvées en comparant les paroles sont corrigées dans `COQUILLES_INTROIT`.
Sources et droits : `SOURCES_UTILISEES.md`. Tests : `app/src/lib/chant.test.ts`, `app/tests/e2e/partition.spec.ts`.

## Reste à faire

1. **Guéranger** : **fait en partie** (13 nov.) : 202 lectures sur 423 reprises du texte propre de domgueranger.net (Avent → temps pascal) et d'abbe-pivert.com (jours et saints choisis jusqu'au temps après la Pentecôte), appariées à l'OCR par recoupement de suites de mots (`engine/recueils/relecture/gueranger/`). Ces transcriptions omettent les pièces latines. Restent en OCR surtout les t. 8, 9, 12-15 (temps après la Pentecôte, sanctoral de juin à novembre) : à corriger sur scans comme Berlioux, ou à reprendre d'une autre transcription.
   **Relecture du 26 déc.** (branche `claude/relecture-gueranger`, `docs/audits/RELECTURE_GUERANGER_2026-12-26.md`) : les quinze tomes comparés à d'autres exemplaires et à une lecture neuve, 14 401 décisions, environ 1 % de corrections fautives mesuré. Reste surtout : les bouts de lignes brouillés du t. XV (2, 8, 9, 22 et 24 novembre), les signes de verset illisibles, les signes parasites.
2. **OCR à corriger sur scans** : novembre (Berlioux) **fait** (méthode et scripts dans `engine/recueils/relecture/`) ; restent Hamon et les autres livres de mois (Chaignon : fait le 29 déc.). **Hamon (14 nov.)** : PDF retrouvés sur bibliotheque-catholique.com (catégorie « catechisme », 3 tomes, mêmes scans Google que ceux de l'app ; `vendor/sources/hamon/bc{1,2,3}.pdf`, non versionnés). Passe sûre faite (`engine/recueils/relecture/hamon/nettoyer.py` : 611 « cœur » réparés, 1 131 mots coupés recollés, numéros de page, « -t-il »). La comparaison à deux lectures (`hamon/prep.py` + `commun/aligner.py`) n'est pas sûre telle quelle sur Hamon (« cæurs » → « cours », renvois abîmés) : à rendre plus prudente, puis relecture à l'œil des cas restants, tome par tome. **Tome 1 relu (14 nov.)** : seconde lecture Tesseract (`OMP_THREAD_LIMIT=1`, 5 lots en parallèle), tri prudent (`hamon/decider.py` : seules les fautes lettre pour lettre, mot courant du livre, sans toucher aux accents ni aux chiffres romains), cas évidents tranchés sur la liste, cas incertains sur planches d'images (`hamon/decisions_t1.txt`) ; 449 mots corrigés. **Tome 2 relu aussi (14 nov.**, `hamon/decisions_t2.txt`, rattrapage `hamon/rattraper.py`). **Tome 3 relu aussi** (`hamon/decisions_t3.txt`) : **Hamon entièrement relu (14 nov.)** (même méthode : `prep.py 2 27 …`, `decider.py`, `appliquer.py`). **Hamon repris sur les images (25 déc.)** : deux lectures neuves comparées au texte, écarts douteux vus sur le scan, six méditations perdues retrouvées et ajoutées **à la fin** (les corrections de l'utilisateur tiennent au rang : ne jamais insérer ni retirer une entrée au milieu) ; bilan et limites dans `docs/audits/RELECTURE_HAMON_2026-12-25.md`. Notes de bas de page sorties du corps et trois évangiles remis à leur place d'après l'image. **Notes de bas de page : faites (26 déc., branche `claude/notes-hamon`)** : 2 944 notes lues sur l'image, chacune à sa méditation, corps inchangés ; huit passages illisibles (`A_FOURNIR.md`) ; `docs/audits/NOTES_HAMON_2026-12-26.md`. **Chaignon (14 nov.)** : pas d'autre édition en ligne (archive.org 1872 seulement). Toute la relecture se rejoue avec `engine/recueils/relecture/chaignon/chaine.sh <texte d'origine> <dossier archive.org> <sortie>` : pages du t. 2 où l'encre du verso transparaît recopiées à l'œil (`manuel_t2/`, `pages_manuelles.py`) ; méditations que le découpage avait fondues dans S:95 séparées (`decouper_t2.py` : S:96 « L'amour de Dieu, ses motifs », T:Adv1-0, T:Adv2-0) ; notes de bas de page sorties du texte d'après la mise en page ABBYY et rangées sous « ### Notes » (`notes.py`) ; seconde lecture Tesseract (822 corrections sûres + ~520 tranchées, `decisions_t{1,2,3}.txt`) ; corrections de plusieurs mots (`ponctuel.py`) ; appels de note retirés du texte (`appels.py`). **Parcours des jours ordinaires relu sur le scan (22 nov.)** : les 96 méditations S:1 à S:96, mot douteux par mot douteux (mots inconnus et motifs suspects du corps, hors notes), chaque cas vu sur une bande du scan à 300 dpi ; 405 corrections sûres (appels de note lus « h », « b », « K », « 11 » pour « Il », « j’v » pour « j’y », mots collés ou coupés, lettres confondues, quelques mots justes mais faux comme « vit de la loi » pour « foi », t. 1 p. 433) dans `chaignon/decisions_22nov.txt` (rejouable par `commun/remplacer.py`) ; ~45 cas incertains listés dans `chaignon/restes_22nov.txt` (dont trois notes latines restées dans le corps du texte, S:3, S:53, S:78). **Avent et temps de Noël hors parcours relus sur le scan (22 nov.)** : T:Adv1-0 à T:Adv4-0, L:3 à L:14, D:11-30, D:12-03, D:12-08 (×2), D:12-21, D:12-26, D:12-27, D:01-01, D:01-06, D:01-25, D:01-29, D:02-02 (24 méditations, t. 2 p. 276-467), lecture suivie du corps de chaque méditation, chaque cas vu sur une bande du scan à 300 dpi : 342 décisions sûres (`chaignon/decisions_hors_22nov.txt`, rejouable par `commun/remplacer.py`), dont folios et titres courants mêlés au texte, « 11 » pour « Il », appels lus « h », « b », « L », « î » pour « ! », « Tunique » pour « l’unique », « famé » pour « l’âme », latin vu sur l'image (« Tollit peccata mundi », « Cum gratiarum actione », « Gavisi sunt gaudio ») ; les trois notes latines de S:3, S:53, S:78 remises sous « ### Notes » à leur rang (`chaignon/notes_22nov.txt`). Cas laissés : `chaignon/restes_hors_22nov.txt` (~60 : signes illisibles ou bandes mal situées, notes encore dans le corps, méditations fondues : XIII dans L:10, XVII dans D:02-02, introduction du Carême à la fin de D:01-29). Restent : ~120 notes non retrouvées, le latin des notes et des citations, les mots justes mais faux que le repérage ne voit pas, les autres méditations hors parcours (Carême, temps pascal, après la Pentecôte, sanctoral de février à novembre) à relire de la même façon, quelques pages abîmées non recopiées.
3. **Étape 10** : **faite** (14 nov.) : `/imprimer` (livret 110 × 170, fiche du jour A5, calendrier A4), `/historique`, `/profil`, liens depuis l'onglet Profil.
4. **Roue symbolique** : **faite** (14 nov.) : `/roue`, `app/src/lib/roues.ts`, données `data/roues.json` (générées par `engine/roues/construire.py` à partir de la Vulgate clémentine). Départ : premier dimanche de l'Avent.
   - **À remplir (demande du 14 nov.)** : chaque élément de chaque roue doit mener à un texte à lire ou à prier. Liées : vertus théologales, plaies, douleurs de Marie, dons du Saint-Esprit, douleurs de saint Joseph, Credo, mystères du Rosaire, chapelets. **Vides (20 roues)** : un Dieu, Trinité, mages, œuvres satisfactoires, concupiscences, fins dernières, évangélistes, vertus cardinales, sacrements, vices capitaux, œuvres de miséricorde (2), demandes du Pater, sept paroles, psaumes de la pénitence (6 sur 7), béatitudes, chœurs des anges, commandements, fruits du Saint-Esprit, apôtres, et la lecture des Évangiles (89 chapitres : texte du chapitre absent). Exemple de l'utilisateur : choisir « les 4 évangélistes » doit permettre de lire le chapitre d'Évangile du jour. Se fait au fur et à mesure, sources anciennes seulement.
   - **Décisions (14 nov.)** : traduction **Crampon 1923** à côté de la Vulgate ; roue des évangélistes = **chapitre suivant** de l'évangéliste du jour (un marque-page par Évangile) ; roues à méditer = **verset de l'Écriture** qui fonde l'élément (latin + Crampon) ; ordre : **Évangiles d'abord**, puis fins dernières, puis le reste.
   - **Fait (14 nov.)** : Évangiles Crampon 1923 + Vulgate (`data/ecriture/evangiles.json`, page `/ecriture?ref=Mt 5`, `app/src/lib/ecriture.ts`) ; champ `lecture` des éléments de roue (« Mt 5, 3-10 », ou « Mt » = chapitre suivant de ce livre) ; roues « Lecture des quatre Évangiles » et « évangélistes » reliées ; les roues déjà installées reçoivent les nouveaux champs (`completerElements`, meta « roues-champs »). **Fait aussi (14 nov.)** : toute la Bible Crampon 1923 (73 livres, `engine/ecriture/bible.py` → `data/ecriture/<livre>.json`, `app/src/lib/livres-bible.ts`) ; chaque élément des roues à méditer ouvre son passage (`LECTURES` dans `engine/roues/construire.py`), les 120 passages relus dans les deux textes (`engine/ecriture/verifier_lectures.py`). Numérotation : psaumes de Crampon = hébreu (« Ps 130 | 129 ») ; Siracide différent (« Si 41, 1-2 | 41, 1-4 ») ; Crampon écrit « Yahweh » dans l'Ancien Testament.
5. Optionnel : litanies des défunts (lundi) **faites** (14 nov., textes donnés par l'utilisateur, FSSPX Canada et salve-regina.com, sur la roue du lundi) ; formule de renouvellement du cordon **composée** à la demande de l'utilisateur (`hortus:renouvellement-cordon-saint-joseph`) ; correction : la ligne « Litanies du jour » n'était plus divisée par jour sur les installations neuves (réparation `reparerLitanies`) ; modèle d'e-mail avec code (`supabase/modeles/lien-magique.html`) : abandonné le 14 nov. (Supabase interdit de modifier les modèles en offre gratuite sans SMTP personnalisé), **repris** le 26 déc. pour le mot de passe oublié : `supabase/README.md`. Faits : litanies du dimanche, mardi, jeudi ; dévotion du dimanche ; mois de juillet (Boylesve).
6. **Vue d'ensemble de l'année (demande du 14 nov., étape à venir)** : une page calendrier qui montre toute l'année d'un coup, pour voir comment les dévotions à jours comptés (neuvaines, trentains, 33 jours de Montfort…) se suivent ou se superposent. Couches : le temporal de l'Église (temps liturgiques), les dévotions de chaque mois (mois de Marie, du Sacré-Cœur, du Précieux Sang, des âmes…), les dévotions personnelles, et les dates du profil spirituel (baptême, confirmation, première communion, consécrations… : champ `FetePerso.profil`). **Fait (14 nov.)** : page `/calendrier/annee` (frise des mois et roue de l'année, bouton entre les deux ; calculs dans `app/src/lib/annee.ts`, testés) ; superpositions listées par paires ; anniversaires du profil : rappel la veille par défaut (et migration `rappelsDuProfil`), liens d'action de grâces sur Aujourd'hui (`app/src/lib/anniversaires.ts` : Te Deum du Paroissien 1890, action de grâces et Au Christ-Roi de Thésaurisons 1941). **Réponses (14 nov.)** : frise en bandes **et** roue de l'année (bouton pour passer de l'une à l'autre) ; départ au **premier dimanche de l'Avent** ; toucher un jour ou une bande **ouvre ce jour** (page Aujourd'hui à cette date) ; anniversaires des dates du profil : **rappel la veille**, **ligne sur Aujourd'hui**, et **prière d'action de grâces** ce jour-là (ou rénovation des promesses du baptême ; texte ancien sourcé uniquement).
7. **Neuvaines du plan sans texte (14 nov.)** : reliées par titre (`TEXTES_DES_DEVOTIONS` dans `app/src/lib/seed.ts`, une fois, si la dévotion n'a pas été modifiée). **Faites** : Immaculée Conception (Weber 1899), Sacré-Cœur (S. Alphonse, trad. Riche 1884 : affections et prières des neuf jours), Nativité de Notre-Dame (Recueil de neuvaines, Lévis 1886, archive.org `cihm_29753`). Assomption (même recueil 1886) et Noël (*Le divin Sauveur*, Tournois 1897, archive.org `ledivinsauveurm01ligu`, Ench. n° 124) **faites** aussi. Rosaire et Toussaint **reliés** (14 nov.) à des textes déjà présents, faute de neuvaine propre (chapelet de S. Dominique + litanies de la sainte Vierge, Ench. n° 396 ; litanies des saints, n° 687), avec la règle en note. **Reste** : S. Louis-Marie Grignion de Montfort (28 avril) : prière ancienne au bienheureux (béatifié en 1888) à trouver (21 nov. : deux candidats sans intégration, Chauvin 1888 et un cantique de 1904, voir `A_FOURNIR.md`). Indulgences : n° 326 (fêtes de la Vierge, 5 ans une fois le jour), n° 361, 250, 396.

8. **Couronnes (demande du 14 nov.)** : « succès » sobres quand une quête est achevée, gardés dans le Profil avec la promesse attachée (approuvée seulement, avec sa source). **Réponses** : ton sobre et liturgique (carte enluminée, pas de « succès débloqué ») ; quêtes : séries à jours comptés, mois entiers, constance (jours de suite), lectures (Évangiles en entier) ; titres plus beaux et variés, tirés de la tradition ; un jour manqué : la série recommence ; tout reste privé (pas de partage). **Fait (14 nov.)** : `app/src/lib/couronnes.ts` (calcul déduit des faits et des coches, testé), carte `CarteCouronne.svelte` (s'ouvre une fois sur Aujourd'hui, meta locale « couronnes-vues »), trésor dans le Profil, bouton « J'ai lu ce chapitre » sur `/ecriture` (coche `lecture:Mt 5`). Promesses sourcées : premiers vendredis (Gautrelet 1855, p. 12), premiers samedis (La Porte Latine, Pontevedra 1925 ; huit samedis : Ench. n° 367). Versets d'exergue relus dans Crampon et la Vulgate.
9. **Guéranger, tomes 8-15 (14 nov.)** : seconde lecture Tesseract des PDF d'archive.org (`vendor/sources/gueranger/gNN.pdf`, non versionnés ; `hamon/prep.py` avec `PDF=`), tri `GUERANGER=1 decider.py` (règle des ligatures fi/fl lues ti/H), corrections sûres appliquées par contexte puis propagées aux seules entrées OCR (jamais au texte propre), décisions en série sur les cas proches (`/tmp/claude-0/gu_bulk.py`, recopié dans `engine/recueils/relecture/gueranger/en_serie.py`), quelques règles globales (traits d'union perdus « luimême », « évèque »). ≈ 5 300 mots corrigés ; mots inconnus des entrées OCR : ~11 % → ~10 % (le reste est surtout latin, noms propres, « œ »). **Reste** : ≈ 6 000 désaccords non tranchés, en majorité des alignements parasites (titres courants, colonnes latin-français) ; pistes : relecture à l'œil des passages lus chaque jour par l'app, ou recherche d'une transcription propre (domgueranger.net s'arrête au temps pascal). **Relecture sur le scan, entrée par entrée (22 nov.)**, dans l'ordre où l'app les lit en 2026-2027 (sanctoral d'avril du t. 8 d'abord), pages entières à 330 dpi (archive.org `lanneliturgiqu08gu.pdf`, hors dépôt) : D:04-02 (saint François de Paule) et D:04-05 (saint Vincent Ferrier) relus, 113 décisions sûres dans `gueranger/decisions_v08_22nov.txt` (`remplacer.py … --ocr`, texte propre jamais touché), dont titres (« B I-Rançois de Fal'le » → « S. François de Paule »), dates (« iSoy » → « 1507 »), leçons et répons latins recopiés sur l'image, sigles ℣/℟ ramenés à « V/. », « R/. » comme dans le reste du recueil ; laissés : colonnes latin-français entremêlées, bas de page effacé (`gueranger/restes_v08_22nov.txt`). Suite : D:04-11 et la fin du sanctoral d'avril-mai du t. 8, puis T:Pasc2-0, t. 9, 12-15. **Repris le 26 déc. : voir le point 1.**
10. **Éditeur de recueils (SPEC § 9 ; PLAN_ETAPES, étape 9) : fait (21 nov., lot 11, voir REFONTE § 6).** Oublié jusqu'à l'audit des consignes du 20 nov. :
    `/recueils` est en lecture seule (liste des recueils écrite en dur). Il faut pouvoir ajouter un recueil (clavier,
    copier-coller nettoyé, fichier), le découper par jours, l'affecter à un mois, un temps liturgique, une fête ou une
    neuvaine, et corriger une entrée livrée. Planifié comme **lot 11** dans `docs/conception/REFONTE_2026-11-18.md` § 6,
    après le lot 5.

- Lot Dimensions : D1, D3, D4, D5 faits (docs/conception/LOT_DIMENSIONS.md § 7) ; **D2 (relecture humaine des 89
  classements) reste à faire par l'utilisateur**, dans la fiche de chaque texte.
11. **Bréviaire romain (lot 9) : fait pour 2026-2027 (21 nov.).** Pour l'année suivante : `python3 engine/office/breviaire.py
    2027` (Perl, `libcgi-pm-perl`, `web/cgi-bin` dans `vendor/do`), puis ajouter 2027 à `ANNEES_CALCULEES`
    (`app/src/lib/office/breviaire.ts`) et lancer `python3 engine/office/test_breviaire.py 2027`. À faire
    avant le 28 novembre 2027.
12. **Questions ouvertes pour l'utilisateur (21 nov.)** : forme de l'« Ô mon Jésus » en fin de dizaine (forme imprimée de
    1943 trouvée, forme répandue non trouvée dans une édition ancienne : voir A_FOURNIR.md) ; thème de la semaine du mois
    (LOT_DIMENSIONS § 8, non adopté par défaut).
13. **Somme théologique (lot 10) : Iª q. 1-5 faites (22 nov., branche `claude/lot10-somme`).** Chaîne dans `engine/somme/`
    (docstrings de chaque script) : `tess.py` + `selection.py` (Tesseract sur les scans de 1880 et 1874), `voter.py`
    (quatre lectures), `resoudre.py`, puis `planche74.py` (image de l'exemplaire de 1874 et lignes numérotées, « ? » =
    ligne sans accord à relire) ; décisions dans `corrections_fr.txt` (« ¶ » en tête force un alinéa) ; latin :
    `latin_ct.py` (Corpus Thomisticum) contrôlé par `latin_controle.py`, écarts dans `corrections_la.txt` ; intitulés
    latins dans `titres_la.json` ; `construire.py <R.json> corrections_fr.txt <LA.json> titres_la.json pages.json
    data/somme`. Les fichiers intermédiaires (R.json, V.json, LA.json, TL.json, Dsel.json, scans) sont hors dépôt : à
    régénérer avec les scripts s'ils sont perdus. App : `app/src/lib/somme.ts` (article du jour d'après le marque-page
    de l'appareil, meta `marque-somme`), `/lecture/doctrine` (latin en regard comme l'Évangile), `lec:doctrine` comptée
    dans « Lectures du jour » (programme, révision 2). **Suite** : q. 6-11 faites (25 nov., branche `claude/somme-suite`, « § » en tête d'une ligne corrigée = numéro qu'omet Lachat) ; q. 12-13 faites (29 déc., branche `claude/somme-q12-13` : pages entières dans `engine/somme/texte/`, portées dans `corrections_fr.txt` ; `R.json` n'est plus nécessaire pour elles ; « ¤ » en tête d'une ligne = raison du *Sed contra* que Lachat numérote avec les objections) ; q. 14-26 faites, tome I complet (1er janv. 2027, branches `claude/somme-q14`, `claude/somme-q19` ; q. 27-43, tome II, pages dans `texte/t2/`, branches `claude/somme-q39`, `claude/somme-q33`, `claude/somme-q27` : pages entières prises directement par `construire.py`, exemplaire de 1855 en contrôle, outils `comparer.py` et `bandes.py`, audit `docs/audits/RELECTURE_SOMME_2027-01-01.md`) ; fautes d'impression de 1880 corrigées d'après 1855, q. 1-43 (1er janv., branche `claude/somme-coquilles` : `engine/somme/coquilles_1855.tsv`, `coquilles.py`, audit `docs/audits/COQUILLES_SOMME_2027-01-01.md` ; les écarts de mots entre les deux tirages restent ceux de 1880) ; q. 44-49 faites (1er janv., branche `claude/somme-q44`, même règle dès le départ ; fin du t. IV de la léonine : depuis la q. 50, latin au t. V) ; q. 50-64 faites (1er janv., branche `claude/somme-q50` : le traité des anges, fin du tome II) ; q. 65-74 faites (2 janv., branche `claude/somme-q65` : l'œuvre des six jours ; tome III, pages dans `texte/t3/`, page imprimée = scan moins 9 ; exemplaire de 1855 : scan moins 2) ; q. 75-78 faites (2 janv., branche `claude/somme-q75` : l'ame, son union au corps, ses puissances ; q. 50-78 relues face au latin, `docs/audits/SOMME_FRANCAIS_LATIN_2027-01-02.md`, à refaire à chaque lot) ; q. 79-83 faites (2 janv., branche `claude/somme-q79` : l'intelligence, la volonté, le libre arbitre) ; q. 84-86 faites (branche `claude/somme-q84` : comment l'ame connoît les choses matérielles) ; q. 87-89 faites (branche `claude/somme-q87` : l'ame se connoît, ce qui est au-dessus d'elle, l'ame séparée du corps) ; q. 90-95 faites (branche `claude/somme-q90` : la création de l'homme et de la femme, l'image de Dieu, l'état du premier homme) ; q. 96-102 faites (branche `claude/somme-q96` : l'état d'innocence, le paradis) ; q. 103-110 faites (branche `claude/somme-q103` : le gouvernement du monde, la conservation, les anges entre eux et sur les corps ; tome III complet, tome IV commencé, pages dans `texte/t4/`) ; q. 111-119 faites (branche `claude/somme-q111`) : **la première partie est complète** ; q. 119 a. 2, que Lachat laisse en latin, est donné en latin seul, sa raison en note avant le texte ; fautes du livre qui changent le sens : gardées, avec une note sous le passage (`engine/somme/notes_latin.tsv`, décision du 2 janv. 2027) ; **Iª-IIæ ouverte** : prologue et q. 1-5 faits (branche `claude/somme-ia-iiae-q1` ; `engine/somme/parties.py` : clé « Ia-IIae 1 », fichiers `data/somme/Ia-IIae-NN.json`, références « Iª-IIæ q. 1 a. 1 », à la suite de la première partie, qui ne change pas) ; **q. 6-10 faites** (branche `claude/somme-ia-iiae-q6`), avec le **prologue général** de la Somme (t. I, p. 1-2), montré avant la Iª q. 1 a. 1 (`engine/somme/prologue.py`) ; **q. 11-17 faites** (branche `claude/somme-ia-iiae-q11`) : le traité des actes humains est complet jusqu'à la moralité ; suite : q. 18 (t. IV, scan n478), un lot à la fois, sur ordre seulement ; latin : t. V de la léonine jusqu'à la q. 119. Points douteux : `SOURCES_UTILISEES.md` (Somme).
14. **Cartes de communion et de communion spirituelle : faites (24 déc., branche `claude/carte-communion`).** Deux boutons sur
    Aujourd'hui ; conception et décisions dans `docs/conception/CARTE_COMMUNION_2026-12-24.md`.
    **Motif du jour pour chaque fin : fait (24 déc., branche `claude/carte-communion-motifs`)** : tableau approuvé dans
    `docs/conception/MOTIFS_DE_COMMUNION_2026-12-24.md`. Décisions : roulement automatique de la réparation (sur la carte
    seulement ; amende le « pas de roue des intentions » du 21 nov.), péchés personnels sous « les miens », motif du temps
    un jour sur deux dans les longs temps, intentions personnelles inchangées dans leur volet.
    **Petits gestes : faits (25 déc., branche `claude/anim-gestes`)** : la carte se referme (vantaux en 600 ms, puis fondu ; aussi par
    le bouton retour) ; le cierge du mode église s'allume en fondu ; d'un jour à l'autre, la page glisse de 24 px dans le sens du temps
    (`deploiement.ts`) ; le filet d'un moment achevé se dore, une fois, quand on coche sa dernière ligne.
15. **Illustrations anciennes : faites (24 déc., branche `claude/illustrations`).** 231 œuvres du domaine public, une par page,
    **en couleur seulement** (décision du 24 déc. : ni gravure, ni image en deux tons ; branche `claude/illustrations-couleur`),
    choisies d'après la fête, le temps, le jour de la semaine ou la pratique :
    `docs/conception/ILLUSTRATIONS_2026-12-24.md`.
    **Plus grandes et à contempler : fait (24 déc., branche `claude/grandes-oeuvres`)** : second jeu de 1200 px au plus
    (`app/static/oeuvres/`, 45 Mo, gardé une fois vu, hors du téléchargement d'avance), une œuvre différente sur chaque écran du même
    jour, plein écran au toucher.
    **Arche à la couleur du jour, remplie par l'œuvre, cartes de communion dessous : fait (24 déc., branche `claude/arche-du-jour`)** :
    `docs/conception/ARCHE_DU_JOUR_2026-12-24.md`. Animations : à venir, dans un second temps.
    **Le rang se voit : fait (28 déc., branche `claude/solennite-fioritures`)** : une seule mesure, `solennite(jour)`
    (`calendrier.ts`, propriété calendaire lue dans le rang, la couleur et le temporal), et des ornements gradués dans les deux
    directions ; Triduum à l'arche nue, blanc ordinaire sans second filet : `docs/conception/SOLENNITE_2026-12-28.md`.
    **Habit propre des grandes fêtes : fait (29 déc., branche `claude/habits-de-fete`)** : dix-huit fêtes, chacune son cadre d'arche,
    son bandeau, sa lettrine, son semis, dans les deux directions, jour et nuit ; gardé pendant les octaves de 1954 quand l'office est
    celui de l'octave. Table `data/programme/habits.json`, réglage « Habit des grandes fêtes » (allumé d'office), cas d'octave à
    confirmer : `docs/conception/HABITS_DE_FETE_2026-12-28.md`.
    **Ouverture du jour : faite (25 déc., branche `claude/anim-ouverture`)** : à la première ouverture du jour (`jour-leve` dans
    `localStorage`), l'écran d'accueil se lève en 1,6 s (trait à la couleur liturgique, lumière dans l'arche, puis la fête et
    l'introït) ; un toucher l'achève, « Entrer au jardin » répond dès le début, et les jours de noir n'ont pas de lumière. L'accueil
    nomme désormais l'office du jour.
    **Arches entières sur iPhone : fait (31 déc., branche `claude/arches-iphone`)** : Safari étirait la niche des œuvres, coupée à droite
    et en bas ; plus de hauteur en pourcentage dans une boîte à `aspect-ratio`. Chérubins retirés de l'accueil :
    `docs/audits/ARCHES_IPHONE_2026-12-31.md`. Essai : `tests/e2e/arches-iphone.spec.ts`.
    **Un dessin propre au grec : fait (25 déc., branche `claude/dessin-grec`)** : parti C, « le manuscrit ». Tapis de fleurs à la couleur
    du jour, portique en Π en tête des pages, case en losange, Caudex pour les titres. Tout est dans `grecque.css` ; la direction latine ne
    change pas : `docs/conception/DESSIN_GREC_2026-12-25.md`.
    **Trois défauts du grec corrigés (28 déc., branche `claude/bugs-grec`)** : titre du portique qui ne se coupe plus dans un mot
    (flèches de la semaine sous le titre), italique des titres dans la police du texte, décor du portique à 8 px du bord.
    **Reprise du grec : faite (28 déc., branche `claude/grec-reprise`)** : relevé de toutes les pages (centrages, débordements, signes de
    repli), puis Caudex réservée aux capitales, linteau court au-dessus du titre à la place du portique qui encadrait l'image, tapis et
    bandes en miroir, pendants grecs des motifs latins restés là ; le 29 déc., hauteurs, axes et débordements restants. Même document,
    « Reprise ».
    **Une troisième direction, la française : refaite (1er janv. 2027, branche `claude/styles-francais`)**. La première version
    (« le vitrail et le missel », 29 déc.) a déplu à l'utilisateur ; elle est retirée. Il a choisi : clair « blanc et or » (Louis XIV,
    chapelle de Versailles), sombre « la voûte du roi » (saint Louis, Sainte-Chapelle), et la vigne et le blé à la place des têtes
    d'anges, en latine aussi (la grecque garde sa palmette). Décors pris sur des planches anciennes libres de droits. Œuvres faites en
    France d'abord. Tout est dans `francaise.css` et `design/francais/` ; la latine reste d'office :
    `docs/conception/DIRECTION_FRANCAISE_2026-12-31.md`. Les habits des grandes fêtes s'y posent (plein cintre, jour et nuit).
    **Les bréviaires, une œuvre par heure : fait (26 déc., branche `claude/breviaires-illustres`)** : les Heures de la Vierge à l'Officium
    parvum, la Passion au Petit bréviaire du Sacré-Cœur, la fête ou le temps au Bréviaire romain, au téléphone comme au bureau ; 16 feuillets
    et miniatures de plus. Un office inséré dans une pratique garde l'œuvre de sa page : `docs/conception/ILLUSTRATIONS_2026-12-24.md` › Bréviaires.
    **Les bréviaires enluminés, une œuvre par partie : fait (26 déc., branche `claude/breviaires-enlumines`)** : l'ouverture en grand, puis
    hymne, psaumes, leçons ou capitule, cantique de l'Évangile, oraison ; 43 œuvres de plus. La règle « une par page » ne tombe que là.
    Coins : le fond de photo des œuvres rondes, cintrées ou à pignon est transparent (26 déc., branche `claude/coins-des-oeuvres`).
    **Toutes les pages de Lecture, une œuvre : fait (26 déc., branche `claude/lectures-illustrees`)** : la scène du passage lu ou l'auteur
    sacré, saint Thomas ou Dieu à la Somme, la fête ou le temps dans les recueils, David pénitent à l'examen ; soixante œuvres de plus.
    Même document › Lectures.
    **Des fonds d'or pour le grec : fait (26 déc., branche `claude/oeuvres-grec`)** : 121 œuvres de plus, montrées en grec
    seulement ; un fond d'or 348 jours sur 364, 158 œuvres différentes. Même document, « Fonds d'or ».
    **Chaque prière ouverte, une œuvre de son sujet : fait (26 déc., branche `claude/prieres-illustrees`)** : prières et fiches de
    dévotion ; tables `prieres` d'`illustrations.json`, relues prière par prière ; seize œuvres de plus. Même document › Prières.
    **Le tableau d'abord : fait (1er janv. 2027, branche `claude/beaux-tableaux`)** : 75 tableaux baroques, classiques et romantiques,
    gardés par l'utilisateur ; ils passent d'abord en latine et en française, le médiéval reste aux bréviaires, l'or au grec ; aucune
    image de plus par jour. L'Ascension de Gustave Doré ensuite (même branche), puis trois autres
    de ses peintures et cinq de ses gravures : seule exception à la couleur, cinq jours par an, page Lecture du jour seulement. Même document › Le tableau d'abord.
16. **Prière du matin allégée : faite (24 déc., branche `claude/priere-du-matin`).** L'offrande pour gagner les
    indulgences chaque jour, une autre intention et un devoir par jour de la semaine, une supplique chaque jour (litanies de l'humilité dimanche, mardi, jeudi, samedi ; litanies de la bonne mort en trois parties lundi, mercredi, vendredi), invocations de saint Joseph et de tous les saints matin et soir,
    Confiteor le soir seulement, en latin :
    `docs/audits/PRIERE_DU_MATIN_2026-12-24.md` (attribution des litanies, durées, suggestions à décider au § 5).
17. **Compteur d'indulgences : corrigé (24 déc., branche `claude/compteur-indulgences`).** Une fiche latine compte quand le texte
    livré porte la formule de la concession, ou une formule qu'elle admet (`formule_originale` dans `indulgences.json`). Ajoutés :
    prière du matin (Credo latin et trois actes, 14 ans), oraison à saint Gabriel (3 ans). Les textes livrés en français seul restent
    hors du compte : `docs/audits/COMPTEUR_INDULGENCES_2026-12-24.md`.
18. **Le livre ouvert sur ordinateur et tablette couchée : fait (25 déc., branche `claude/livre-ouvert`).** Décision du 25 déc. :
    à gauche l'arche ou l'œuvre, à droite la liste ou le texte ; pour une prière bilingue, le latin à gauche et le français à droite.
    Dès 1000 px : Aujourd'hui, pratiques, office, méditation, page du saint (`DESIGN.md` › Layout). Appariement des deux langues à
    l'affichage seulement, `app/src/lib/regard.ts` (tests sur tous les textes bilingues) : 102 sur 104 en regard. Les deux autres
    donnent le latin entier, puis le français : `lefebvre1870:priere-sainte-gertrude-ave-candidum` (la strophe « Maria Mater
    gratiæ » n'a pas de français dans nos données) et `thesaurisons:trois-gloria-privileges-de-marie` (le latin est la
    concession, non la prière).
19. **Laudate Dominum trois fois par jour : fait (25 déc., branche `claude/laudate-mechtilde`).** Décision de l'utilisateur : le psaume
    CXVI après chaque Angélus (et Regina cæli), sans ligne de plus. La pratique est de sainte Mechtilde, non de sainte Gertrude ; source
    première trouvée : *Le Livre de la grâce spéciale*, III, ch. XVIII, p. 261-263 (aurore, messe, soir), donnée en notice. Le midi
    tient lieu de « la messe », par décision. Latin de l'Enchiridion de 1952, n° 25 (500 jours chaque fois), français de Guéranger. Pas de
    Gloria Patri : ni la concession ni les deux livres n'en parlent.
    **Une offrande avant chaque psaume : faite (26 déc., branche `claude/laudate-formules`).** Trois formules courtes (à l'aurore, à midi,
    le soir), **composées** à la demande de l'utilisateur d'après le même chapitre, et approuvées par lui mot pour mot ; la page dit que ce ne
    sont pas les paroles du livre. Aucune indulgence ne leur est attribuée. Données : `offrandes` sur la section du psaume
    (`programme.json`) ; la k-ième se montre quand k − 1 Angélus sont cochés, quelle que soit l'heure ; au-delà de trois, la dernière
    reste. À l'impression, les trois. Seule exception à la règle « aucun texte composé », décidée par l'utilisateur : ne pas l'étendre.
20. **Cohérence des prières et des jours : faite (31 déc., branche `claude/coherence-des-jours`).** Décisions du 31 déc. : la fête
    l'emporte sur le jour de la semaine (Noël, Pâques, Pentecôte, leurs octaves, fêtes de première classe) et sa prière **remplace** celle
    qui la contredit ; au temps pascal, ni bonne mort, ni litanies de la Passion ou des Sept Douleurs, le lundi restant aux âmes et le
    vendredi à la Passion. 57 jours changés en 2026-2027 ; le 2 novembre, le chapelet dit les litanies des défunts ; l'heure sainte reste proposée chaque
    jeudi ; M. Olier est gardé, l'approbation du volume n'ayant pas été vue. Garde : `coherence.test.ts` ; liste à suivre pour chaque prière ajoutée :
    skill `hortus-ordo` ; tableaux et sources : `docs/audits/COHERENCE_DES_JOURS_2026-12-31.md`.
21. **Huit petites idées (mission 10) : accord de l'utilisateur du 1er janv. 2027, branche `claude/petites-idees`, une PR par idée.** Tout est
    facultatif, rien n'entre seul dans Aujourd'hui, rien de facultatif n'est montré comme manqué.
    - **La messe du dimanche.** Page `/messe` (par Lecture) : Introït du calendrier, épître et évangile. `engine/messe/lectures.py` écrit
      `data/messe/lectures.json` : les **références** du missel (Divinum Officium, 1954), une messe par fichier d'office qui tombe un
      dimanche de 2025 à 2031 (90), chacune contrôlée sur un missel imprimé (Benziger 1942-1944 : `SOURCES_UTILISEES.md` ; Ste Thérèse,
      dimanche en 2027 : Pustet 1939, p. 760). Le verset est donné entier, même quand le missel s'arrête avant sa fin (26 lectures, comme Is 66, 14 « servis ejus »
      à Ste Thérèse) : la note au bas de la page le dit. Un renvoi vers un
      fichier absent, ou une condition de Divinum Officium que le script ne sait pas lire, arrête le script : jamais un autre commun à la place ; le texte est celui de la Bible livrée. Ecclésiastique 24 et
      Actes 7 : numéros de Crampon et de la Vulgate donnés à part. Une ligne d'Aujourd'hui le samedi, seulement si l'on coche la case
      au bas de la page (`messe-samedi`, éteinte d'office). À relancer quand une année du calendrier s'ajoute (`messe.test.ts` le dit).
    - **Malade ou en voyage.** Page `/treve` (par Profil › Mes prières) : du jour choisi à la fin, facultative, Aujourd'hui et les rappels
      reviennent à l'essentiel (`seuilDu` : le choix fait pour un jour passe devant, le choix habituel derrière), et un jour sans coche n'est
      pas dit manqué dans Dévotions (`etat(…, excuse)`). Réglage `treves` (`treve.ts`), sur l'appareil seulement, ni compte
      ni sauvegarde, mis de côté si un autre compte s'ouvre ici (`intime.ts`) ; les trêves passées restent notées.
      Ni `journee()` ni une seule ligne du programme ne change.
      Prière du voyage : l'Itinéraire (`heuresnoailles1762:itineraire`), latin et français de 1762, choix de l'utilisateur (1er janv. 2027).
    - **Prière en famille.** La page de saint Jean Eudes (`eudes1906:priere-en-famille`) porte « Le lecteur » et « Tous » là où la voix change,
      selon la rubrique du livre (l'italique au lecteur, les actes à tous) : `reperes.ts`, au rendu seulement, le texte ne bouge pas.
    - **Préparer sa confession.** Page `/examen/confession` (lien dans l'Examen particulier) : le combat du carnet depuis la dernière
      confession, des notes, les prières d'avant et d'après déjà livrées. Notes et date de la dernière confession : `localStorage`, sur l'appareil
      seulement, ni compte ni sauvegarde (`LOCAL_APPAREIL`) ; « Confession faite » efface les notes. Si un
      autre compte s'ouvre sur l'appareil, elles sont mises de côté avant même le choix (`intime.ts`), jamais emportées, et reviennent au
      premier compte quand il se reconnecte. Aucune liste de péchés n'est proposée.
    - **Le carnet d'examen reste sur l'appareil** (1 A, 1er janv. 2027). `examens` n'est plus une collection synchronisée : rien ne part
      (remplace le lot 4 de l'examen particulier sur ce point). La copie que le compte avait se lit encore et se réunit ici (`recevoirExamen`,
      `sync-carnet-recu`) ; un autre compte ouvert sur l'appareil ne voit pas le carnet du premier (`sync-carnet:<compte>`), même avec « Emporter ». Page `/examen`, « Où est
      mon carnet » : le risque est dit (téléphone perdu, app supprimée), et la copie du compte se retire **à la demande seulement**
      (`retirerCarnetDuServeur`) : tout est réuni puis relu ici, sinon rien ne s'efface ; lignes de ce compte seul, dans la version lue ;
      effacement vrai, jamais `efface: true`, qui viderait les autres appareils. La sauvegarde en fichier garde le carnet. Aucun changement
      au serveur : la règle « supprimer ses documents » existait.
    - **Mes défunts.** Page `/profil/moi/defunts` (Profil › Moi), vide et facultative : une ligne de `db.fetes`, rubrique `defunt`, titre précédé
      de « † », donc sur l'appareil et dans le compte comme les anniversaires (choix 2 A). Le jour de la mort, Aujourd'hui montre le nom, le temps
      passé et deux prières (`anniversaires.ts`) ; rien les autres jours. Les rappels ne disent jamais le nom (`rappels.ts`).
    - **Neuvaine à plusieurs.** « Prier à plusieurs », sur une neuvaine de neuf jours qui a une prière livrée, envoie un lien
      `/neuvaine#j=…&p=…` (`neuvaine-a-plusieurs.ts`) : la prière et le premier jour, après le « # », donc jamais envoyés à un serveur ; ni titre
      personnel, ni intention, ni nom, ni compteur. Qui l'ouvre choisit de la suivre (une dévotion personnelle, une seule par lien) ; rejointe en
      chemin, elle garde les jours qui restent, sans manque. Dans l'app installée, le lien se colle (Dévotions › Rejoindre une neuvaine).
    - **Carnet de grâces.** Page `/profil/moi/graces` (Profil › Moi), vide et facultative (`graces.ts`) : clé `graces` de `localStorage`, sur
      l'appareil seulement, jamais au compte, mise de côté si un autre compte s'ouvre (`intime.ts`), mais dans le fichier de sauvegarde
      (`Sauvegarde.graces`). Un an après, une ligne d'Aujourd'hui y ramène, sans redire le texte ; un 29 février revient le 28.
    - **Signaler une faute.** Bouton au bas de chaque prière livrée et non modifiée (`SignalerFaute.svelte`, `fautes.ts`) : partent, au seul
      toucher sur « Envoyer la remarque », la prière, le passage et la remarque ; ni nom, ni courriel, ni compte. Table `fautes_signalees` en
      ajout seul, lue par l'utilisateur dans le tableau de bord. Migration appliquée le 1er janv. 2027, avec son accord écrit.

## Récollection du mois (1er janv. 2027, branche `claude/recollection-du-mois`)

Facultative : un ou deux jours par mois, au jour choisi, un exercice différent chaque mois dans le cadre du P. Chaignon. Un encadré
d'Aujourd'hui l'ouvre ; jamais une ligne, jamais manquée. L'exercice de saint Jean Eudes peut se faire en heures, une par année vécue ;
la date de naissance reste sur l'appareil. Décisions, modèle et points à savoir : `docs/conception/RECOLLECTION_DU_MOIS_2026-12-31.md`.

## Propre de France (1er janv. 2027, branche `claude/propre-de-france`)

Décision de l'utilisateur, qui remplace celle du 12 novembre : propre de France, sans diocèse particulier. Le moteur le calcule
par-dessus le calendrier universel, resté intact ; l'app le montre d'office (Profil › L'application › Calendrier pour l'éteindre).
Le Bréviaire romain a les mémoires de Ste Geneviève et de Ste Clotilde, les offices de Ste Jeanne d’Arc, de S. Remi, de Ste Thérèse et de S. Denis.
L'Introït de Ste Geneviève, de Ste Jeanne d’Arc et de Ste Clotilde, absentes de Divinum Officium, vient de `engine/messe/france.json`.
Le dimanche où l'indult de 1802 remet la solennité de l'Épiphanie, de la Fête-Dieu ou des saints Pierre et Paul, une ligne le dit, et de même la solennité de Ste Jeanne d'Arc au 2e dimanche de mai ; l'office ne change pas.
Si le fichier d’un office manque, l’app le dit et n’en montre pas un autre. Fêtes, preuves, choix
confirmés et suite : `docs/conception/PROPRE_DE_FRANCE.md`.

## Premier samedi du mois : sa ligne (1er janv. 2027, branche `claude/premier-samedi`)

Remarque de l'utilisateur : la dévotion des premiers samedis ne se voyait pas dans Aujourd'hui. Elle n'était qu'une mention
sous le Chapelet. Elle a maintenant sa ligne, comme le premier vendredi (`programme.json › plan › premier-samedi-du-mois`),
avec `jardin:premiers-samedis-du-mois` : la demande de Notre-Dame à Pontevedra, les quatre exercices, la promesse. Le texte
et le compte de la série ne changent pas ; la ligne se coche à part du Chapelet.

**Ses prières** (2 janv., branche `claude/premiers-samedis-prieres`). Remarque de l'utilisateur : la page expliquait la dévotion sans rien
donner à prier. Suivent maintenant, sous la demande de Notre-Dame : la prière en réparation des injures contre la sainte Vierge
(`thesaurisons:reparation-injures-sainte-vierge`, *Thésaurisons* n° 281 ; Ench. 1952, n° 329, 500 jours), la consécration au Cœur de Marie
(Desgenettes, 1852), et, repliée, l'explication des quinze mystères de saint Alphonse (1841) pour le quart d'heure de méditation. Confession,
communion et chapelet gardent leurs propres lignes. L'explication de saint Alphonse ne sert au Chapelet que le vendredi : rien n'est dit deux fois.
L'autre acte de réparation (Ench. 1952, n° 328) n'a pas de français ancien trouvé : `A_FOURNIR.md`.

## Siège apostolique vacant (2 janv. 2027, branche `claude/siege-vacant`)

Décision de l'utilisateur, le 1er janvier 2027 : « considère le siège vacant oui ». Le Bréviaire romain omet donc d'office, aux prières
fériales de Laudes et de Vêpres, « Orémus pro beatíssimo Papa nostro N. » et son répons, latin et français (Hugueny, pp. XLI et XCIV : « En
cas de vacance du Siège Apostolique ou du siège épiscopal, on omet le verset et le répons correspondants. »). Règle et réglage :
`app/src/lib/siege-vacant.ts` ; Profil › L'application › Calendrier pour le remettre. Aucun texte effacé.

Suite, décidée par l'utilisateur le 2 janvier 2027 (branche `claude/siege-vacant-suite`), sous la même case :
- **évêque** (« l'omettre aussi ») : « Orémus et pro Antístite nostro N. » et son répons, même règle du livre ;
- **litanies des saints** (« suivre le rituel ») : Laudes du 25 avril et des Rogations, « Ut omnes ecclesiásticos órdines… », sans « Orémus pro
  Pontífice nostro N. », son répons ni l'oraison (*Rituale Romanum*, tit. V, ch. 3, p. 107) ; en français, sans « le Souverain Pontife et » ;
- **communion** (« mettre la collecte ») : l'intention « pour le Pape » cède sa place à « pour l'élection d'un pape » (`siege` dans
  `communion.json`), avec la collecte du Missel, en latin seul (français ancien : A_FOURNIR) ;
- **neuvaines de 1886** : le renvoi à l'oraison pour le pape est omis ; **indulgences** « aux intentions du Souverain Pontife » : rien ne
  change, une note (`NoteDesIntentions.svelte`) dit pourquoi (Mahoney, 1949, q. 485). Tout le reste (Guéranger, Précieux-Sang, Sainte Face…)
  demeure. Les mots omis sont écrits dans `siege-vacant.ts`, jamais retirés des données.

## Le questionnaire pour tous (2 janv. 2027, branche `claude/questions-pour-tous`)

Les cases de goût ne se cochent plus chez un nouveau ; « Les petites prières » sont deux cases ; les prières plus particulières attendent
derrière « En voir d'autres » ; une seule question sur ce que l'on porte. Rien ne change pour qui a déjà l'app, même après reprise ou
synchronisation. Détail et mécanisme : `docs/conception/QUESTIONNAIRE_2027-01.md`, § 6. Douze prières et quatre appartenances (confréries,
tiers-ordre) s'ajoutent à la demande, jamais cochées d'avance : § 7. Une case `ajoutee` n'appartient à aucun temps ; sans « oui », son
entrée n'existe ni dans la journée ni dans « Régler le programme ».

## Guéranger : mots abîmés des tomes XII à XIV (2 janv. 2027, branche `claude/gueranger-mots-abimes`)
884 passages rendus d'après l'image, 49 notes non lues ; la vigile de la Toussaint a son jour (et la veille quand elle est anticipée).
Détail : `docs/audits/GUERANGER_MOTS_2027-01-02.md`.

## Guéranger : Noël, Pâques, la Fête-Dieu, le Sacré-Cœur (2 janv. 2027, branche `claude/gueranger-textes-absents`)
22 lectures absentes ajoutées en fin de tome, comparées mot à mot au livre (74 corrections vues sur l'image) ; messe et vêpres du Sacré-Cœur recopiées
des images. Dédicace des églises : sa lecture, au 9 novembre. Détail : `docs/audits/GUERANGER_ABSENTS_2027-01-02.md`.

## Fêtes reportées : leur lecture les suit (2 janv. 2027, branche `claude/fetes-transferees`)
Le 5 avril 2027, l'office est de l'Annonciation, mais Guéranger, Hamon et Chaignon ouvraient saint Vincent Ferrier. `clesDuJour` (`meditations.ts`) met
la date propre de la fête reportée devant celle du jour, d'après `fichier_divinum_officium`. Exception : la Vierge Reine (31 mai), absente des livres.
