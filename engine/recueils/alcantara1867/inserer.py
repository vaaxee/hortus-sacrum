"""Les Prières de sainte Gertrude et de sainte Mechtilde, trad. F. Pierre d'Alcantara, Paris, Lethielleux, 1867.
Seulement les parties que l'app n'a pas dans la traduction Denis (`gertrude:*`) : Ire partie (matin, journée, soir),
IIIe (louanges, sauf les actes déjà présents chez Denis), IXe (confession) et le Testament de l'âme ; puis (29 déc.
2026) les prières des IVe à VIIIe et Xe parties, comparées une à une à celles de Denis et du Livre de la grâce spéciale.
Transcription : couche texte Google relue contre Tesseract, écarts tranchés sur l'image (decisions.txt ; outils/ :
bt.py VUES > brut, md.py brut > pN.md, fmt.py applique decisions.txt et titres.json et écrit les .md des pièces).
Bibliothèque (Prières) seulement : aucune ligne dans programme.json, aucune indulgence comptée.
Usage : python3 -I engine/recueils/alcantara1867/inserer.py"""
import json, pathlib

ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI.parents[2] / 'data/prieres/sources.json'
d = json.loads(SRC.read_text(encoding='utf-8'))
for p in json.loads((ICI / 'pieces.json').read_text(encoding='utf-8')):
    p['corps'] = (ICI / p.pop('fichier')).read_text(encoding='utf-8').strip()
    for k in ('texte', 'debut', 'fin'):
        p.pop(k, None)
    i = next((k for k, x in enumerate(d['pieces']) if x['id'] == p['id']), None)
    if i is None:
        d['pieces'].append(p)
    else:
        d['pieces'][i] = p
    print(p['id'], len(p['corps']))
SRC.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
