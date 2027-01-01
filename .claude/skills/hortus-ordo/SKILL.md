---
name: hortus-ordo
description: Programme unique et calcul de la journée d'Hortus Sacrum (journee(), data/programme/programme.json, Quand, Choix, insertions, pages composées, unicité, surcouche utilisateur). À charger avant toute modification de la liste du jour, d'une pratique, d'une page composée, d'une rotation, d'un point d'insertion ou de la migration Dexie.
---

# Hortus Sacrum — ordo du jour (programme unique)

Références : `docs/conception/REFONTE_2026-11-18.md` (§ 2, § 2.10 et § 2.8 « Réalisé »), `docs/cahier/SPEC.md` § 11,
`docs/LISTE_DU_JOUR.md`, `docs/audits/AUDIT_DEVOTIONS_2026-11-18.md`.

## Architecture à préserver

```
data/programme/programme.json (livré, revision par entrée)
  ⊕ table Dexie « programme » (surcouche : actif, ordre, durée, rappels, ajouts personnels)
  ⊕ contexte du jour (data/calendar, pratiques du plan, roues)
        ↓
journee(programme, ctx)   — fonction pure, app/src/lib/programme/journee.ts
        ↓
Journee { lignes, lectures, contexte, couverture, manques, … }
        ↓
Aujourd'hui · /pratique/[id] · Imprimer › jour · rappels · historique · tests
```

Interdits : revenir aux migrations ponctuelles dans `seed.ts` ; stocker la liste du jour ; un second moteur ou un
second système de règles `Quand` ; tirage aléatoire dans la journée.

## Vocabulaire (`app/src/lib/programme/types.ts`)

- `Quand` : `jours_semaine`, `semaines_du_mois`, `mois`, `annees` (« paires » / « impaires », année civile), `tempora`, `dates` (« MM-JJ » / « AAAA-MM-JJ »), `office`
  (regex), `code_tempora` (code du temporal, « Quadp3-2 »), `autour` (jours comptés autour d'une ancre : « MM-JJ »,
  `{ jour }`, `{ rang, jour_semaine }`, `{ profil: 'bapteme' }`, date du profil spirituel fournie par
  `Contexte.profil` / `datesDuProfil`, ou `{ fete: 'Sancti/03-25' }`, fête au jour où le calendrier la célèbre,
  translation comprise, fournie par `jour.fetes` / `avecFetes` ; sans cette date, la condition ne vaut jamais), `examen_actif`,
  `reponses` (réponses du profil, `Contexte.reponses` / `reponsesDu` : sans réponse, jamais vrai ; ligne existante :
  `sauf: { reponses: { cle: 'non' } }` ; ligne nouvelle : `reponses: { cle: [...] }`, sur `insertion.quand` pour une prière
  insérée ; `docs/conception/PREMIERE_OUVERTURE.md`), `ou`, `sauf`. Même vocabulaire
  que `indulgences.json`.
- `Choix` : identifiant, `selon: 'jour_semaine' | 'rotation' | 'quand' | 'saint_du_jour'`. Un choix donne **un** texte ou rien.
- `Extrait` : `section`, `de`/`a`, `phrase`, `retirer`, `rang_du_jour` — ancres **exactes**, vérifiées par test.
- `Section` : `texte`, `notice`, `point`, `champ`, `editorial` (titre de mise en page), `partie` (titre repliable qui regroupe
  les sections suivantes ; `replie` = fermée à l'ouverture).
- `Insertion` / `Coupure` : points d'insertion (`repartir` : une section par passage d'un point répété, fruit de chaque mystère) (fin de dizaine, Angélus, prières du matin et du soir, fin de l'office du saint).
- `page.fois` : nombre de récitations (cases) quand le livre n'en donne pas les heures (salut des plaies : 5) ; `page.heures`
  l'emporte et sert aussi aux rappels.
- `EntreeProgramme.titres` : `{ quand, titre }[]`, titre de la ligne certains jours (le premier cas valable ; sinon `titre`).
- `page.propose_dans: 'prog:…'` : page **facultative** (heure sainte du jeudi). Jamais dans `Journee.lignes` : elle est dans
  `Journee.proposees` et s'ouvre par un bouton de sa page hôte. Ni rappel, ni avancement, ni jour manqué ; son unicité avec l'hôte
  est vérifiée par test (`unicite.test.ts`). `"aujourdhui"` au lieu d'un identifiant : un encadré en haut d'Aujourd'hui (récollection du mois).
- `EntreeProgramme.motif` : descriptif, ne filtre rien. `motif.pourquoi` (et `plan[cle].pourquoi`) : « Pourquoi aujourd'hui ? »,
  cas `{ quand?, dit?, rangs?, valeurs?, ajout?, texte, source }`, **obligatoire** pour toute entrée ou pratique (`pourquoi.test.ts`).
  Phrase courte, en « vous », sans promesse, indulgence ni renvoi interne ; source nommée, ou « choix de l’app » /
  « programme de l’app » (« votre choix » : seulement ce que chacun règle ; `mentions.test.ts`) ; « l'Église fête » seulement avec un `quand.office`. Règles : REFONTE § 2.6. `motif.note` n'est jamais affichée.

## Règles

1. **Unicité** : un texte une seule fois par jour, y compris dans les pages composées (inclusion : fragments de 8 mots,
   un tiers retrouvé, `fragments()` dans `texte.ts`). Doublon → corriger la composition, jamais masquer à l'interface.
   Seules exceptions : les formules communes déclarées dans `programme.json › formules` (signe de croix, Gloria Patri…),
   et les **répétitions déclarées** dans `programme.json › repetitions` (`{ texte, entrees, raison, source }`, lues par
   `repetee()` dans la garde de `journee()` et par `unicite.test.ts`) : à ce jour, les trois Ave de saint Alphonse
   (`beringer:trois-ave-immaculee-conception`) matin et soir (décision du 2 déc. 2026, Beringer n° 444 ; Ench. n° 358
   « chaque fois », compté deux fois par `bilan.ts`). Jamais de répétition sans décision ni raison écrite.
2. **Intégrer plutôt qu'ajouter** (SPEC § 11.2) : insérer dans une séquence hôte plutôt que créer une ligne.
3. **Déterminisme** : même date + même contexte → même journée. Les roues sont des rotations déterministes.
4. **Texte jamais réécrit** pour la mise en page : pages = extraits par ancres, `editorial` pour les seuls titres de mise en page.
   Un renvoi d'un texte à une autre prière (« psaume *De profundis* ») devient un lien par `programme.json › renvois`
   (`{ expressions, texte, source }`, expressions exactes, rendu par `rendre(corps, renvois)` de `markup.ts`), jamais
   en modifiant le texte (décision du 2 déc. 2026).
5. **Surcouche** : une correction livrée (`revision`) n'écrase jamais un réglage de l'utilisateur ; lignes modifiées
   reprises avec la page « Ce qui a changé » (`/programme/changements`).
6. Un texte cité doit exister dans `data/prieres/sources.json` ou `jardin.json` ; sinon `a_fournir` dans `programme.json`
   et `A_FOURNIR.md`.
7. **Prières obligatoires** (lignes `praecipua` : matin et offrande, Angélus, chapelet, soir ; décision du 26 nov.) :
   chaque prière dite a un titre (indulgence Ench. 1952, prescription de l'Église ou d'une archiconfrérie, promesse
   attestée) ; un texte sans titre est **remplacé** par un texte ancien de même fonction (jamais ajouté en plus), en
   coupant l'hôte par ancres (`a` / `de`, morceaux suivants en `suite: true`) ; sans remplaçant, il reste. Tableau
   élément par élément : `docs/audits/PRIERES_OBLIGATOIRES_2026-11-26.md`.

## Ajouter une prière : liste de cohérence (décision du 31 déc. 2026)

`docs/audits/COHERENCE_DES_JOURS_2026-12-31.md` ; gardée par `coherence.test.ts`. Pour chaque prière ajoutée ou déplacée :

1. **Pourquoi ce jour ?** La raison et sa source sont écrites dans `motif.pourquoi` (sinon « choix de l’app »).
2. **Le jour de la semaine** : elle s'accorde à la dédicace (`cycles.json`) ou elle est de chaque jour.
3. **Le temps** : au temps pascal, ni bonne mort, ni litanies de la Passion ou des Sept Douleurs. Le temps donne le ton, le jour ajoute une
   touche.
4. **La fête** : elle l'emporte à Noël, à Pâques, à la Pentecôte, dans leurs octaves et aux fêtes de première classe. Une prière grave s'y
   tait (`sauf`) ; celle de la fête la **remplace**, sans s'ajouter.
5. **Le mois** ne contredit rien de ce qui précède.
6. **Une seule litanie** à la fin du chapelet, une seule supplique le matin, unicité du texte (règle 1).
7. **Classement relu** dans `dimensions-textes.json` (`releve`) : jamais une dimension devinée.
8. Une exception s'écrit dans `ADMIS` (`coherence.test.ts`) avec sa raison ; elle ne s'invente pas pour faire passer le test.

## Tests à faire passer (vitest, sur toute l'année 2026-2027)

`journee.test.ts`, `unicite.test.ts`, `composees.test.ts` (pages composées mot pour mot contre
`programme/references/pages-composees.json`), `migration.test.ts`, `heures.test.ts`, `matrice.test.ts`, `bilan.test.ts`, `coherence.test.ts` (une prière ne contredit pas son jour).

Avant une modification structurelle : `mcp__Graphify__graphify_impact` / `graphify_callers` sur le symbole touché
(le graphe est à jour quand son `commitSha` = `git rev-parse HEAD`).
