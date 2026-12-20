"""Dialogue de sainte Catherine de Sienne, traduit de l'italien par E. Cartier, suivi des Prières de sainte Catherine
de Sienne, 3e éd., Paris, P. Lethielleux, 1892 (exemplaire de Toronto, archive.org « dialoguedesainte00cath »).
Seulement les vingt-six prières (p. 373-430) ; le Dialogue n'est pas une prière. Aucune approbation imprimée.
Doublons cherchés (5-grammes, pièce par pièce) : aucun. La prière au Précieux Sang attribuée à la Sainte
(`precieuxsang1890:priere-sainte-catherine-precieux-sang`) n'est pas dans ce recueil.
Transcription : couche texte ABBYY et Tesseract (fra) fusionnées, écarts tranchés sur l'image, puis relecture complète
page par page sur les images jpg d'archive.org (decisions.txt). Notes du traducteur en fin de prière, en italique.
Bibliothèque (Prières) seulement : aucune ligne dans programme.json, aucune indulgence comptée.
Usage : python3 -I engine/recueils/catherine1892/inserer.py"""
import json, pathlib

ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI.parents[2] / 'data/prieres/sources.json'
d = json.loads(SRC.read_text(encoding='utf-8'))
for p in json.loads((ICI / 'pieces.json').read_text(encoding='utf-8')):
    p['corps'] = (ICI / p.pop('fichier')).read_text(encoding='utf-8').strip()
    i = next((k for k, x in enumerate(d['pieces']) if x['id'] == p['id']), None)
    if i is None:
        d['pieces'].append(p)
    else:
        d['pieces'][i] = p
    print(p['id'], len(p['corps']))
SRC.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
