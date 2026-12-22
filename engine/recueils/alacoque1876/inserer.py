"""Vie et œuvres de la bienheureuse Marguerite-Marie Alacoque, publication de la Visitation de Paray-le-Monial,
2e éd., Paris, Poussielgue frères, 1876 (approbation de l'évêque d'Autun en tête du t. I). Archive.org
`vieetoeuvres02alac` (t. II) ; page imprimée = vue − 6.
Pièces : t. II, « Prières composées par la Bienheureuse », section Ire, le Petit livret (p. 536-549), sept pièces.
Doublons cherchés (7-grammes, contre sources.json, jardin.json et les recueils) : aucune pièce entière dans l'app ;
le Petit bréviaire du Sacré-Cœur (breviaire-sc:*) en reprend des passages épars, mis au masculin (decisions.txt).
Transcription : lue sur l'image page par page (150 dpi), couche texte archive.org en contrôle (decisions.txt).
Orthographe de l'édition gardée ; crochets et notes de l'éditeur de 1876 gardés.
Bibliothèque (Prières) seulement : aucune ligne dans programme.json, aucune indulgence comptée.
Usage : python3 -I engine/recueils/alacoque1876/inserer.py"""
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
