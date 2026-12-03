"""Reconstruit le texte des « Exercices pour le mois des morts » (Palatin, 1877) à partir de l'alignement
(travail/pages.json, travail/cas.json), des décisions prises sur l'image (decisions.tsv : vue, lecture A, texte retenu)
et des pages recopiées à la main (over/<vue>.txt) ; jette les titres courants et folios, recolle les mots coupés en fin
de ligne, et découpe par jour. Écrit travail/jours.json : [{rang, titre, corps}].

Usage : python3 -I assembler.py <dossier cihm_04756> <vue début> <vue fin>"""
import json, pathlib, re, sys

ICI = pathlib.Path(__file__).resolve().parent
D = pathlib.Path(sys.argv[1]); W = D / 'travail'; V0, V1 = int(sys.argv[2]), int(sys.argv[3])
pages = json.load(open(W / 'pages.json')); cas = {c['n']: c for c in json.load(open(W / 'cas.json'))}
dec = {}
for l in open(ICI / 'decisions.tsv', encoding='utf-8'):
    if l.strip() and not l.startswith('#'):
        v, a, t = l.rstrip('\n').split('\t')
        dec[(int(v), a)] = t

ORD = ['PREMIER', 'DEUXIÈME', 'TROISIÈME', 'QUATRIÈME', 'CINQUIÈME', 'SIXIÈME', 'SEPTIÈME', 'HUITIÈME', 'NEUVIÈME', 'DIXIÈME',
       'ONZIÈME', 'DOUZIÈME', 'TREIZIÈME', 'QUATORZIÈME', 'QUINZIÈME', 'SEIZIÈME', 'DIX-SEPTIÈME', 'DIX-HUITIÈME',
       'DIX-NEUVIÈME', 'VINGTIÈME', 'VINGT-UNIÈME', 'VINGT-DEUXIÈME', 'VINGT-TROISIÈME', 'VINGT-QUATRIÈME',
       'VINGT-CINQUIÈME', 'VINGT-SIXIÈME', 'VINGT-SEPTIÈME', 'VINGT-HUITIÈME', 'VINGT-NEUVIÈME', 'TRENTIÈME']
TETE = re.compile(r'^\W*(\d+|[IO]\d+|\w{1,4})?[\s\W]*(MOIS DES MORTS|[A-ZÉÈ-]+ JOUR)\s*([\dIO]+|[A-Z]{1,4}|\W)?\s*\W*$')
SECTIONS = {'Considérations.': 'Considérations', 'Pratique.': 'Pratique', 'Prière.': 'Prière', 'Exemple.': 'Exemple',
            'Résolution.': 'Résolution'}

def resolu(m):
    c = cas[int(m.group(1))]
    k = (c['vue'], c['a'])
    if k in dec: return dec[k]
    return c['auto'] if c['auto'] else c['a']

alineas = []  # [texte, debut]
for v in range(V0, V1 + 1):
    o = ICI / 'over' / f'{v}.txt'
    if o.exists():
        ps = [p.replace('\n', ' ') for p in o.read_text(encoding='utf-8').strip().split('\n\n')]
        for k, p in enumerate(ps):
            alineas.append([p, k > 0 or not alineas or not alineas[-1][0].endswith('-'), v])
        continue
    for k, (l, deb) in enumerate(pages[str(v)]):
        t = re.sub(r'⟦(\d+)⟧', resolu, l).strip()
        t = re.sub(r'^[|{}\[\]!]\s*', '', t).strip()
        t = re.sub(r'\s*[|{}]$', '', t).strip()
        if k < 2 and TETE.match(t) and not re.fullmatch(r'[A-ZÉÈ-]+ JOUR\.', t): continue
        if not t or not re.search(r'\w', t): continue
        if re.fullmatch(r'[\W\d_]+', t): continue
        alineas.append([t, deb, v])

# lignes → alinéas. Mot coupé en fin de ligne : on le ressoude s'il forme un mot connu ; sinon, si les deux morceaux
# sont des mots connus (« peut-être », « Jésus-Christ »), on garde le trait d'union.
from spellchecker import SpellChecker
SP = SpellChecker(language='fr')
def connu(w):
    w = w.lower().replace('œ', 'oe').replace('æ', 'ae').strip(".,;:!?»«()\"'’“”")
    return not w or w in SP or w.replace('oe', 'œ') in SP
def recoller(prev, t):
    m = re.search(r"([\wÀ-ÿœæ’']*)-$", prev); n = re.match(r"([\wÀ-ÿœæ]*)", t)
    a = m.group(1).split("'")[-1].split('’')[-1]; b = n.group(1)
    if a and b and not connu(a + b) and connu(a) and connu(b) and (b[:1].isupper() or connu(a + '-' + b) or len(a) > 2):
        return prev + t
    return prev[:-1] + t
paras = []
vues = []
for t, deb, v in alineas:
    if re.fullmatch(r'[IV]+\.', t) or re.fullmatch(r'[A-ZÉÈ-]+( JOUR\.?)?', t):
        deb = True
    if t in ('JOUR.', 'JOUR') and paras and (paras[-1] in ORD or paras[-1] == 'VING-UNIÈME'):
        paras[-1] += ' JOUR'; continue
    if not deb and t[:1] in '“«' and paras:  # guillemets répétés en tête de ligne dans une citation
        t = t[1:].lstrip()
    coupe = paras and re.search(r'[\wÀ-ÿœæ]-$', paras[-1])
    if paras and (not deb or (coupe and t[:1].islower())):
        paras[-1] = recoller(paras[-1], t) if coupe else paras[-1] + ' ' + t
    elif paras and paras[-1] and paras[-1][-1] not in '.!?:»)"”' and t[:1].islower():
        paras[-1] = paras[-1] + ' ' + t
    else:
        paras.append(t); vues.append(v)
paras = [re.sub(r'‘“|“‘', '“', x) for x in paras]

jours, cur = [], None
for p, vue in zip(paras, vues):
    m = re.fullmatch(r'([A-ZÉÈ-]+) JOUR\.?', p.strip())
    if m and m.group(1) == 'VING-UNIÈME': m = re.fullmatch(r'(VINGT-UNIÈME) JOUR', 'VINGT-UNIÈME JOUR')
    if m and m.group(1) in ORD:
        if cur and cur['rang'] == ORD.index(m.group(1)) + 1 and not cur['corps'] and cur['sujet'] is None:
            continue
        cur = {'rang': ORD.index(m.group(1)) + 1, 'titre': m.group(1).capitalize() + ' jour', 'corps': [], 'sujet': None, 'vue': vue}
        jours.append(cur); continue
    if cur is None: continue
    if cur['sujet'] is None and p not in SECTIONS:
        if p.endswith(' Considérations.'):
            cur['sujet'] = p[:-len(' Considérations.')]; cur['corps'].append('### Considérations'); continue
        p = re.sub(r'\s+(IT|If)\.$', ' II.', p)
        m2 = re.fullmatch(r'(.*?)\s+([IV]+\.)', p)
        cur['sujet'] = m2.group(1) if m2 else p
        if m2: cur['corps'].append('#### ' + m2.group(2))
        continue
    if p in SECTIONS:
        cur['corps'].append('### ' + SECTIONS[p]); continue
    m3 = re.match(r'(Considérations|Pratique|Prière|Exemple|Résolution)\.\s+(.+)', p)
    if m3:
        cur['corps'] += ['### ' + m3.group(1), m3.group(2)]; continue
    if re.fullmatch(r'(If|IT)\.', p): p = 'II.'
    if re.fullmatch(r'[IV]+\.', p):
        cur['corps'].append('#### ' + p); continue
    cur['corps'].append(p)
# corrections vérifiées sur l'image (corrections.tsv : fautif<TAB>corrigé ; occurrence unique, ou partout avec « * »)
corr = [l.rstrip('\n').split('\t') for l in open(ICI / 'corrections.tsv', encoding='utf-8') if l.strip() and not l.startswith('#')] \
    if (ICI / 'corrections.tsv').exists() else []
for j in jours:
    j['corps'] = '\n\n'.join(j['corps'])
for f, c, *tous in corr:
    f, c = f.replace('\\n', '\n'), c.replace('\\n', '\n')
    n = sum((j['corps'] + '\n' + (j['sujet'] or '')).count(f) for j in jours)
    if n == 0 or (n > 1 and not tous):
        print('correction ignorée :', f, n); continue
    for j in jours:
        j['corps'] = j['corps'].replace(f, c); j['sujet'] = (j['sujet'] or '').replace(f, c)
out = [{'rang': j['rang'], 'titre': j['titre'], 'sujet': j['sujet'], 'vue': j['vue'], 'corps': j['corps']} for j in jours]
json.dump(out, open(W / 'jours.json', 'w'), ensure_ascii=False, indent=1)
for j in out: print(j['rang'], j['titre'], '|', j['sujet'], len(j['corps']))
