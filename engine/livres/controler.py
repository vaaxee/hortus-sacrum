#!/usr/bin/env python3
"""Contrôle mot à mot d'un texte relu (engine/livres/<id>/texte.txt) contre plusieurs lectures automatiques des scans.

    python3 -I engine/livres/controler.py <id> lecture1.txt lecture2.txt [second_exemplaire.txt …] [--de 20] [--a 485]

Chaque lecture est un fichier texte, une page par saut de page (\\f) ; un autre exemplaire peut être décalé de quelques pages : la page
qui ressemble le plus est prise. Un écart sort quand deux lectures au moins s'accordent contre le texte relu. Le script propose, il ne
corrige rien : chaque écart se tranche sur l'image, et les corrections se notent dans decisions.txt.
"""
import argparse
import difflib
import re
from pathlib import Path

MOTS = re.compile(r"\w+(?:['-]+\w+)*'?|[;:!?.,]")


def mots(t: str) -> list[str]:
    t = re.sub(r'(\w)-\s+(\w)', r'\1\2', t.replace('’', "'"))
    return [m.replace('-', '') for m in MOTS.findall(re.sub(r'[|«»*]', ' ', t))]


def pages(f: Path) -> dict[int, str]:
    r: dict[int, str] = {}
    n = 0
    for l in f.read_text('utf-8').split('\n'):
        if m := re.match(r'@ (\d+) p\.', l):
            n = int(m[1])
            r[n] = ''
        elif not l.startswith(('#', '— ')):
            r[n] = r.get(n, '') + l.removeprefix('>> ').removeprefix('=') + '\n'
    return r


def longs(t: str) -> set[str]:
    return set(re.findall(r'\w{5,}', t.lower()))


def ecarts(texte: str, lectures: list[str]):
    a = mots(texte)
    vus: list[dict] = []
    for l in lectures:
        b, d = mots(l), {}
        for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
            if op == 'replace' and i2 - i1 == j2 - j1:
                d.update({(i1 + k, 0): b[j1 + k] for k in range(i2 - i1)})
            elif op == 'replace':
                d[(i1, 0)] = ' '.join(b[j1:j2])
            elif op == 'insert':
                d[(i1, 1)] = ' '.join(b[j1:j2])
            elif op == 'delete':
                d.update({(k, 0): '∅' for k in range(i1, i2)})
        vus.append(d)
    for k in sorted(set().union(*vus)):
        v = [d[k] for d in vus if k in d]
        for x in {x for x in v if v.count(x) > 1}:
            n, ajout = k
            yield ' '.join(a[max(0, n - 4) : n]), '+' if ajout else a[n], x, ' '.join(a[n + 1 - ajout : n + 5])


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('id')
    p.add_argument('lectures', nargs='+', type=Path)
    p.add_argument('--de', type=int, default=0)
    p.add_argument('--a', type=int, default=10**6)
    o = p.parse_args()
    lus = [f.read_text('utf-8').split('\f') for f in o.lectures]
    cles = [[longs(x) for x in l] for l in lus]
    for n, t in pages(Path(__file__).parent / o.id / 'texte.txt').items():
        if not o.de <= n <= o.a or not t.strip():
            continue
        s = longs(t)
        proches = [l[max(range(max(0, n - 20), min(len(l), n + 20)), key=lambda j, c=c: len(s & c[j]))] for l, c in zip(lus, cles)]
        for avant, lu, autre, apres in ecarts(t, proches):
            print(f'{n} | {avant} | [{lu} → {autre}] | {apres}')
