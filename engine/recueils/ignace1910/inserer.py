"""Exercices spirituels de saint Ignace, trad. P. Debuchy (Paris, Lethielleux, imprimatur 1910), archive.org exercicesspiritu00igna.
Examen particulier et quatre additions (Première semaine, p. 31-34), pour l'examen particulier de l'application.
Transcription en double lecture (djvu archive.org + Tesseract), écarts tranchés sur l'image : decisions.txt.
Usage : python3 -I engine/recueils/ignace1910/inserer.py
Ajoute ou remplace dans data/prieres/sources.json les pièces décrites dans pieces.json (corps = fichiers .md joints)."""
import json, pathlib

ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI.parents[2] / 'data/prieres/sources.json'
d = json.loads(SRC.read_text(encoding='utf-8'))
for p in json.loads((ICI / 'pieces.json').read_text(encoding='utf-8')):
    p['corps'] = '\n\n'.join((ICI / f).read_text(encoding='utf-8').strip() for f in p.pop('fichiers'))
    i = next((k for k, x in enumerate(d['pieces']) if x['id'] == p['id']), None)
    if i is None:
        d['pieces'].append(p)
    else:
        d['pieces'][i] = p
    print(p['id'], len(p['corps']))
SRC.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
