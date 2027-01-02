#!/usr/bin/env python3
"""Page de titre et approbation de chaque livre pris : images à lire à l'œil, et indices tirés du texte.

Usage : python3 -I titres.py <dossier des livres> <dossier des images> <titres.json> [id…]

La lecture machine ne fait que désigner la page ; l'édition du catalogue est relevée sur l'image.
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

livres, images, sortie = sys.argv[1:4]
VILLE = re.compile(r'\b(PARIS|LYON|TOURS|LILLE|BRUXELLES|TOURNAI|TOURNAY|MONTR[EÉ]AL|QU[EÉ]BEC|POITIERS|NANCY|AVIGNON|TOULOUSE|'
                   r'BESAN[CÇ]ON|DINAN|LIMOGES|BORDEAUX|MARSEILLE|ROME|LI[EÈ]GE|MALINES|GAND|LOUVAIN|CLERMONT|ANGERS|NANTES|'
                   r'GRENOBLE|CASTERMAN|MAME|LIBRAIRE|LIBRAIRIE|[EÉ]DITEURS?|IMPRIMEUR)', re.I)
AN = re.compile(r'\b1[67-9]\d\d\b|M\s?\.?\s?D\s?\.?\s?C{2,}[CLXVI. ]*')
APPRO = re.compile(r'approbation|imprimatur|permis d.imprimer|nihil obstat|nous,? .{0,60}([eé]v[eê]que)|avec (l.)?autorisation', re.I)


def note(t):
    u = t.strip()
    n = len(u)
    if not 20 < n < 1500:
        return -9
    return (4 * bool(VILLE.search(u)) + 4 * bool(AN.search(u)) + 2 * bool(re.search(r'\bPAR\b|TOME|[EÉ]DITION', u))
            + sum(c.isupper() for c in u) / max(1, sum(c.isalpha() for c in u)) * 4 - n / 500 - 6 * ('Google' in u and n > 400))


def faire(b):
    d = f'{livres}/{b}'
    t = open(d + '/texte.txt', errors='replace').read().split('\f')
    pleines = sum(len(p) > 200 for p in t)
    if pleines < len(t) / 3:  # pas de couche texte : lire les vingt premières pages à la machine
        os.makedirs(f'{images}/ocr/{b}', exist_ok=True)
        subprocess.run(['pdftoppm', '-r', '110', '-gray', '-l', '16', d + '/livre.pdf', f'{images}/ocr/{b}/p'])
        t = []
        for f in sorted(os.listdir(f'{images}/ocr/{b}')):
            if f.endswith('.pgm'):
                t.append(subprocess.run(['tesseract', f'{images}/ocr/{b}/{f}', '-', '-l', 'fra', '--psm', '6'],
                                        capture_output=True, text=True, env={**os.environ, 'OMP_THREAD_LIMIT': '1'}).stdout)
    n = [(note(p), i) for i, p in enumerate(t[:25], 1)]
    titre = max(n)[1] if n else 1
    appro = [i for i, p in enumerate(t[:40], 1) if APPRO.search(p) and 'Google' not in p[:3000]][:4]
    subprocess.run(['pdftoppm', '-r', '60', '-f', str(titre), '-l', str(titre), '-scale-to', '620', '-png', '-singlefile',
                    d + '/livre.pdf', f'{images}/{b}'])
    return b, {'page_de_titre': titre, 'pages_approbation': appro, 'lecture': re.sub(r'\s+', ' ', t[titre - 1])[:500] if t else ''}


os.makedirs(images, exist_ok=True)
deja = json.load(open(sortie)) if os.path.exists(sortie) else {}
qui = sys.argv[4:] or sorted(b for b in os.listdir(livres) if os.path.exists(f'{livres}/{b}/texte.txt') and b not in deja)
with ThreadPoolExecutor(3) as ex:
    deja.update(dict(ex.map(faire, qui)))
json.dump(deja, open(sortie, 'w'), ensure_ascii=False, indent=1, sort_keys=True)
print(len(qui), 'livres')
