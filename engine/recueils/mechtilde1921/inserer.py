"""Le Livre de la grâce spéciale, révélations de sainte Mechtilde, traduites sur l'édition latine des Pères Bénédictins de
Solesmes, nouvelle édition revue et corrigée, Tours, Mame, 1921 (archive.org « lelivredelagrace00mech », University of
St. Michael's College ; page imprimée = vue − 32). Permis de réimprimer (Solesmes, 27 juillet 1920, dom Paul Delatte) et
permis d'imprimer (Tours, 2 septembre 1920) vus sur l'image (vue 8).
Livre de révélations : seules les prières formelles, données comme texte à réciter, sont reprises (4 pièces) ; les
prières déjà dans l'app en traduction Denis (gertrude:*) sont écartées (voir decisions.txt).
Bibliothèque (Prières) seulement : aucune ligne dans programme.json, aucune indulgence comptée.
Usage : python3 -I engine/recueils/mechtilde1921/inserer.py"""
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
