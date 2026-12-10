"""crop.py SORTIE.png v:mot[:n] ... : découpe, sur l'image 300 dpi de la vue, la ligne où la couche texte place le mot
(n-ième occurrence), avec une ligne au-dessus et au-dessous ; les découpes sont empilées dans SORTIE.png."""
import subprocess, sys, re
import xml.etree.ElementTree as ET
from PIL import Image, ImageDraw
G = '/tmp/claude-0/-home-user-hortus-sacrum/4af8c38b-9069-56c8-94f0-f69c1f837304/scratchpad/gm/'
PDF = '/home/user/hortus-sacrum/vendor/sources/recueils-saints/bc-gertrude-mechtilde/bc-gertrude-mechtilde.pdf'
NS = '{http://www.w3.org/1999/xhtml}'
morceaux = []
for arg in sys.argv[2:]:
    p = arg.split(':')
    v, mot = int(p[0]), p[1]
    n = int(p[2]) if len(p) > 2 else 1
    box = None
    for v in (v, v + 1, v + 2, v + 3):
        out = subprocess.run(['pdftotext', '-bbox-layout', '-f', str(v), '-l', str(v), PDF, '-'], capture_output=True, text=True).stdout
        root = ET.fromstring(out[out.index('<html'):])
        pg = root.find('.//' + NS + 'page')
        W, H = float(pg.get('width')), float(pg.get('height'))
        k = 0
        for w in root.iter(NS + 'word'):
            if mot in (w.text or ''):
                k += 1
                if k == n:
                    box = [float(w.get(a)) for a in ('xMin', 'yMin', 'xMax', 'yMax')]
                    break
        if box:
            break
    arg = f'v{v}:{mot}'
    if box is None:
        print('introuvable', arg)
        continue
    import os
    im = Image.open(f'{G}hi/h-{v:03d}.png') if os.path.exists(f'{G}hi/h-{v:03d}.png') else Image.open(f'{G}img/p-{v:03d}.png')
    sx, sy = im.width / W, im.height / H
    y0, y1 = max(0, int((box[1] - 11) * sy)), min(im.height, int((box[3] + 11) * sy))
    c = im.crop((0, y0, im.width, y1)).convert('RGB')
    d = ImageDraw.Draw(c)
    d.rectangle([box[0] * sx - 3, (box[1]) * sy - y0 - 3, box[2] * sx + 3, box[3] * sy - y0 + 3], outline=(255, 0, 0))
    d.text((5, 2), arg, fill=(0, 0, 255))
    morceaux.append(c)
if morceaux:
    Wm = max(m.width for m in morceaux)
    out = Image.new('RGB', (Wm, sum(m.height + 6 for m in morceaux)), 'white')
    y = 0
    for m in morceaux:
        out.paste(m, (0, y)); y += m.height + 6
    if out.width > 1100:
        out = out.resize((1100, int(out.height * 1100 / out.width)))
    out.save(sys.argv[1])
