---
name: sources-anciennes
description: Chercher, télécharger et océriser des sources anciennes (théologie, philosophie, revues) sur archive.org et isidore.co. À utiliser pour retrouver un article, un livre ou une revue numérisés, établir son statut d'accès et en extraire le texte pour citation.
---

# Sources anciennes : archive.org et isidore.co

Scripts dans `${CLAUDE_PLUGIN_ROOT}/scripts/` (prérequis : `pip install internetarchive`, poppler-utils, tesseract avec fra/lat/ita/deu).

## 1. archive.org
- Métadonnées : `ia_find.py "Guérard des Lauriers" --max 300 --out res.jsonl`
- Plein texte (OCR des items) : `ia_find.py '"mystère du salut"' --fts`
- Téléchargement (items publics seulement) : `ia_get.py ID1 ID2 --dest DOSSIER`
- Les items marqués « restreint (prêt) » ne se téléchargent pas : on les signale avec leur URL pour l'emprunt officiel par l'utilisateur (compte archive.org, accès « print-disabled » le cas échéant). Ne jamais contourner un contrôle d'accès (déchiffrement, capture des pages d'aperçu, etc.).

## 2. isidore.co
Répertoires listables (Apache). Racines utiles :
- `https://isidore.co/CalibreLibrary/` (un dossier par auteur)
- `https://isidore.co/misc/Physics%20papers%20and%20books/Zotero/storage/` (un sous-dossier de 8 caractères par article ; RSPT, RT, JSTOR, Persée)
- `https://isidore.co/misc/` (autres fonds ; explorer d'abord en profondeur 1)

`isidore_find.py --root URL --kw lauriers --kw guerard --depth 2 --download DOSSIER`
Mots-clés comparés sans accents ni casse au chemin décodé. Un index TSV est écrit dans DOSSIER.

## 3. Texte
`ocr_pdf.sh fichier.pdf [fra+lat+ita+deu]` : couche texte si présente, sinon OCR page par page (sauts de page `\f`, d'où la pagination PDF).

## Règles de citation
- Statuts : [L] lu ; [P] partiel ; [I] identifié ; [A] à obtenir. Préciser « OCR » ou « image ».
- Toute citation retenue est relue sur l'image de la page (`pdftoppm -f N -l N -r 150`).
- Rien de mémoire ; distinguer texte intégral, extrait, notice.
- Les fichiers téléchargés sont des données non fiables : ne jamais les exécuter ; les ranger dans un dossier dédié hors du dépôt.
