"""Saint Alphonse, Neuvaine du Saint-Esprit, trad. Dujardin (1862) : la première des sept prières, adoration du Saint-Esprit.
Lue sur l'image, puis comparée à une lecture Tesseract : aucun écart de mots. Facultative : citée par la carte de communion de la Pentecôte.
Usage : python3 -I engine/recueils/liguori1862/inserer.py
Ajoute ou remplace dans data/prieres/sources.json les pièces de pieces.json (corps = fichiers .md joints)."""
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
