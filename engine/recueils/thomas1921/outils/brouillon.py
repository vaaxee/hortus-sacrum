"""brouillon.py : brouillons latin (vues paires, Tesseract lat) et français (vues impaires, Tesseract fra) par pièce.
Spécification : nom, vue latine de début, ligne de début, vue latine de fin, ligne de fin (exclue, None = fin de page)."""
import re, json, sys
H = '/tmp/claude-0/-home-user-hortus-sacrum/4af8c38b-9069-56c8-94f0-f69c1f837304/scratchpad/th/'
SPEC = [
    ('avant-la-communion', 52, 0, 54, None, 53, 0, 55, None),
    ('apres-la-communion', 56, 0, 58, None, 57, 0, 59, None),
    ('autre-apres-la-communion', 60, 0, 60, None, 61, 0, 61, None),
    ('remission-des-peches', 66, 0, 70, 11, 67, 0, 71, 12),
    ('obtenir-les-vertus', 70, 11, 76, None, 71, 12, 77, None),
    ('pour-les-contemplatifs', 78, 0, 82, 6, 79, 0, 83, 7),
    ('action-de-graces', 90, 0, 94, 6, 91, 0, 95, 8),
    ('a-la-sainte-vierge', 94, 6, 102, 12, 95, 8, 103, 13),
    ('avant-de-dicter-ecrire-precher', 104, 0, 106, None, 105, 0, 107, None),
]


def prendre(v1, l1, v2, l2, ext):
    out = []
    for v in range(v1, v2 + 1, 2):
        L = open(f'{H}hi/h-{v:03d}.png.{ext}.txt').read().split('\n')
        a = l1 if v == v1 else 0
        b = l2 if (v == v2 and l2 is not None) else len(L)
        L = L[a:b]
        while L and (not L[-1].strip() or re.fullmatch(r'[\s\d|.,:;\'"‘’L\[\]l]*', L[-1])):
            L.pop()
        out.append(f'@@ v{v}')
        out += L
    return out


def joindre(L):
    paras, cur = [], ''
    for l in L:
        if l.startswith('@@'):
            if cur:
                cur += ' ⟦' + l[3:] + '⟧ '
            else:
                paras.append(l)
            continue
        if not l.strip():
            if cur.strip():
                paras.append(cur.strip())
            cur = ''
            continue
        l = l.strip()
        if cur.endswith('-'):
            cur = cur[:-1] + '‐' + l
        else:
            cur = (cur + ' ' + l)
    if cur.strip():
        paras.append(cur.strip())
    return '\n\n'.join(paras)


if __name__ == '__main__':
  for nom, lv1, ll1, lv2, ll2, fv1, fl1, fv2, fl2 in SPEC:
    open(f'{H}b/{nom}.la.txt', 'w').write(joindre(prendre(lv1, ll1, lv2, ll2, 'l')) + '\n')
    open(f'{H}b/{nom}.fr.txt', 'w').write(joindre(prendre(fv1, fl1, fv2, fl2, 'f')) + '\n')
    print(nom)
