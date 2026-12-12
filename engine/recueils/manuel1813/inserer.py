"""Manuel du chrétien (Québec, 1813, sur l'édition de Toulouse de 1793), archive.org manuelduchrtieno00unse.
VIe et VIIe remèdes contre la rechute (l'examen ; les pénitences conditionnelles), p. 228-230 : l'examen particulier écrit pour les laïcs.
Transcription en double lecture (djvu archive.org + Tesseract), écarts tranchés sur l'image : decisions.txt.
Usage : python3 -I engine/recueils/manuel1813/inserer.py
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
