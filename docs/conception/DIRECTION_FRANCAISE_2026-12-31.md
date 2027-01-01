# Direction « française » : saint Louis et Louis XIV

Livrée le 1er janvier 2027, branche `claude/styles-francais`. Remplace « le vitrail et le missel »
(`DIRECTION_FRANCAISE_2026-12-28.md`).

## 1. Décision de l'utilisateur

La première charte lui a déplu. Sur maquettes, il a choisi :

- **sombre** : « la voûte du roi » (saint Louis, la Sainte-Chapelle) ;
- **clair** : « blanc et or » (Louis XIV, la chapelle de Versailles) ;
- **ornement** : la vigne et le blé à la place des petits anges, partout où il en restait.

La même image du jour sert en clair et en sombre. De vrais détails anciens, à petite dose : l'application ne doit pas être
chargée. La latine reste la direction d'office. Latine et grecque ne changent pas, hors cet ornement ; la grecque garde sa palmette.

## 2. Ce qu'on voit

| Rang du jour | Clair | Sombre |
| --- | --- | --- |
| Ordinaire | moulure dorée | voûte, deux filets d'or |
| 2e classe | moulure et filet d'or | voûte, trois filets d'or |
| 1re classe | moulure et filet bleu de roi | voûte, filet rouge entre deux ors |
| Triduum | un filet | un filet, sans voûte |

- Les habits d'une grande fête remplacent ce décor.
- La voûte est réservée à l'image du jour et à celle du mois. Sur les pages de prière : un cadre doré étroit le jour, un
  filet d'or la nuit.
- En tête de page, un bandeau ancien. Dessous, un trait à la couleur liturgique.
- Titres en Cormorant Garamond, texte en EB Garamond. Lettrine d'or uni ; J et Q, qui descendent, sont plus petites.
- Imprimée, la page n'a ni voûte ni cadre : l'encre du clair, sur blanc.

Contrastes (texte sur fonds et cartes) : 4,6 au moins pour la lettrine, 5,6 pour tout le reste.

## 3. Où c'est

- `app/src/lib/design/francaise.css` : tout le style ; `app/src/lib/design/francais/` : voûte, bandeaux, cadre (environ 160 Ko).
- `app/src/lib/design/pampre.webp` (32 Ko) et `Ornement.svelte` (`nom="pampre"`) : le cul-de-lampe.
- `engine/illustrations/decors_francais.py` : la fabrication, depuis les planches.
- Provenance : `SOURCES_UTILISEES.md`, « Décors de la direction française », et une ligne dans Profil › Apparence.
- Essais : `app/tests/e2e/francaise.spec.ts`.

Retirés : l'arc brisé (masques, cadres de fête, arche d'avancement), la police Pirata One, les motifs de vitrail, le dessin du chérubin.
La barre du bas (`BARRE_DU_BAS_2026-12-31.md`) prend les couleurs de la direction par les variables communes : `francaise.css` n'a aucune
règle pour elle.
