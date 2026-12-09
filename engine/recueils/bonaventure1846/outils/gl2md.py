"""gl2md.py PDF v1 v2 [DEB] : brouillon Markdown d'après la couche texte (-layout) des vues v1..v2 (Psautier, Gallifet 1846).
Titre courant ôté, titres centrés en capitales -> ###/####, titre des psaumes en italique, paragraphes recollés,
coupures de mots recollées, espaces avant , et . ôtés. Marques <<<v N>>> en commentaire pour la vérification.
Le brouillon n'est qu'un brouillon : chaque écart avec Tesseract est tranché sur l'image (verif2.py)."""
import re, subprocess, sys, unicodedata

PDF, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
DEB = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4] != '-' else None

HEURES = {'MATINES': 'A Matines', 'LAUDES': 'A Laudes', 'PRIME': 'A Prime', 'TIERCE': 'A Tierce', 'SEXTE': 'A Sexte',
          'NONE': 'A None', 'VÊPRES': 'A Vêpres', 'VEPRES': 'A Vêpres', 'VÉPRES': 'A Vêpres', 'COMPLIES': 'A Complies'}


def nfc(s):
    return unicodedata.normalize('NFC', s).replace('’', "'").replace('ˇ', '')


def caps(s):
    return re.sub(r'[^A-Za-zÀ-ÿ]', '', s) and not re.search(r'[a-zà-ÿ]', s)


def cap1(w):
    # petites capitales de l'initiale : « J'AI » -> « J'ai », « VENEZ » -> « Venez »
    return w[0] + w[1:].lower()


CLES = set('A PSAUME POUR PRIÈRE PRIERE CANTIQUE HYMNE ORAISON ANTIENNE SYMBOLE PRIONS LITANIES'.split())
num = [0]
derniere = ['']
KEEP2 = set('moi toi nous vous le la les lui leur leurs en y je tu il elle ils elles on ce même mêmes ci là t'.split())
KEEP1 = set("très non demi quasi c'est-à tout".split())


def recolle(cur, s):
    if cur.endswith('-') and not cur.endswith(' -'):
        w1 = (re.findall(r"[\wÀ-ÿœæ']+(?=-$)", cur) or [''])[0]
        w2 = (re.findall(r"^[\wÀ-ÿœæ']+", s) or [''])[0]
        if (w2.lower() in KEEP2 and len(w1) > 2 and re.search(r'(ez|ons|is|it|ai|e|s|t|a|nt|z)$', w1.lower())) or w1.lower() in KEEP1 or (w2[:1].isupper() and w1[:1].isupper()):
            return cur + s
        return cur[:-1] + s
    return cur + ' ' + s


out = []          # éléments : ('h', niveau, texte) | ('p', texte) | ('t', texte titre psaume) | ('v', n)
cur = None
mode = None


def flush():
    global cur
    if cur:
        out.append(('p', cur))
    cur = None


def add(s, newpara):
    global cur
    if newpara and cur is not None and (not re.search(r"[.!?:;»,]\s*$", cur) or re.match(r"[a-zà-ÿ]", s)) and not s.startswith("Maintenant"):
        newpara = False
    if newpara or cur is None:
        flush()
        m = re.match(r"^([A-ZÀ-Ý][A-ZÀ-Ý'-]+)(?=[\s,;:!.]|$)", s)
        if m and len(m.group(1)) > 1 and m.group(1) not in ('A', 'O'):
            s = cap1(m.group(1)) + s[m.end():]
        cur = s
        return
    cur = recolle(cur, s)


for v in range(a, b + 1):
    t = nfc(subprocess.run(['pdftotext', '-f', str(v), '-l', str(v), '-layout', PDF, '-'], capture_output=True,
                           text=True).stdout)
    L = t.split('\n')
    i = 0
    while i < len(L) and not L[i].strip():
        i += 1
    _nb = [k for k in range(i, min(i + 6, len(L))) if L[k].strip()]
    if len(_nb) > 1 and caps(L[_nb[0]].strip()) and re.fullmatch(r'\d{1,3}', L[_nb[1]].strip()):
        print(f'v{v} titre courant sur deux lignes : {L[_nb[0]].strip()} {L[_nb[1]].strip()}', file=sys.stderr)
        L[_nb[0]] = L[_nb[0]].rstrip() + ' ' + L[_nb[1]].strip(); L[_nb[1]] = ''
    for k in range(i, min(i + 5, len(L))):
        x = L[k].strip()
        if x and len(x) < 60 and re.search(r'^\d{1,3}\w?\s|\s\d{1,3}\w?\s*$|^\w\d{1,2}\s|\s\w\d{1,2}\s*$', x) and caps(re.sub(r'\b\w?\d+\w?\b', '', x)):
            if k > i:
                print(f'v{v} ôté avant le titre courant : {L[i:k]}', file=sys.stderr)
            i = k + 1
            break
    out.append(('v', v))
    while L and (not L[-1].strip() or re.fullmatch(r'\s*[\dA-Za-z]{1,2}\s*[.*]?\s*', L[-1])):
        if L[-1].strip():
            print(f'v{v} signature ôtée : {L[-1].strip()}', file=sys.stderr)
        L.pop()
    # vers : au moins 4 lignes de suite commençant par une majuscule, aucune coupée par un trait d'union
    run = []
    for k in range(i, len(L) + 1):
        x = L[k].strip() if k < len(L) else ''
        if x and re.match(r'^[A-ZÀ-ÝÉ]', x) and not x.endswith('-') and len(x) < 45 and not caps(x):
            run.append(k)
        else:
            if len(run) >= 4:
                print(f'v{v} vers ? lignes {run[0] - i}-{run[-1] - i} : {L[run[0]].strip()} ...', file=sys.stderr)
            run = []
    import collections
    _c = collections.Counter(len(r) - len(r.lstrip()) for r in L[i:] if len(r.strip()) > 28)
    base = _c.most_common(1)[0][0] if _c else 0
    _nz = [k for k in range(i, len(L)) if L[k].strip()]
    _ind = {k: len(L[k]) - len(L[k].lstrip()) for k in _nz}
    _prev = {b: a for a, b in zip(_nz, _nz[1:])}
    _next = {a: b for a, b in zip(_nz, _nz[1:])}
    for _k, raw in enumerate(L[i:], i):
        s = raw.strip()
        if not s:
            if mode == 'titre':
                continue
            continue
        ind = len(raw) - len(raw.lstrip()) - base
        if __import__('os').environ.get('RUBRIQUES') and ind >= 5 and len(s) < 36 and re.match(r"^(Au|Aux|A|À) ", s):
            flush(); out.append(('h', 4, re.sub(r'\s+([.,])', r'\1', s))); mode = None
            print(f'v{v} rubrique : {s}', file=sys.stderr); continue
        if re.fullmatch(r'(?i)(prière|cantique|antienne) ?\.?', s) and not caps(s):
            print(f'v{v} titre en minuscules : {s}', file=sys.stderr); s = s.upper()
        if re.fullmatch(r'\d{1,3}', s):
            continue
        if caps(s) and len(s) < 40 and (ind >= 5 or len(s) < 20 or re.sub(r'\s+', ' ', s).startswith('POUR LE')):
            k = re.sub(r'[^A-ZÀ-Ý ]', '', s.replace('Č', 'C')).split()
            s = re.sub(r'^PSAUMB', 'PSAUME', s)
            k = ['PSAUME' if x == 'PSAUMB' else x for x in k]
            md_ = re.match(r'^([IVX]+)\. ?DIVISION', s)
            if md_:
                flush(); out.append(('h', 4, md_.group(1) + '. Division.')); mode = 'titre'; continue
            if k and k[0] == 'À':
                k[0] = 'A'
            if not k or k[0] not in CLES:
                print(f'v{v} ignoré : {s}', file=sys.stderr); continue
            if k[0] == 'A' and len(k) > 1 and k[1] in HEURES and (re.search(r'\d', s) or derniere[0] == HEURES[k[1]]):
                print(f'v{v} titre courant ignoré : {s}', file=sys.stderr); continue
            flush()
            if k and k[0] == 'A' and len(k) > 1 and k[1] in HEURES:
                out.append(('h', 3, HEURES[k[1]])); mode = None; derniere[0] = HEURES[k[1]]
            elif k and k[0] == 'PSAUME':
                lu = s.split(None, 1)[1].rstrip(' .') if len(s.split()) > 1 else '?'
                num[0] = int(lu) if lu.isdigit() else num[0] + 1
                if str(num[0]) != lu:
                    print(f'v{v} psaume lu {lu!r} -> {num[0]}', file=sys.stderr)
                out.append(('h', 4, f'Psaume {num[0]}.')); mode = 'titre'
            elif k and k[0] == 'POUR':
                derniere[0] = ''
                out.append(('h', 2, re.sub(r'\s+', ' ', s).rstrip(' .,').capitalize())); mode = None
            else:
                out.append(('h', 4, s.rstrip(' .').capitalize() + '.')); mode = 'titre2'
            continue
        if mode == 'titre':
            if re.match(r"^[A-ZÀ-Ý][A-ZÀ-Ý'-]+\b", s) and not re.match(r'^[A-Z]\b', s):
                mode = None; add(s, True)
            else:
                out.append(('t', s))
                if s.endswith('.'):
                    mode = 'titre2'
            continue
        if mode == 'titre2':
            mode = None; add(s, True); continue
        _ab = _ind.get(_k, 0)
        _saut = (_k in _prev and _ab - _ind[_prev[_k]] >= 2) or (_k in _next and _ab - _ind[_next[_k]] >= 2)
        add(s, 1 <= ind <= 5 or (_saut and _ab - base < 8))
flush()

# assemblage
res = []
for e in out:
    if e[0] == 'v':
        res.append(f'<<<v {e[1]}>>>')
    elif e[0] == 'h':
        res.append('#' * e[1] + ' ' + e[2])
    elif e[0] == 't':
        if res and res[-1].startswith('#### Psaume') and not res[-1].endswith('*'):
            res[-1] += ' *' + e[1] + '*'
        elif res and res[-1].endswith('*'):
            res[-1] = recolle(res[-1][:-1], e[1]) + '*'
        else:
            res.append('*' + e[1] + '*')
    else:
        res.append(e[1])
txt = '\n\n'.join(res)
txt = re.sub(r' +([,.])', r'\1', txt)
txt = re.sub(r'(?<=[\wÀ-ÿ»)])([;:!?])', r' \1', txt)
txt = re.sub(r' +', ' ', txt)
txt = re.sub(r'(\w) - (\w)', r'\1-\2', txt)
txt = re.sub(r'(\w)- (\w)', r'\1-\2', txt)
txt = txt.replace('commen. cement', 'commencement')
if DEB:
    k = txt.find(DEB)
    mk = re.findall(r'<<<v \d+>>>', txt[:k]) if k > 0 else []
    txt = ((mk[-1] + '\n\n') if mk else '') + (txt[k:] if k >= 0 else txt)
if len(sys.argv) > 5 and sys.argv[5]:
    k = txt.find(sys.argv[5])
    txt = txt[:k] if k >= 0 else txt
print(txt)
