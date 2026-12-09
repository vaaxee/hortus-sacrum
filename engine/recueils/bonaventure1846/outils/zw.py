"""zw.py OUT.png "vue|mot[|n][|lignes]" ... : pleine largeur de page autour du n-ième mot (couche texte), empilé."""
import html, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
PDF = '/home/user/hortus-sacrum/vendor/sources/recueils-saints/bc-bonaventure-psautier/bc-bonaventure-psautier.pdf'
IMG = '/tmp/claude-0/-home-user-hortus-sacrum/4af8c38b-9069-56c8-94f0-f69c1f837304/scratchpad/rs7/img'
import os
PDF = os.environ.get('PDF', PDF); IMG = os.environ.get('IMG', IMG)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
bands = []
for r in sys.argv[2:]:
    p = r.split('|')
    v, w = int(p[0]), p[1]
    n = int(p[2]) if len(p) > 2 else 1
    nl = float(p[3]) if len(p) > 3 else 1.5
    for v in (v, v - 1, v + 1):
        x = subprocess.run(['pdftotext', '-f', str(v), '-l', str(v), '-bbox', PDF, '-'], capture_output=True, text=True).stdout
        pw = float(re.search(r'page width="([\d.]+)', x).group(1))
        ws = [(float(a), float(b), float(c), float(d), html.unescape(t)) for a, b, c, d, t in
              re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', x)]
        hits = [q for q in ws if w in q[4]]
        if len(hits) >= n:
            break
    else:
        print('absent', r); continue
    x0, y0, x1, y1, t = hits[n - 1]
    im = Image.open(f'{IMG}/p-{v:03d}.png')
    k = im.width / pw
    h = (y1 - y0) * k
    box = (0, max(0, int(y0 * k - h * 1.4 * nl)), im.width, min(im.height, int(y1 * k + h * 1.4 * nl)))
    c = im.crop(box).convert('L')
    ImageDraw.Draw(c).rectangle((x0 * k - 3 - box[0], y0 * k - 3 - box[1], x1 * k + 3 - box[0], y1 * k + 3 - box[1]), outline=0)
    z = float(os.environ.get("Z", "0.6")); c = c.resize((int(c.width * z), int(c.height * z)))
    if os.environ.get("ETROIT"): c = c.crop((max(0, int((x0 * k - 250) * z)), 0, min(c.width, int((x1 * k + 250) * z)), c.height))
    lab = Image.new('L', (c.width, 22), 255)
    ImageDraw.Draw(lab).text((2, 1), r, fill=0, font=F)
    bands += [lab, c]
o = Image.new('L', (max(b.width for b in bands), sum(b.height for b in bands)), 255)
y = 0
for b in bands:
    o.paste(b, (0, y)); y += b.height
o.save(sys.argv[1])
