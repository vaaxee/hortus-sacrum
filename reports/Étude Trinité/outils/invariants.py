#!/usr/bin/env python3
"""Vérifie qu'une réécriture stylistique n'a rien perdu de l'appareil savant.
  invariants.py AVANT.md APRES.md
Compare : blocs de citation (lignes '>'), citations « … » de 4 mots et plus, définitions de notes
(texte intégral), appels de notes, renvois T-, §, DS/DB/Denz., lieux de la Somme, termes de verdict,
mentions « application de l'étude », balises SCHEMA, blocs BIBLIO, titres."""
import re, sys, collections
def load(p): return open(p, encoding='utf-8').read()
def body_notes(t):
    notes = {m.group(1): m.group(2).strip() for m in re.finditer(r'^\[\^([^\]]+)\]:\s*(.*)$', t, re.M)}
    return notes
def extract(t):
    d = {}
    d['blocs >'] = collections.Counter(l.strip() for l in t.splitlines() if l.startswith('>'))
    d['citations «»'] = collections.Counter(q.strip() for q in re.findall(r'«\s*([^«»]{20,}?)\s*»', t))
    d['notes définies'] = collections.Counter(f'{k}: {v}' for k, v in body_notes(t).items())
    d['appels de notes'] = collections.Counter(re.findall(r'\[\^[^\]]+\](?!:)', t))
    d['T-refs'] = collections.Counter(re.findall(r'T-\d+\.[A-Z]?\d+', t))
    d['§'] = collections.Counter(re.findall(r'§§?\s?\d+(?:\.\d+)*', t))
    d['DS/DB'] = collections.Counter(re.findall(r'\b(?:DS|DB|Denz\.)\s?\d+(?:[-–]\d+)?', t))
    d['Somme'] = collections.Counter(re.findall(r'\b(?:I|II|III|I-II|II-II|Ia|IIa|IIIa)\s?,?\s?q\.\s?\d+(?:\s?,?\s?a\.\s?\d+)?', t))
    d['verdicts'] = collections.Counter(re.findall(r'\*(résout au sens probable|résout|contourne|déplace|difficulté résiduelle)\*', t))
    d["application de l'étude"] = collections.Counter(re.findall(r"application de l.étude", t))
    d['SCHEMA'] = collections.Counter(re.findall(r'\[\[SCHEMA:[^\]]+\]\]', t))
    d['titres'] = collections.Counter(l.strip() for l in t.splitlines() if l.startswith('#'))
    m = re.search(r'<!-- BIBLIO.*?-->', t, re.S)
    d['BIBLIO'] = collections.Counter([m.group(0)] if m else [])
    return d
import difflib
def insertions_seules(old, new):
    ow, nw = old.split(), new.split()
    sm = difflib.SequenceMatcher(None, ow, nw, autojunk=False)
    return all(op in ('equal', 'insert') for op, *_ in sm.get_opcodes())
A_TXT, B_TXT = load(sys.argv[1]), load(sys.argv[2])
a, b = extract(A_TXT), extract(B_TXT)
# une note dont l'ancien texte se retrouve entier dans le nouveau (ajout d'une traduction) est conservée
na, nb = body_notes(A_TXT), body_notes(B_TXT)
for k in na:
    if k in nb and na[k] != nb[k] and insertions_seules(na[k], nb[k]):
        a['notes définies'][f'{k}: {na[k]}'] -= 1; b['notes définies'][f'{k}: {nb[k]}'] -= 1
        print(f'  note {k} : ajout seulement (accepté)')
a['notes définies'] += collections.Counter(); b['notes définies'] += collections.Counter()
ok = True
for k in a:
    lost = a[k] - b[k]; added = b[k] - a[k]
    if lost or (added and k not in ('citations «»', 'blocs >')):
        ok = False
        print(f'== {k}')
        for x in lost: print('  PERDU   :', x[:160])
        for x in added: print('  AJOUTÉ  :', x[:160])
print('OK : appareil intact' if ok else 'ÉCARTS ci-dessus')
sys.exit(0 if ok else 1)
