# La grande bibliothèque

Accord de l'utilisateur du 31 déc. 2026 (« Tous les conseils ») sur l'étude présentée le même jour. Branche
`claude/grande-bibliotheque` pour le premier lot ; **une PR par livre**, l'utilisateur juge à chaque lot.

## Principe

Lire des livres entiers, à son pas, sans charger l'app ni la journée.

- Une page à part, `/lecture/bibliotheque`, ouverte depuis Lecture. **Rien n'entre dans Aujourd'hui**, rien n'est compté dans
  « Lectures du jour », rien n'est montré comme manqué.
- Un livre se télécharge quand on le demande, puis se lit sans réseau ; il se retire de l'appareil de même.
- Le marque-page se pose seul sur le dernier chapitre ouvert, livre par livre, et suit le compte.
- « Un passage par jour » : au choix, un seul livre, éteint d'office. Les passages sont les numéros imprimés du livre, ou le chapitre
  entier si sa fiche le demande (`"passage": "chapitre"`, quand les numéros sont les points d'une méditation) ; le rang vient
  du nombre de jours depuis le choix (déterministe), et le livre recommence une fois fini.

Ce n'est ni un recueil de méditations (`data/recueils`, découpé par jour, téléchargé d'avance) ni une pièce de la bibliothèque de
prières : ces deux systèmes ne changent pas.

## Données et code

| Quoi | Où |
|---|---|
| Texte relu, page par page, tel qu'imprimé | `engine/livres/<id>/texte.txt` |
| Titre, traducteur, édition, approbation, lien | `engine/livres/<id>/fiche.json` |
| Ordre de la bibliothèque | `engine/livres/ordre.json` |
| Construction et contrôle | `engine/livres/assembler.py` (`--verifier`) |
| Livré : index léger et un fichier par livre | `data/livres/` |
| Lecture, téléchargement, marque-pages, passage du jour | `app/src/lib/livres.ts` |
| Pages | `app/src/routes/lecture/bibliotheque/` |

- Service worker : seul `data/livres/index.json` est gardé d'office ; les livres ne sont ni dans l'installation ni dans le téléchargement
  d'avance. Une fois pris, ils restent dans le cache `hortus-donnees` et se rafraîchissent comme les recueils (texte corrigé).
- Réglages du compte : `marque-livres` (réunis livre par livre, le plus récent l'emporte) et `passage-livre`.
  « Fusionner » une sauvegarde les réunit de même. Rouvrir une page en renouvelle la date.
- Ouvrir le chapitre du passage du jour (`&passage=1`), et lire au-delà, ne déplace pas le marque-page de la lecture suivie.
- Une version d'avant ignore les réglages nouveaux, mais son curseur les dépasse : l'app mise à jour relit donc le compte en entier, une
  fois, avant son premier envoi (`sync-cles:<compte>`, `sync.ts`). Vaut pour tout réglage ajouté à `sync-reglages.ts`.
- La page ouverte se note aussitôt dans `localStorage` (`marque-attente`, propre à l'appareil), puis en base : quitter l'app dans l'instant
  ne la perd pas. Même principe que les notes (`brouillons.ts`).
- Un livre retiré pendant que le service worker le rafraîchit n'est pas remis en cache.

## Ordre de livraison

1. La bibliothèque, avec l'**Imitation de Jésus-Christ** (abbé Dassance, Curmer, 1837).
2. **Introduction à la vie dévote** (texte de 1619, éd. Boulenger, Poussielgue, 1909 ; sans la préface ni les notes de l'éditeur, dont la
   date de mort n'est pas trouvée).
3. **Combat spirituel** (P. Brignon S. J., éd. de Montréal, 1912, orthographe moderne ; sans la préface de l'éditeur ni les
   prières de la messe ; les notes, simples renvois, sont entre parenthèses dans le texte).
4. **P. Pègues O. P.**, *Commentaire français littéral de la Somme* : Iª q. 1-13, replié sous « Comprendre » au bas de chaque article.
5. **Chaîne d'or** (abbé Péronne, Vivès, 1868-1869) et **Trésors de Cornelius a Lapide** (abbé Barbier, 1876), en commençant par les
   évangiles des dimanches, repliés sous l'évangile.

Plus tard : le commentaire de Cornelius a Lapide en français (lapide.org, CC0), étiquette « traduction moderne », latin sous un bouton ;
aujourd'hui limité au Pentateuque. Cette exception ne vaut que pour ce commentaire.

**Jamais de texte** du P. Garrigou-Lagrange (protégé jusqu'à fin 2034) ni de Dom Jean de Monléon (jusqu'à fin 2051).

## Méthode de transcription

Deux lectures automatiques du scan (celle d'archive.org, puis Tesseract), comparées ; chaque page recopiée en regardant l'image ; puis
contrôle mot à mot de cette copie contre ces lectures et, s'il existe, celle d'un second exemplaire (`engine/livres/controler.py`),
chaque écart tranché sur l'image (`decisions.txt`). Les fautes de l'imprimé sont gardées et listées dans l'audit du livre
(`docs/audits/IMITATION_2027-01-01.md`, `INTRODUCTION_VIE_DEVOTE_2027-01-01.md`,
`COMBAT_SPIRITUEL_2027-01-02.md`) ; celles du Combat spirituel sont corrigées, à
la demande de l'utilisateur ; un caractère effacé sur un exemplaire et net sur l'autre est rétabli.
