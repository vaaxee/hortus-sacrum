"""zc.py MD OUT.png "phrase" ... : pour chaque phrase (sous-chaîne exacte de MD), retrouve sur la couche texte de la vue
(d'après la marque <<<v N>>> qui précède, ±1) la suite de mots, et découpe l'image 300 dpi autour (lignes entières).
Variables : Z (échelle, 0.7), PDF, IMG."""
import html, os, re, subprocess, sys, unicodedata
from PIL import Image, ImageDraw, ImageFont
PDF = os.environ.get('PDF', '/home/user/hortus-sacrum/vendor/sources/recueils-saints/bc-bonaventure-psautier/bc-bonaventure-psautier.pdf')
IMG = os.environ.get('IMG', '/tmp/claude-0/-home-user-hortus-sacrum/4af8c38b-9069-56c8-94f0-f69c1f837304/scratchpad/rs7/img')
Z = float(os.environ.get('Z', '0.7'))
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
t = unicodedata.normalize('NFC', open(sys.argv[1]).read())
W = lambda s: [w for w in re.findall(r'[\wÀ-ÿœæ]+', s.lower())]
cache = {}


def words(v):
    if v not in cache:
        x = subprocess.run(['pdftotext', '-f', str(v), '-l', str(v), '-bbox', PDF, '-'], capture_output=True, text=True).stdout
        m = re.search(r'page width="([\d.]+)', x)
        L = []
        for a, b, c, d, w in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', x):
            for part in W(unicodedata.normalize('NFC', html.unescape(w))) or ['']:
                L.append((part, float(a), float(b), float(c), float(d)))
        cache[v] = (float(m.group(1)) if m else 1, L)
    return cache[v]


bands = []
for n, ph in enumerate(sys.argv[3:]):
    k = t.find(ph)
    if k < 0:
        print('absent du MD :', ph); continue
    mk = re.findall(r'<<<v (\d+)>>>', t[:k])
    v0 = int(mk[-1]) if mk else int(os.environ.get('V', '0'))
    q = W(ph)
    best = None
    for v in (v0, v0 + 1, v0 - 1, v0 + 2):
        pw, L = words(v)
        for j in range(len(L)):
            sc = sum(1 for i, w in enumerate(q) if j + i < len(L) and (L[j + i][0] == w or (len(w) > 3 and w[:4] == L[j + i][0][:4])))
            if best is None or sc > best[0]:
                best = (sc, v, j, pw, L)
    sc, v, j, pw, L = best
    sel = L[j:j + len(q)]
    im = Image.open(f'{IMG}/p-{v:03d}.png'); kk = im.width / pw
    y0 = min(s[2] for s in sel) * kk; y1 = max(s[4] for s in sel) * kk; h = 0.9 * (L[j][4] - L[j][2]) * kk
    box = (0, max(0, int(y0 - h)), im.width, min(im.height, int(y1 + h)))
    c = im.crop(box).convert('L')
    c = c.resize((int(c.width * Z), int(c.height * Z)))
    lab = Image.new('L', (c.width, 20), 255)
    ImageDraw.Draw(lab).text((2, 1), f'[{n}] v{v} {ph[:70]}' + ('' if sc >= len(q) * 0.6 else '  (?)'), fill=0, font=F)
    bands += [lab, c]
for p in range(0, len(bands), 30):
    grp = bands[p:p + 30]
    o = Image.new('L', (max(b.width for b in grp), sum(b.height for b in grp)), 255)
    y = 0
    for b in grp:
        o.paste(b, (0, y)); y += b.height
    out = sys.argv[2].replace('.png', f'-{p // 30}.png')
    o.save(out); print(out)
