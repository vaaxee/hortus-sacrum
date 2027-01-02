"""Textes recopiés sur l'image des livres de bibliotheque-catholique.com (demande du 2 janv. 2027).
Usage : python3 -I engine/recueils/bibliotheque_catholique/textes/inserer.py
Ajoute dans data/prieres/sources.json les pièces de pieces.json qui n'y sont pas encore (corps = fichiers .md joints).
Une pièce déjà livrée n'est jamais remplacée : une correction se fait dans sources.json, avec sa « revision ».
Rien n'est écrit si une adresse ne mène pas au livre cité (verifier_adresses.py)."""
import json, pathlib, runpy

ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI.parents[3] / 'data/prieres/sources.json'
d = json.loads(SRC.read_text(encoding='utf-8'))
fausses = runpy.run_path(str(ICI / 'verifier_adresses.py'))['fausses'](json.loads((ICI / 'pieces.json').read_text(encoding='utf-8')))
if fausses:
    raise SystemExit(f'adresses fausses, rien écrit : {fausses}')
livrees = {x['id'] for x in d['pieces']}
for p in json.loads((ICI / 'pieces.json').read_text(encoding='utf-8')):
    if p['id'] in livrees:
        continue
    textes = [(ICI / f).read_text(encoding='utf-8').strip() for f in p.pop('fichiers')]
    # les deux espaces de fin de ligne (retour forcé) n'ont pas de sens dans le balisage de l'app
    p['corps'] = '\n'.join(l.rstrip() for l in '\n\n'.join(textes).split('\n'))
    d['pieces'].append(p)
    print(p['id'], len(p['corps'].split()), 'mots')
SRC.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
