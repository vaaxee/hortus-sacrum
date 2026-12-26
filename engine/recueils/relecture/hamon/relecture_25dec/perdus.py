"""Segments de l'ancien recueil dont presque aucun triplet de mots ne subsiste dans le nouveau.
Usage : perdus.py <ancien.json> <nouveau.json> <sortie.json> [mots minimum]"""
import json, re, sys, unicodedata
A, B = (json.load(open(f))['entrees'] for f in sys.argv[1:3])
MIN = int(sys.argv[4]) if len(sys.argv) > 4 else 14
def mots(s):
    s = unicodedata.normalize('NFD', s.replace('œ', 'oe').replace('æ', 'ae'))
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    return [(m.group(), m.start()) for m in re.finditer(r'[a-z]+', s)]
def txt(x): return x['sommaire'] + '\n\n@@\n\n' + x['corps']
tri = set()
for x in B:
    w = [m[0] for m in mots(txt(x))]; tri |= set(zip(w, w[1:], w[2:]))
S = []
for i, x in enumerate(A):
    s = txt(x); W = list(re.finditer(r'[^\W\d_]+', s)); w = [mots(m.group())[0][0] if mots(m.group()) else '' for m in W]
    ok = [tuple(w[j:j+3]) in tri for j in range(len(w) - 2)] + [True, True]
    j = 0
    while j < len(w):
        if ok[j]: j += 1; continue
        f = j; der = j
        while f < len(w) and f - der < 5:      # tolère de petits îlots communs
            if not ok[f]: der = f
            f += 1
        n = der - j + 1
        if n >= MIN and sum(ok[j:der+1]) <= .25 * n:
            S.append(dict(rang=i, cle=x['cle'], tome=x['tome'], page_pdf=x['page_pdf'], n=n, avant=s[max(0, W[j].start()-50):W[j].start()], seg=s[W[j].start():W[min(der+2, len(W)-1)].end()+25]))
        j = der + 1
json.dump(S, open(sys.argv[3], 'w'), ensure_ascii=False, indent=1)
print(len(S))
