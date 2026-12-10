"""bt.py VUES... : extrait la couche texte (pdftotext -bbox-layout) des vues données, en paragraphes.
Sortie : lignes « @@ vN » (début de vue), puis paragraphes séparés par une ligne vide, préfixés
'H ' (titre en capitales centré), 'R ' (rubrique, petit corps), 'T ' (texte).
Les vues s'écrivent a-b ou n, séparées par des espaces."""
import re, subprocess, sys, html
import xml.etree.ElementTree as ET

PDF = '/home/user/hortus-sacrum/vendor/sources/recueils-saints/bc-gertrude-mechtilde/bc-gertrude-mechtilde.pdf'
NS = '{http://www.w3.org/1999/xhtml}'

def vues(args):
    for a in args:
        if '-' in a:
            x, y = map(int, a.split('-'))
            yield from range(x, y + 1)
        else:
            yield int(a)

def lignes(v):
    out = subprocess.run(['pdftotext', '-bbox-layout', '-f', str(v), '-l', str(v), PDF, '-'],
                         capture_output=True, text=True).stdout
    out = out.replace('&nbsp;', ' ')
    root = ET.fromstring(out[out.index('<html'):])
    L = []
    for ln in root.iter(NS + 'line'):
        ws = [w.text or '' for w in ln.iter(NS + 'word')]
        x0, x1 = float(ln.get('xMin')), float(ln.get('xMax'))
        y0 = float(ln.get('yMin'))
        L.append((y0, x0, x1, ' '.join(ws)))
    L.sort()
    return L

def classe(txt, x0, x1):
    return len(txt) / max(x1 - x0, 1)

res = []
for v in vues(sys.argv[1:]):
    L = lignes(v)
    if not L:
        continue
    # en-tête courant : première ligne si y < 40
    y_tete = L[0][0]
    if y_tete < 40:
        while L and L[0][0] < y_tete + 3:
            L.pop(0)
    # signature de cahier / bas de page
    while L and L[-1][0] > 300 and re.fullmatch(r'[\d\s.,*\-‐ijlI]{0,6}', L[-1][3]):
        L.pop()
    res.append(f'@@ v{v}')
    xs = sorted(l[1] for l in L); gauche = xs[len(xs)//4] if xs else 40
    droite = max(l[2] for l in L) if L else 200
    gaps = sorted(b[0] - a[0] for a, b in zip(L, L[1:]) if b[0] - a[0] > 2); ecart = gaps[len(gaps)//2] if gaps else 8
    para = []
    premier = [True]
    def fin():
        if para:
            txt = ''
            for t in para:
                t = t[3]
                if txt.endswith('-'):
                    txt = txt + '‐' + t  # trait de coupure à trancher
                else:
                    txt = (txt + ' ' + t).strip()
            dens = sum(len(p[3]) for p in para) / max(sum(p[2] - p[1] for p in para), 1)
            caps = re.sub(r'[^A-Za-zÀ-ÿ]', '', txt)
            if caps and caps.upper() == caps and len(para) <= 3:
                k = 'H'
            elif dens > 0.31:
                k = 'R'
            else:
                k = 'T'
            if premier[0] and para[0][1] <= gauche + 4 and k != 'H':
                k = 'C' + k
            premier[0] = False
            res.append(f'{k} {txt}  [{dens:.3f}]')
            para.clear()
    prev = None
    for l in L:
        y0, x0, x1, t = l
        caps = re.sub(r'[^A-Za-zÀ-ÿ]', '', t)
        tete = caps and caps.upper() == caps and len(caps) > 2
        nouveau = False
        if prev is None:
            nouveau = False
        elif x0 > gauche + 4:
            nouveau = True  # alinéa ou titre centré
        elif (classe(t, x0, x1) > 0.31) != (classe(prev[3], prev[1], prev[2]) > 0.31) and len(t) > 30 and len(prev[3]) > 30:
            nouveau = True  # changement de corps
        elif y0 - prev[0] > ecart * 1.45:
            nouveau = True
        if tete and prev is not None and not (re.sub(r'[^A-Za-zÀ-ÿ]', '', prev[3]).upper() == re.sub(r'[^A-Za-zÀ-ÿ]', '', prev[3]) and re.sub(r'[^A-Za-zÀ-ÿ]', '', prev[3])):
            nouveau = True
        if nouveau:
            fin()
        para.append(l)
        prev = l
    fin()
print('\n\n'.join(res))
