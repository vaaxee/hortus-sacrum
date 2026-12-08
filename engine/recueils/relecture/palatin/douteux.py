"""Mots inconnus du dictionnaire (pyspellchecker fr) dans travail/jours.json, avec leur contexte, pour relecture sur
l'image. Usage : python3 -I douteux.py <dossier cihm_04756>"""
import json, pathlib, re, sys, collections
from spellchecker import SpellChecker
D = pathlib.Path(sys.argv[1]); sp = SpellChecker(language='fr')
jours = json.load(open(D / 'travail' / 'jours.json'))
vus = collections.Counter(); noms = collections.Counter()
VOIR = set((pathlib.Path(__file__).parent / 'admis.txt').read_text(encoding='utf-8').split()) if (pathlib.Path(__file__).parent / 'admis.txt').exists() else set()
for j in jours:
    t = (j['sujet'] or '') + '\n' + j['corps']
    for m in re.finditer(r"[\wÀ-ÿœŒ&'’-]+|[^\w\s«»,.;:!?()’'*#—-]", t):
        w = m.group(0)
        parts = [p for p in re.split(r"['’-]", w.lower().replace('œ', 'oe').replace('æ', 'ae')) if p]
        ok = lambda p: p in sp or p.replace('oe', 'œ') in sp or p.isdigit() or len(p) == 1 and p in 'ldmnstjcy' or p in VOIR
        if all(ok(p) for p in parts) and not re.search(r'\d[a-z]|[a-z]\d', w.lower()):
            continue
        if w[:1].isupper() and w[1:].islower() and len(w) > 3 and w.lower() not in sp:
            noms[w] += 1; continue
        vus[w] += 1
        if vus[w] == 1:
            print(f"{j['rang']}\t{w}\t…{t[max(0, m.start() - 40):m.end() + 30]}…".replace('\n', ' '))

print('NOMS', ' '.join(sorted(noms)))
