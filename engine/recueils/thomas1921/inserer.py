"""Prières de saint Thomas d'Aquin, trad. A.-D. Sertillanges, Paris, L'Art catholique, 1921 (Imprimi potest et
Imprimatur, Paris, 1920). Archive.org `priresdesaintt00thom`.
Transcription : chaque page relue sur l'image (300 dpi), avec deux lectures OCR en contrôle (Tesseract fra/lat et le
texte ABBYY d'archive.org) ; voir decisions.txt. Français dans `corps`, latin de l'édition dans `latin`.
Office du Saint-Sacrement (p. 16-41) repris sur décision de l'utilisateur du 10 déc. 2026. Écartés : voir decisions.txt.
Bibliothèque (Prières) seulement : aucune ligne dans programme.json, aucune indulgence comptée.
Usage : python3 -I engine/recueils/thomas1921/inserer.py"""
import json, pathlib

ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI.parents[2] / 'data/prieres/sources.json'
d = json.loads(SRC.read_text(encoding='utf-8'))
for p in json.loads((ICI / 'pieces.json').read_text(encoding='utf-8')):
    corps = (ICI / p.pop('fichier')).read_text(encoding='utf-8').strip()
    latin = (ICI / p.pop('fichier_latin')).read_text(encoding='utf-8').strip()
    q = {k: p[k] for k in ('id', 'titre', 'partie', 'categorie', 'usage', 'indulgence', 'source')}
    q.update(latin=latin, corps=corps, revision=p['revision'])
    i = next((k for k, x in enumerate(d['pieces']) if x['id'] == q['id']), None)
    if i is None:
        d['pieces'].append(q)
    else:
        d['pieces'][i] = q
    print(q['id'], len(corps), len(latin))
SRC.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
