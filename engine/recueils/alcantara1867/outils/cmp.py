"""cmp.py MD VUES... : seconde lecture. Compare le texte provisoire (couche Google) à la lecture Tesseract des vues
(hi/h-NNN.png.t.txt), mot à mot ; affiche les écarts (vue estimée, contexte). Les écarts de ponctuation seule sont omis."""
import re, sys, difflib, unicodedata
G = '/tmp/claude-0/-home-user-hortus-sacrum/4af8c38b-9069-56c8-94f0-f69c1f837304/scratchpad/gm/'


def vues(args):
    for a in args:
        if '-' in a:
            x, y = map(int, a.split('-'))
            yield from range(x, y + 1)
        else:
            yield int(a)


def toks(t):
    t = t.replace('’', "'").replace('œ', 'oe').replace('Œ', 'Oe')
    return re.findall(r"[\wÀ-ÿ]+", t)


md = open(sys.argv[1]).read()
A, Av = [], []
v = 0
for l in md.split('\n'):
    m = re.match(r'@@ v(\d+)', l)
    if m:
        v = int(m.group(1)); continue
    l = re.sub(r'^[HRTC]+ ', '', l)
    for w in toks(l):
        A.append(w); Av.append(v)
B, Bv = [], []
for v in vues(sys.argv[2:]):
    t = open(f'{G}hi/h-{v:03d}.png.t.txt').read()
    lines = t.split('\n')
    t = '\n'.join(lines[1:])  # en-tête courant
    t = re.sub(r'-\s*\n\s*', '', t)
    for w in toks(t):
        B.append(w); Bv.append(v)
low = lambda L: [w.lower() for w in L]
sm = difflib.SequenceMatcher(None, low(A), low(B), autojunk=False)
n = 0
for op, a1, a2, b1, b2 in sm.get_opcodes():
    if op == 'equal':
        continue
    a = ' '.join(A[a1:a2]); b = ' '.join(B[b1:b2])
    if a.replace(' ', '') == b.replace(' ', ''):
        continue  # simple différence de coupure
    ctx = ' '.join(A[max(0, a1 - 4):a1]) + ' [' + a + '] ' + ' '.join(A[a2:a2 + 4])
    vv = Av[a1] if a1 < len(Av) else Av[-1]
    print(f'v{vv} {op:7} {ctx}   || tess: {b}')
    n += 1
print('écarts', n, file=sys.stderr)
