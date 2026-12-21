# Consigne commune des agents de l'annexe

Dossier de l'étude : `reports/Étude Morale conjugale/`. Notes : `research_notes/Morale conjugale corpus scolastique 1/01-14_*.md`.
Modèle de forme : `reports/Étude Trinité/parties/annexe_ch0-1.md` (lire les 80 premières lignes), à ne pas modifier.

## Ce que tu produis

Un fichier `parties/annexe_chA-B.md` (le nom t'est donné), qui reprend, pour chaque ligne des fichiers
`parties/_pieces_chN.md` qui te sont confiés, une pièce :

```
## T-N.k — Auteur, *Œuvre*, lieu (DS/DB s'il y a lieu)

*Renvoi : ch. N, § N.x. Source et statut : édition, page [L/P/I/A] ; provenance : note NN, section XX.*

> texte original (latin, italien, français, anglais…) tel qu'il figure dans la note
>
> « traduction » (trad. de l'étude) — Auteur, *Œuvre*, lieu, éd., p. [statut]
```

Le fichier commence par `# Annexe aux chapitres A et B — textes intégraux` et un paragraphe de méthode (sur le modèle
Trinité, adapté : notes du dossier « Morale conjugale corpus scolastique 1 » ; statuts [L] lu en entier, [P] lu en
partie, [I] connu indirectement, [A] à obtenir ; « OCR seul » pour un texte non collationné ; les AAS de vatican.va
sont un OCR recomposé).

## Règles absolues

1. **Aucun texte de mémoire.** Chaque bloc original et chaque traduction est **copié** depuis les notes (ou depuis un
   fichier déjà téléchargé dans `/tmp/claude-0/s/413019103639/scratchpad/sources/`, en le disant). Tu peux
   allonger un extrait si la note ou le fichier source contient la suite ; tu n'inventes rien.
2. Si la note n'a qu'une traduction ou qu'un résumé : reproduis ce qu'elle a, marque le statut honnêtement, et ajoute
   « Original non transcrit dans le dossier [A] ». Si la note n'a rien de la pièce demandée : garde le titre `## T-N.k`
   (pour que les renvois du corps restent valides) et écris une ligne « Pièce non disponible dans le dossier : … [A] ».
3. Traduction manquante pour un original présent : tu peux la faire, littérale et marquée « (trad. de l'étude) ».
4. Textes sous droits (Pie XII LEV, Griese, Ford-Kelly, Beauvoir, Russell, Stopes, Sanger, Doms, von Hildebrand…) :
   extraits seulement, tels que dans les notes ; pas d'élargissement.
5. Registre : les textes latins des casuistes sur les actes sont reproduits tels quels (c'est leur fonction) ; les
   traductions restent sobres et techniques ; s'il y a lieu, garde le latin pour le détail physique et dis-le en note
   (« détail laissé en latin »), comme le corps.
6. Ordre : celui des numéros T-N.k. Pas de doublon : si deux chapitres demandent le même texte, la seconde pièce dit
   « Voir T-x.y » et ne recopie pas.
7. Pas de notes `[^…]` sauf nécessité ; si tu en mets, préfixe `[^aN-k]` (N = chapitre) et définis-les en fin de pièce.
8. Pas de git. Pas de modification des chapitres ni des notes.

À la fin, rends un compte : nombre de pièces, pièces [A] ou incomplètes (liste), longueur du fichier.
