"""Somme (Lachat) : planche des lignes à trancher : pour chaque « page:ligne », la ligne sur les deux exemplaires.

Usage : python3 -I bandes.py <config.json> <dossier des pages transcrites> <sortie.jpg> <page:ligne>…
config.json : celui de comparer.py, chaque lecture « tess » portant aussi « images » (dossier des nNNN.jpg).
"""
import difflib, json, sys
from PIL import Image, ImageDraw


def main():
    cfg = json.load(open(sys.argv[1]))
    dos, dest = sys.argv[2], sys.argv[3]
    B = []
    for a in sys.argv[4:]:
        n, i = map(int, a.split(':'))
        t = open(f'{dos}/{n}.txt', encoding='utf-8').read().split('\n')[i].lstrip('¶§¤')
        for l in cfg['lectures']:
            if l['type'] != 'tess':
                continue
            m = n + l['pages']
            try:
                d = json.load(open(f"{l['chemin']}/{m}.json"))
                x = max(d['lignes'], key=lambda x: difflib.SequenceMatcher(None, t, x['t'], autojunk=False).ratio())
                im = Image.open(f"{l['images']}/n{m}.jpg").convert('L')
            except (OSError, ValueError) as e:
                print(a, l['nom'], e)
                continue
            W, H = im.size
            k = W / 1925
            c = im.crop((int(W * 0.03), int(x['y'] - 22 * k), W, int(x['y'] + 62 * k)))
            c = c.resize((1400, int(c.size[1] * 1400 / c.size[0])))
            o = Image.new('L', (1400, c.size[1] + 4), 255)
            o.paste(c, (0, 0))
            ImageDraw.Draw(o).text((2, 2), f"{a} {l['nom']}", fill=0)
            B.append(o)
    out = Image.new('L', (1400, sum(b.size[1] for b in B)), 255)
    y = 0
    for b in B:
        out.paste(b, (0, y))
        y += b.size[1]
    out.save(dest, quality=88)
    print(out.size)


if __name__ == '__main__':
    main()
