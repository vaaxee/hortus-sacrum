"""Œuvres complètes du vénérable Jean Eudes, t. II, Vannes, Lafolye frères, 1906 (« Exercice de piété »).
Transcription en double lecture (couche texte du PDF + Tesseract), écarts tranchés sur l'image : decisions_*.txt.
Bibliothèque (Prières) seulement : aucune ligne dans programme.json (décision de l'utilisateur, 3 déc. 2026).
Usage : python3 -I engine/recueils/eudes1906/inserer.py
Ajoute ou remplace dans data/prieres/sources.json les pièces décrites dans pieces.json (corps = fichiers .md joints)."""
import json, pathlib

ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI.parents[2] / 'data/prieres/sources.json'
d = json.loads(SRC.read_text(encoding='utf-8'))
for p in json.loads((ICI / 'pieces.json').read_text(encoding='utf-8')):
    p['corps'] = '\n\n'.join((ICI / f).read_text(encoding='utf-8').strip() for f in p.pop('fichiers'))
    if 'fichier_latin' in p:
        p['latin'] = (ICI / p.pop('fichier_latin')).read_text(encoding='utf-8').strip()
    i = next((k for k, x in enumerate(d['pieces']) if x['id'] == p['id']), None)
    if i is None:
        d['pieces'].append(p)
    else:
        d['pieces'][i] = p
    print(p['id'], len(p['corps']))
SRC.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
