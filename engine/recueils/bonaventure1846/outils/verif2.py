"""verif2.py IMG PDF MD [PLANCHE_PREFIX] : compare la transcription MD (marques <<<v N>>>) aux deux lectures Tesseract
(fra : p-VVV.png.t.txt ; lat+fra : p-VVV.png.l.txt), mots ET ponctuation, remplacements, omissions et ajouts.
Signale chaque endroit où les deux lectures s'accordent contre MD. Avec PLANCHE_PREFIX, fabrique des planches
d'extraits (image 300 dpi, mot encadré d'après la couche texte du PDF) pour trancher à l'œil.
Sortie : n | vue | md | lu | contexte."""
import difflib, html, re, subprocess, sys, unicodedata
from PIL import Image, ImageDraw, ImageFont

IMG, PDF, MD = sys.argv[1], sys.argv[2], sys.argv[3]
PRE = sys.argv[4] if len(sys.argv) > 4 else None
TOK = r"[\wÀ-ÿœæŒÆ]+|[!?;:,.]"


def nfc(s):
    return unicodedata.normalize('NFC', s).replace('’', "'")


md = []  # (tok, vue)
v = None
for part in re.split(r'(<<<v \d+>>>)', nfc(open(MD).read())):
    m = re.match(r'<<<v (\d+)>>>', part)
    if m:
        v = int(m.group(1)); continue
    part = re.sub(r'[#*]', ' ', part)
    md += [(w, v) for w in re.findall(TOK, part)]
vues = sorted({x[1] for x in md if x[1]})
a, b = vues[0], vues[-1]


def lecture(ext):
    s = ''
    for k in range(a, b + 1):
        try:
            x = nfc(open(f'{IMG}/p-{k:03d}.png.{ext}').read())
        except OSError:
            x = ''
        L = x.split('\n')
        L = L[1:] if L and re.search(r'\d', L[0][:6] + L[0][-6:]) else L  # titre courant
        s += '\n'.join(L) + '\n'
    K2 = set('moi toi nous vous le la les lui leur leurs en y je tu il elle ils elles on ce même mêmes ci là t'.split())
    def j(m):
        w1, w2 = m.group(1), m.group(2)
        return w1 + ('-' if w2.lower() in K2 or w1.lower() in ('tout', 'très') or (w1[:1].isupper() and w2[:1].isupper()) else '') + w2
    s = re.sub(r"([\wÀ-ÿœæ']+)[-¬]\n\s*([\wÀ-ÿœæ']+)", j, s)
    return re.findall(TOK, s)


low = lambda z: z.lower()
M = [low(w) for w, _ in md]
lu = {}
ins = {}
for n, ext in (('T', 't.txt'), ('L', 'l.txt'), ('P', 'p4.txt')):
    ws = lecture(ext)
    W = [low(w) for w in ws]
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, M, W, autojunk=False).get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1):
                lu.setdefault(i1 + k, {})[n] = M[i1 + k]
        elif op == 'replace' and i2 - i1 == j2 - j1:
            for k in range(i2 - i1):
                lu.setdefault(i1 + k, {})[n] = W[j1 + k]
        elif op == 'delete':
            for k in range(i2 - i1):
                lu.setdefault(i1 + k, {})[n] = '∅'
        elif op == 'insert':
            ins.setdefault(i1, {})[n] = ' '.join(W[j1:j2])
        else:
            for k in range(i2 - i1):
                lu.setdefault(i1 + k, {})[n] = '?' + ' '.join(W[j1:j2])
items = []
for i in range(len(md)):
    d = lu.get(i, {})
    if len(d) >= 2 and 'T' in d and 'L' in d and d['T'] == d['L'] and d['T'] != M[i] and not d['T'].startswith('?'):
        items.append((i, md[i][0], d['T']))
    elif len(d) >= 2 and 'T' in d and 'L' in d and d['T'] == d['L'] and d['T'].startswith('?') and lu.get(i - 1, {}).get('T') != d['T']:
        j = i
        while lu.get(j + 1, {}).get('T') == d['T']:
            j += 1
        a1 = ''.join(M[i:j + 1]); b1 = d['T'][1:].replace(' ', '')
        if a1 != b1:
            items.append((i, ' '.join(x for x, _ in md[i:j + 1]), d['T'][1:]))
    g = ins.get(i, {})
    if len(re.findall(r'\w+', g.get('P', ''))) >= 2 and not (g.get('T') == g.get('L') == g.get('P')):
        items.append((i, '∅', '+' + g['P'] + ' (p4)'))
    g = {kk: vv for kk, vv in g.items() if kk != 'P'}
    voisin = lambda k: 0 <= k < len(M) and not re.match(r'\w', M[k])
    if len(g) == 2 and g['T'] == g['L']:
        if g['T'] in ('.', ':', ',', ';') and (voisin(i - 1) or voisin(i)):
            continue  # point ou deux-points en plus à côté d'une ponctuation : bruit
        if g['T'] == '.' and i < len(M) and M[i][:1].isupper() is False and md[i][0][:1].isupper():
            continue
        items.append((i, '∅', '+' + g['T']))
    elif any(re.fullmatch(r'[!?;:]', x) for x in g.values()) and not (voisin(i - 1) or voisin(i)):
        items.append((i, '∅', '+' + '/'.join(sorted(set(g.values()))) + ' (1 lecture)'))

F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
bbcache = {}


def bbox(vv):
    if vv not in bbcache:
        x = subprocess.run(['pdftotext', '-f', str(vv), '-l', str(vv), '-bbox', PDF, '-'], capture_output=True,
                           text=True).stdout
        bbcache[vv] = [(float(p), float(q), float(r), float(s), nfc(html.unescape(t))) for p, q, r, s, t in
                       re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', x)]
    return bbcache[vv]


def locate(i, insertion):
    t = i - 1 if insertion else i
    while t > 0 and not re.match(r'\w', M[t]):
        t -= 1
    # mots (hors ponctuation) autour de t, avec leur décalage en mots
    wi = [k for k in range(max(0, t - 30), min(len(M), t + 30)) if re.match(r'\w', M[k])]
    c = wi.index(t)
    ctx = [(n - c, M[wi[n]]) for n in range(max(0, c - 3), min(len(wi), c + 4))]
    best = None
    for vv in (md[t][1], (md[t][1] or 0) + 1):
        ws = bbox(vv)
        lw = []
        for k, (*_, tt) in enumerate(ws):
            for part in re.findall(r'[\wÀ-ÿœæ]+', tt.lower()) or ['']:
                lw.append((part, k))
        for j in range(len(lw)):
            sc = sum(1 for off, w in ctx if 0 <= j + off < len(lw) and lw[j + off][0] == w) + 0.5 * (lw[j][0] == M[t])
            if best is None or sc > best[0]:
                best = (sc, vv, ws[lw[j][1]])
    return best


SKIP = {('ô', x) for x in ('à', '6', 'd', '∅', 'o', 'ò', 'a', 'é')} | {('?', '')}
items = [x for x in items if (x[1], x[2]) not in SKIP and x[2] not in ('+.', '+. .', '+_', '+. . .')]
bands = []
for n, (i, w, o) in enumerate(items):
    ctx = ' '.join(x for x, _ in md[max(0, i - 6):i + 4])
    print(f'{n} | v{md[i][1]} | {w} | {o} | {ctx}')
    if PRE and (not __import__('os').environ.get('SEL') or str(n) in __import__('os').environ['SEL'].split(',')):
        sc, vv, (x0, y0, x1, y1, t) = locate(i, w == '∅')
        im = Image.open(f'{IMG}/p-{vv:03d}.png')
        k = im.width / float(re.search(r"page width=\"([\d.]+)", subprocess.run(["pdftotext", "-f", str(vv), "-l", str(vv), "-bbox", PDF, "-"], capture_output=True, text=True).stdout).group(1))
        X0, Y0, X1, Y1 = int(x0 * k), int(y0 * k), int(x1 * k), int(y1 * k)
        box = (max(0, X0 - 280), max(0, Y0 - 40), min(im.width, X1 + 280), min(im.height, Y1 + 40))
        c = im.crop(box).convert('L')
        ImageDraw.Draw(c).rectangle((X0 - box[0] - 3, Y0 - box[1] - 3, X1 - box[0] + 3, Y1 - box[1] + 3), outline=0)
        c = c.resize((c.width * 7 // 10, c.height * 7 // 10))
        lab = Image.new('L', (c.width, 22), 255)
        ImageDraw.Draw(lab).text((2, 1), f'[{n}] {w} / {o}', fill=0, font=F)
        bands += [lab, c]
if PRE and bands:
    for p in range(0, len(bands), 24):
        grp = bands[p:p + 24]
        o = Image.new('L', (max(x.width for x in grp), sum(x.height for x in grp)), 255)
        y = 0
        for x in grp:
            o.paste(x, (0, y)); y += x.height
        o.save(f'{PRE}-{p // 24}.png')
        print(f'{PRE}-{p // 24}.png', file=sys.stderr)
