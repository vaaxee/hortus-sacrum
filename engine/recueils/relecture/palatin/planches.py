"""Planches des cas à trancher : pour chaque cas de cas.json non résolu par le dictionnaire, la ligne du scan autour du
mot, avec le numéro et les deux lectures. Usage : python3 -I planches.py <dossier cihm_04756> [tous | n1,n2,…]"""
import json, pathlib, subprocess, sys
D = pathlib.Path(sys.argv[1]); W = D / 'travail'; P = W / 'planches'; P.mkdir(exist_ok=True)
arg = sys.argv[2] if len(sys.argv) > 2 else ''
choisis = {int(x) for x in arg.split(',')} if arg and arg != 'tous' else None
cas = [c for c in json.load(open(W / 'cas.json')) if c['boite'] and (choisis is None or c['n'] in choisis) and (arg or not c['auto'])]
for f in P.glob('*.png'): f.unlink()
morceaux = []
for c in cas:
    x0, y0, x1, y1 = c['boite']
    X0, Y0 = max(0, x0 - 450), max(0, y0 - 60)
    w, h = (x1 - x0) + 900, (y1 - y0) + 120
    out = P / f"c{c['n']:04d}.png"
    lab = f"{c['n']}  A: {c['a'][:40]}  |  B: {c['b'][:40]}"
    subprocess.run(['convert', str(D / 'img' / f"n{c['vue']}.jpg"), '-crop', f'{w}x{h}+{X0}+{Y0}', '+repage', '-resize', '700x',
                    '-background', 'white', '-gravity', 'north', '-splice', '0x28', '-pointsize', '18', '-annotate', '+0+4', lab, str(out)], check=True)
    morceaux.append(out)
for k in range(0, len(morceaux), 8):
    subprocess.run(['convert', *map(str, morceaux[k:k + 8]), '-append', str(P / f'planche{k // 8:02d}.png')], check=True)
print(len(morceaux), 'cas en', (len(morceaux) + 7) // 8, 'planches')
