# Conception : l'examen particulier dans Hortus Sacrum (11 décembre 2026)

**État : plan écrit, rien de codé.** C'est une proposition à valider. Les questions ouvertes sont au § 9.

## 1. La demande

L'utilisateur veut, chaque jour, faire son **examen particulier** dans Hortus Sacrum. Concrètement :

- les **questions** d'un examen, qu'il peut **sélectionner** ;
- une **résolution** qu'il peut sélectionner, ou écrire lui-même.

Elle fait suite au travail mené sur Temperamentum (examen des quatre tempéraments, `vaaxee/apps-`, dossier `temperamentum/`) :

- une recherche des livres d'examen libres de droits : `temperamentum/docs/EXAMENS_SOURCES.md` ;
- une page « Examen particulier » qui tient le carnet des deux comptes quotidiens de saint Ignace.

Réponses déjà données par l'utilisateur (AskUserQuestion, 11 déc.) :

| Question | Réponse |
|---|---|
| Que faire maintenant ? | **Plan écrit seulement** : ce document, sans code |
| Quels examens de Tronson transcrire ? | **Tout le tome II** (les examens transposables à un laïc) |
| Résolution | **Le texte de Tronson ou la mienne** : le IIIe point du livre, ou une résolution personnelle gardée dans la surcouche |
| Comptes | **Midi et soir**, comme saint Ignace |

## 2. Règles du projet qui s'appliquent

- **Sources (CLAUDE.md § 13, REPRISE).** Les questions et moyens de la page Temperamentum sont des **résumés rédigés pour ce site**. Ils ne peuvent pas entrer dans Hortus Sacrum.
  - Ici, tout texte d'examen est **recopié mot pour mot** d'une édition ancienne identifiée, relu sur l'image, avec la page ou la colonne.
  - Pas de texte de liaison inventé : les titres de mise en page sont `editorial`, comme pour les pages composées (REFONTE § 2.8).
- **Le texte sourcé reste intouchable.** La sélection des questions ne réécrit rien. Elle choisit des **extraits** (paragraphes numérotés) d'un texte livré, comme `extrait.paras` le fait déjà.
- **Surcouche utilisateur (§ 12).** Tous les choix de l'utilisateur vont dans sa base, jamais dans les données livrées :
  - l'examen en cours ;
  - les questions cochées ;
  - la résolution choisie ou écrite ;
  - les comptes.

  Une correction livrée de Tronson arrive d'elle-même ; la sélection reste.
- **Programme unique (§ 3, REFONTE § 2).** L'examen particulier est une pratique déclarée **une fois** dans `programme.json`. Elle prend la forme d'insertions dans des hôtes existants, pas d'un moteur parallèle.
- **Unicité (§ 10).** Le test d'unicité doit passer. Les questions de Tronson ne recouvrent aucun texte du jour, mais la vérification par inclusion s'applique quand même.
- **Hors ligne et synchronisation.** Tout fonctionne sans réseau (IndexedDB). La synchronisation passe par la table Supabase `documents`.

## 3. Les sources

### 3.1 Tronson, *Examens particuliers*, tome II : la source principale

Titre : *Examens particuliers sur divers sujets, propres aux ecclésiastiques **et à toutes les personnes qui veulent s'avancer dans la perfection***.

Chaque examen suit le même plan, ce qui convient exactement à la demande :

| Point | Contenu | Usage dans l'app |
|---|---|---|
| I. POINT | Adoration de Notre-Seigneur dans la vertu en cause (prose) | lecture, repliable |
| II. POINT | « Examinons… » puis **questions numérotées** (1., 2., 3.…) | **questions sélectionnables**, une par numéro |
| III. POINT | Prière de résolution à la première personne, souvent suivie d'une sentence latine | **résolution sélectionnable** |

Éditions possibles, toutes libres de droits :

| Édition | Où | Atout | Défaut |
|---|---|---|---|
| Paris, Des-Hayes, **1730**, t. II | archive.org `bub_gb_UaNcl1dVrOAC` (et t. I : `bub_gb_b7vrEv_2QTkC`) | pages, couche texte | s long (ſ) et graphie du XVIIIe : OCR très bruité |
| Lyon, Mossy, **1811**, t. II | Google Livres `G8c9AAAAIAAJ` (t. I sur archive.org : `examensparticul00trongoog`) | graphie modernisée, OCR meilleur | t. II hors archive.org, donc PDF à fournir |
| **Migne, *Œuvres complètes*, 1857**, t. II, col. 581-920 | archive.org `uvrescompltesd02tron` | typographie moderne, scans d'Ottawa, renvois par colonne | deux colonnes : l'ordre de lecture est à reconstituer |

**Recommandation : Migne 1857** comme texte de base, relu sur l'image, colonnes alignées par `djvu.xml`. La graphie retenue est celle de cette édition. L'édition de 1730 sert de témoin pour les cas douteux.

**Périmètre.** Le t. II traite :

- foi, confiance, charité envers Dieu ;
- charité envers le prochain (dix examens, dont « défauts contre cette vertu » et « amour des ennemis ») ;
- religion, prudence chrétienne ;
- humilité (cinq degrés), orgueil, vanité, ambition, présomption ;
- modestie ;
- mortification : humeur, passions, esprit, jugement et volonté propres, amour-propre, imagination, sens ;
- pénitence, obéissance, pauvreté, chasteté ;
- patience, maladies, oisiveté, tentations, paix intérieure, tiédeur.

Sont **écartés** : les examens propres aux clercs ou aux religieux (modestie ecclésiastique, réfectoire, tonsure, obéissance et pauvreté de profession…). La liste exacte, examen par examen, est établie au lot 1 et soumise à l'utilisateur.

### 3.2 Les textes de méthode

Ce sont des textes courts, en tête de la page, repliables.

- **Saint Ignace, *Exercices spirituels*, n° 24-31** (examen particulier : trois temps, deux examens, quatre additions).
  - Traduction Jennesseaux, Paris, Gigord, 1913, archive.org `exercicesspirit00igna`.
    *Faite le 11 déc. sur une autre traduction* : P. Paul Debuchy, Paris, Lethielleux, imprimatur 1910, archive.org `exercicesspiritu00igna`, p. 31-34 (le scan exploitable).
  - Une transcription existe (livres-mystiques.com, « édition libre de tout droit », 2005). Elle est à **contrôler sur le scan** avant usage, selon la règle « éviter l'OCR quand une transcription propre existe ».
- **En option** : le *Manuel du chrétien* (Toulouse, 1793 ; réimpr. Québec, 1813, archive.org `manuelduchrtieno00unse`), « VIe remède : l'examen » et « pénitences conditionnelles » (p. 228-229). C'est la pratique de l'examen particulier écrite **pour les laïcs**.

### 3.3 Ce qui n'entre pas

- Les résumés de Temperamentum (voir § 2).
- Beaudenom, *Pratique progressive*. Seule la traduction anglaise de 1912 est libre. La règle de traduction de travail ne vaut que pour les manuels d'archiconfréries : à **ajouter à `A_FOURNIR.md`** si l'utilisateur trouve l'original français (numelyo, BM de Lyon).
- La Palma : en anglais seulement (1873). Même remarque.

## 4. Les données livrées

### 4.1 Texte : un recueil

Fichier `data/examens/tronson.json`. Il est produit par `engine/recueils/tronson/` (chaîne `hortus-ocr`) et copié dans `static/data` par `scripts/seed.mjs`.

```jsonc
{
  "source": { "ouvrage": "Examens particuliers sur divers sujets…", "edition": "Œuvres complètes de M. Tronson, Paris, Migne, 1857, t. II", "url": "https://archive.org/details/uvrescompltesd02tron" },
  "examens": [
    {
      "id": "tronson:charite-prochain-defauts",
      "titre": "De quelques défauts contre la charité envers le prochain",
      "groupe": "Charité envers le prochain",          // titre de la série dans le livre
      "colonnes": "…",                                 // colonnes de Migne, relevées au lot 1
      "adoration": "Adorons la bonté ineffable de Dieu…", // I. POINT, mot pour mot
      "questions": [                                    // II. POINT, un élément par numéro du livre
        { "n": 1, "corps": "N'avons-nous point conçu légèrement quelques mauvais soupçons…" },
        { "n": 2, "corps": "…" }
      ],
      "intro_questions": "Examinons en quoi nous avons manqué…", // phrase d'entrée du II. POINT, s'il y en a une
      "resolution": "…",                                // III. POINT, mot pour mot
      "sentence": { "latin": "…", "ref": "S. Bern., ep. 107" }
    }
  ]
}
```

Un II. POINT qui n'est **pas** numéroté (en prose) donne une seule « question », son paragraphe entier : on ne découpe jamais au sens. La méthode d'Ignace va dans `sources.json`, en pièces ordinaires (`ignace:examen-particulier`, `ignace:quatre-additions`).

### 4.2 Programme : une pratique, trois insertions

Dans `data/programme/programme.json`, une entrée `prog:examen-particulier`, **inactive par défaut**. Elle s'active quand l'utilisateur choisit un examen.

| Moment | Hôte | Point | Ce qui s'insère |
|---|---|---|---|
| Matin | `prog:priere-du-matin` | `intentions` | rappel de la **résolution** choisie (texte de Tronson ou personnel) ; une ligne, sans case |
| Midi | `prog:angelus` (heure de midi, `quand.heure: "midi"`) | `apres-oraison` | **premier compte** : « depuis le lever, combien de fois ? », avec + et − |
| Soir | `prog:priere-du-soir` | **nouveau point** dans `paroissien:priere-du-soir`, avant l'ancre « Me voici, Seigneur, tout couvert de confusion » | **second compte** ; les **questions cochées** de l'examen ; la **résolution** ; comparaison avec la veille |

Le point du soir tombe exactement **après** la rubrique de l'examen général du Paroissien (« Examiner sa conscience sur tous ses péchés… »), et **avant** l'acte de contrition. C'est l'ordre d'Ignace (n° 43 : examen, puis demander pardon). Il se pose par `coupures`, sans rien recopier (REFONTE § 2.10). Le test des ancres vérifie que la phrase existe.

Les invités n'ont pas de case (règle des insertions). L'examen particulier est coché avec la prière du soir, et compte zéro minute en durée, sauf réglage.

## 5. La surcouche de l'utilisateur

Nouvelle table Dexie `examens`, en version 5, et nouvelle collection synchronisée `examens`.

```ts
/** Un combat d'examen particulier (surcouche ; jamais dans data/). */
interface CombatExamen extends Base {      // Base : id, modifieLe, supprimeLe…
  examenId: string;                       // « tronson:charite-prochain-defauts »
  questions: number[];                    // numéros cochés ; vide = toutes
  resolution: { livre: true } | { perso: string };
  debut: string;                          // AAAA-MM-JJ
  fin?: string;                           // rempli à l'archivage
  comptes: Record<string, { midi: number | null; soir: number | null }>; // par date
}
```

- **Un seul combat actif** à la fois. Les précédents sont archivés : `fin` rempli, jamais effacés en silence.
- **Supabase** : la contrainte `check (collection in (…))` de `public.documents` doit accepter `examens`. Il faut donc une migration, sur le modèle de celle qui a ajouté `programme`.
- **Restauration** : la sélection survit à une correction livrée de Tronson. Une question dont le numéro disparaîtrait est signalée sur la page (« question retirée de l'édition ») et jamais supprimée de la sélection sans le dire.

## 6. Les écrans

1. **Dévotions › Examen particulier** (`/devotions/examen-particulier`, ou une route `/examen`). Parcours :
   - la méthode d'Ignace, repliée ;
   - la **liste des examens** de Tronson par série, avec un filtre ;
   - la page d'un examen : I. POINT ; II. POINT avec une **case par question** (« toutes » par défaut) ; III. POINT avec le choix **« résolution du livre »** ou **« ma résolution »** (champ libre) ;
   - le bouton « Commencer ».
2. **Aujourd'hui** : rien de nouveau dans la liste. Les insertions vivent dans les hôtes, ce qui évite la ligne de trop.
3. **Carnet** (même route, onglet « Suivi ») :
   - comptes jour par jour, sur 14 jours ;
   - semaine par semaine, avec la moyenne par jour noté ;
   - archives des combats ;
   - boutons « Passer à un autre examen » et « Terminer ».

   On reprend la logique pure de Temperamentum (`temperamentum/src/examen/journal.ts` : semaines, tendance, jour précédent), **réécrite en TypeScript du projet** et testée en vitest.
4. **Historique** (`/historique`) : la régularité de l'examen particulier y figure comme les autres pratiques.
5. **Mode église** : les insertions suivent la page hôte. Les boutons + et − restent assez grands.

Charte : composants existants (`FicheTexte`, `Case`, ornements). Les boutons de compte suivent les jetons (`tokens.css`). À faire valider par l'agent `hortus-esthetique`.

## 7. Le lien avec Temperamentum

Il n'y a **pas de liaison réseau** : Temperamentum s'interdit toute requête. Deux options sont proposées (question 4) :

1. **Suggestions statiques** dans Hortus : pour chaque tempérament, les examens de Tronson qui répondent aux pentes décrites par Hock. Pour un mélancolique-bilieux par exemple : charité envers le prochain (défauts ; amour des ennemis), orgueil, présomption, paix intérieure, patience, mortification du jugement propre. Le tempérament se choisit à la main dans le profil (`/profil`), sans test.
2. Rien : l'utilisateur choisit librement son examen.

## 8. Plan par lots

| Lot | Contenu | Vérification |
|---|---|---|
| 1 | **Inventaire du t. II** (Migne 1857) : liste des examens et colonnes ; partage laïc ou clerc à valider par l'utilisateur | tableau dans `docs/audits/TRONSON_INVENTAIRE.md` |
| 2 | **Transcription**, par séries (charité, humilité et orgueil, mortification, vertus diverses) ; double lecture Tesseract, décisions sur l'image ; `data/examens/tronson.json` | relecture ; test : chaque examen a un titre, ≥ 1 question, une résolution, ses colonnes |
| 3 | Méthode d'Ignace (Jennesseaux 1913) dans `sources.json`, relue sur le scan | test des pièces |
| 4 | Dexie v5 `examens`, collection `examens`, migration Supabase ; logique pure du carnet + tests | `npm run test` |
| 5 | Programme : `prog:examen-particulier`, point du soir par `coupures`, insertions midi et matin ; tests d'unicité et d'ancres | `unicite.test.ts`, `journee.test.ts` |
| 6 | Écrans (choix, sélection, carnet) ; e2e Playwright (choisir un examen, cocher 3 questions, ma résolution, compter midi et soir, recharger, hors ligne) | chaîne `hortus-qa` |
| 7 | Suggestions par tempérament (si l'option 1 du § 7 est retenue) | — |

**État (11 déc. 2026)** : lots 1 à 6 faits ; lot 7 en attente (la correspondance tempérament → examens reste à
valider). Écarts de réalisation : l'Angélus visé est celui de `heure: "12:00"` ; l'entrée est désactivée par le champ
`inactive_par_defaut` et réactivée par le réglage `actif` de la surcouche, sans nouvelle règle `Quand` ; les insertions
sont une sorte de section `examen` rendue depuis la surcouche. Pas encore faits : la ligne de l'examen dans
`/historique` (§ 6.4) et l'essai hors ligne de l'e2e (le rechargement est vérifié).

Fin de chaque lot : mettre à jour `SOURCES_UTILISEES.md`, `docs/REPRISE.md` et `A_FOURNIR.md` (colonnes illisibles).

Le lot 2 est de loin le plus long : environ 340 colonnes de Migne. L'interface (lots 4 à 6) peut avancer dès que la première série est transcrite.

## 9. Décisions de l'utilisateur (11 décembre 2026)

Réponse : « je valide toute tes recommandations / pour le 4 choix libre mais on commence par ceux du tempérament / 5 oui ».

1. **Édition de base** : Migne 1857 (*Œuvres complètes de Tronson*, t. II, col. 581-920), relue contre le scan. Les éditions 1811 et 1730 ne servent qu'au contrôle.
2. **Ordre des séries** : d'abord la **charité envers le prochain**, puis l'**humilité** et l'**orgueil**. Le reste suit.
3. **Place du soir** : après la rubrique de l'examen général, avant « Me voici, Seigneur ».
4. **Choix de l'examen** : libre. L'utilisateur peut prendre n'importe quel examen transcrit. Mais la transcription commence par les examens qui répondent aux défauts du tempérament, et l'écran de choix les propose en tête (§ 7, sans requête réseau).
5. **Manuel du chrétien** : oui, sa page sur l'examen particulier et les pénitences conditionnelles est ajoutée (§ 3.2).

Lot 1 (inventaire) : `docs/audits/TRONSON_INVENTAIRE_2026-12-11.md`.
