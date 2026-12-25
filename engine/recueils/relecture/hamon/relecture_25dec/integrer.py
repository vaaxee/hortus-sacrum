"""Intègre la relecture du 25 décembre dans data/recueils/hamon.json (une seule fois).

Usage : integrer.py <dossier de travail> ; lit h0.json (recueil de départ, dans l'ordre du livre) et tout8.json
(sommaires et corps relus), écrit data/recueils/hamon.json et decisions_25dec.tsv.
Les rangs des 437 entrées existantes ne bougent pas : les corrections de l'utilisateur y sont attachées
(app/src/lib/recueils-perso.ts, avecSurcharges). Les six méditations retrouvées vont à la fin."""
import glob, json, os, re, sys
W = sys.argv[1]
REC = 'data/recueils/hamon.json'
ICI = os.path.dirname(os.path.abspath(__file__))
h = json.load(open(f'{W}/h0.json'))['entrees']
t = json.load(open(f'{W}/tout8.json'))
r = json.load(open(REC))
assert len(r['entrees']) == 437, 'déjà intégré'
lit = lambda f: [l.rstrip('\n').split('\t') for l in open(f'{ICI}/{f}') if l.strip() and l[0] != '#']
titres = {int(a): b for a, b in lit('titres.tsv')}
CLES = {154: None, 362: 'T:Pent18-0'}
notes = {}
for cle, avant, apres in lit('notes.tsv'):
    notes.setdefault(cle, []).append((avant.replace('\\n', '\n'), apres.replace('\\n', '\n')))
evang = {c: v.replace('\\n', '\n') for c, v in lit('evangiles.tsv')}
rang = {(x['cle'], x['page_pdf']): i for i, x in enumerate(r['entrees'])}
tn, fin = [], []
for i, x in enumerate(h):
    y = dict(x)
    y['titre'] = titres.get(i, re.sub(r' +,', ',', x['titre']))
    y['sommaire'] = t[f'{i}|sommaire']
    corps = t[f'{i}|corps' if i != 154 else '153|corps'].rstrip()
    if x['cle'] in evang:
        ev = evang.pop(x['cle'])
        corps += '\n\n' + ev
        tn.append((x['cle'], 'corps', x['tome'], x['page_pdf'], '', ev, 'image'))
    n = x['corps'][x['corps'].find('### Notes'):].rstrip() if '### Notes' in x['corps'] else ''
    for avant, apres in notes.pop(x['cle'], []) + notes.pop(f"{x['cle']}@{x['page_pdf']}", []):
        if avant:
            assert n.count(avant) == 1, (x['cle'], avant)
            n = n.replace(avant, apres)
        else:
            k = len(re.findall(r'(?m)^\d+\. ', n)) + 1
            n = (n or '### Notes') + f'\n\n{k}. {apres}'
        tn.append((x['cle'], 'notes', x['tome'], x['page_pdf'], avant, apres, 'image'))
    y['corps'] = corps + ('\n\n' + n if n else '')
    if i == 154:
        y['sommaire'] = t['153|sommaire']
    if y['titre'] != x['titre']:
        tn.append((x['cle'], 'titre', x['tome'], x['page_pdf'], x['titre'], y['titre'], 'image (table des matières)' if i in titres else 'espace'))
    if i in CLES:
        tn.append((x['cle'], 'cle', x['tome'], x['page_pdf'], x['cle'], str(CLES[i]), 'table des matières'))
        y['cle'] = CLES[i]
    j = rang.get((x['cle'], x['page_pdf']))
    if j is None:
        fin.append(y)
    else:
        r['entrees'][j] = y
assert not notes and not evang, (notes, evang)
assert len(fin) == 6, len(fin)
r['entrees'] += fin
r['provenance'] = ('Google Livres (PDF fournis par l’utilisateur) ; titres, sommaires et corps comparés aux images du '
                   'livre (25 décembre 2026) ; notes latines reconnues par OCR, coquilles possibles')
json.dump(r, open(REC, 'w'), ensure_ascii=False, indent=1)
net = lambda s: str(s).replace('\n', '¶').replace('\t', ' ')
with open(f'{ICI}/decisions_25dec.tsv', 'w') as f:
    f.write('cle\tchamp\ttome\tpage_pdf\tcontexte\tavant\tapres\tpreuve\tpasse\n')
    for g in sorted(glob.glob(f'{W}/trace*.json')):
        for l in json.load(open(g)):
            l = l[1:] if isinstance(l[0], int) else l
            if len(l) == 7: l = l[:4] + [''] + l[4:]
            f.write('\t'.join(net(v) for v in l) + '\t' + os.path.basename(g)[5:-5].strip('-') + '\n')
    for c, ch, to, p, a, b, pr in tn:
        f.write('\t'.join(net(v) for v in (c, ch, to, p, '', a, b, pr, 'integrer')) + '\n')
