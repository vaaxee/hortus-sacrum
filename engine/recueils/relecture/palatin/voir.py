"""Planches d'extraits du scan pour des mots douteux du texte reconstitué : chaque mot est cherché dans la couche texte
(djvu.xml) et dans la lecture Tesseract des vues données, et la ligne du scan est découpée autour.
Usage : python3 -I voir.py <dossier cihm_04756> <vue début> <vue fin> <fichier des mots, un par ligne>"""
import csv, pathlib, re, subprocess, sys
import xml.etree.ElementTree as ET
D = pathlib.Path(sys.argv[1]); V0, V1 = int(sys.argv[2]), int(sys.argv[3])
mots = [l.rstrip('\n') for l in open(sys.argv[4], encoding='utf-8') if l.strip()]
P = D / 'travail' / 'voir'; P.mkdir(exist_ok=True)
for f in P.glob('*.png'): f.unlink()
objets = ET.parse(D / 'djvu.xml').getroot().findall('.//OBJECT')
index = []  # (vue, texte, boite)
for v in range(V0, V1 + 1):
    for w in objets[v].iter('WORD'):
        x0, y1, x1, y0 = (int(c) for c in w.get('coords').split(',')[:4])
        index.append((v, w.text or '', (x0, y0, x1, y1)))
    with open(D / 'tess' / f'{v}.tsv', encoding='utf-8') as f:
        for r in csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE):
            if r['level'] == '5' and (r['text'] or '').strip():
                x, y, w_, h = (int(r[k]) for k in ('left', 'top', 'width', 'height'))
                index.append((v, r['text'], (x, y, x + w_, y + h)))
norm = lambda s: re.sub(r"[^\wÀ-ÿœæ]", '', s.replace('’', "'")).lower()
faits = []
def chercher(m):
    toks = [norm(t) for t in m.split() if norm(t)]
    if not toks: return None
    seq = [(v, norm(t), b) for v, t, b in index]
    for i in range(len(seq) - len(toks) + 1):
        if all(seq[i + j][0] == seq[i][0] and (seq[i + j][1] == t or (len(t) > 3 and t in seq[i + j][1]) or (len(seq[i + j][1]) > 3 and seq[i + j][1] in t))
               for j, t in enumerate(toks)):
            bs = [seq[i + j][2] for j in range(len(toks))]
            return seq[i][0], (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))
    return None
for k, m in enumerate(mots):
    hit = chercher(m)
    if not hit:
        print('introuvable :', m); continue
    v, (x0, y0, x1, y1) = hit
    if x1 - x0 > 1400: x0, x1 = x0, x0 + 1400
    out = P / f'm{k:03d}.png'
    subprocess.run(['convert', str(D / 'img' / f'n{v}.jpg'), '-crop', f'{x1 - x0 + 700}x{y1 - y0 + 110}+{max(0, x0 - 350)}+{max(0, y0 - 55)}',
                    '+repage', '-resize', '700x', '-background', 'white', '-gravity', 'north', '-splice', '0x26', '-pointsize', '18',
                    '-annotate', '+0+4', f'{k} [{v}] {m}', str(out)], check=True)
    faits.append(out)
for k in range(0, len(faits), 9):
    subprocess.run(['convert', *map(str, faits[k:k + 9]), '-append', str(P / f'planche{k // 9:02d}.png')], check=True)
print(len(faits), 'extraits')
