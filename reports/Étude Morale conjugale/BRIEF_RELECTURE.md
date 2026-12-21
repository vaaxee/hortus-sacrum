# Consigne commune de relecture et des passes

Dossier : `reports/Étude Morale conjugale/`. Notes : `research_notes/Morale conjugale corpus scolastique 1/`.
Lire d'abord : `CHARTE.md`, `STYLE_BOSSUET.md`, `COMMENTAIRE.md`, `PEDAGOGIE.md`, `LEXIQUE_REF.md` (parties I et III),
et `/home/user/hortus-sacrum/reports/PROMPT_ETUDE_DOGMATIQUE.md` §§ 6-8.

Pour chaque chapitre qui t'est confié (`parties/chN.md`) :

## 0. Sauvegarde
`cp parties/chN.md /tmp/claude-0/s/413019103639/scratchpad/relec/chN_v0.md` (crée le dossier). Chaque passe part de
la version précédente et en garde une copie `chN_vK.md`.

## 1. Relecture critique (corrections permises : citations et faits)
Relève et corrige :
- **B (blocages)** : citation latine/italienne/anglaise qui ne se retrouve pas dans les notes (contrôle par script :
  pour chaque bloc `>` original et chaque « … » de 6 mots et plus en langue étrangère, chercher une sous-chaîne
  normalisée dans les notes 01-14 ; à défaut, chercher dans `LEXIQUE_REF.md`). Une citation introuvable est corrigée
  d'après la note si la note a le texte, sinon remplacée par une paraphrase marquée et une mention [A] ; jamais
  « complétée » de mémoire. Aussi : document ou auteur postérieur au 9 octobre 1958 cité comme autorité ; statut
  [L]/[P]/[I]/[A] manquant sur une source ; verdict hors échelle.
- **I** (inférence non fondée : un « donc » qui crée une conséquence absente), **R** (renvoi faux : T-, §, DS/DB),
  **C** (contradiction avec un autre chapitre ou avec LEXIQUE_REF), **E** (expression : registre non chaste, détail
  physique en français là où les manuels gardent le latin, jargon non défini).
Les corrections de citations, de renvois et de statuts sont *autorisées* et sont les seules qui peuvent faire
échouer `invariants.py` : dans ce cas, note précisément ce qui a changé et pourquoi dans ton compte rendu.
Interdit : changer un verdict, retirer une réserve (*application de l'étude*, « au sens probable »), retirer une
note, une pièce T-, un tableau, une balise SCHEMA, le bloc BIBLIO.

## 2. Passes, chacune contrôlée
Pour chaque passe : `python3 outils/invariants.py VAVANT.md VAPRES.md` doit répondre « OK : appareil intact ».
1. **Style** (STYLE_BOSSUET) : période et phrase brève, liaisons visibles, propriété des termes ; ni pastiche, ni
   archaïsme ; ni « donc » ajouté.
2. **Traductions** (PROMPT § 6) : tout original cité a sa traduction ; terme technique traduit à sa première
   occurrence dans le chapitre ; vocabulaire constant (LEXIQUE_REF III) ; « (trad. de l'étude) » quand il y a lieu.
3. **Commentaire** (COMMENTAIRE.md) : chaque citation importante est suivie de ce qu'elle établit et de ce qu'elle
   n'établit pas.
4. **Pédagogie** (PEDAGOGIE.md) : chaque objection suit les cinq temps en gras (**L'objection en clair.** **Les
   notions.** **Le contexte.** **Les réponses.** **Le bilan.**) ; une notion est définie avant d'être employée.
Les ajouts sont permis (traductions, phrases de commentaire), les pertes non. Ne rallonge pas sans nécessité :
un chapitre ne doit pas croître de plus de 10 %.

## 3. Fin
Remplace `parties/chN.md` par la dernière version. Vérifie une dernière fois `invariants.py chN_v1.md chN.md` (v1 =
version après la relecture critique). Pas de git. Ne touche à aucun autre fichier que tes chapitres.
Compte rendu bref par chapitre : blocages trouvés et corrigés, items I/R/C/E les plus importants, résultat de chaque
contrôle d'invariants, points qui restent à vérifier (pour l'apparat). Réponds par ton rapport final (handback).
