"""Palatin, Recueil d'exercices pieux en faveur des âmes du purgatoire (Montréal, 1877), « Exercices pour le mois
des morts » : double lecture (couche texte d'archive.org, `cihm_04756_djvu.xml`, et Tesseract `fra --psm 6`), alignées
mot à mot. Accord → mot gardé ; désaccord où une seule lecture est un mot connu → celle-là ; le reste est signalé
(`cas.json`) pour être tranché sur l'image (`decisions.txt` : numéro<TAB>texte).

Usage : python3 -I aligner.py <dossier cihm_04756> <vue début> <vue fin>
Écrit <dossier>/travail/pages.json (lignes reconstituées par vue) et <dossier>/travail/cas.json."""
import csv, difflib, json, pathlib, re, sys, unicodedata
import xml.etree.ElementTree as ET
from spellchecker import SpellChecker

D = pathlib.Path(sys.argv[1]); V0, V1 = int(sys.argv[2]), int(sys.argv[3])
W = D / 'travail'; W.mkdir(exist_ok=True)
sp = SpellChecker(language='fr')

# couche texte d'archive.org : une liste de lignes (mots) par vue, et le début des alinéas
racine = ET.parse(D / 'djvu.xml').getroot()
objets = racine.findall('.//OBJECT')
def lignes_djvu(i):
    out = []
    for par in objets[i].iter('PARAGRAPH'):
        for k, ln in enumerate(par.iter('LINE')):
            mots = [w.text or '' for w in ln.iter('WORD')]
            co = [tuple(int(x) for x in w.get('coords', '0,0,0,0').split(',')[:4]) for w in ln.iter('WORD')]
            if mots:
                out.append((mots, k == 0, co))
    return out

def tess(i):
    ws = []
    with open(D / 'tess' / f'{i}.tsv', encoding='utf-8') as f:
        for r in csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE):
            if r['level'] == '5' and (r['text'] or '').strip():
                ws.append((r['text'], (int(r['left']), int(r['top']), int(r['width']), int(r['height']))))
    return ws

def cle(w):
    w = unicodedata.normalize('NFC', w).replace('’', "'")
    return re.sub(r"[^\wÀ-ÿœŒ']|_", '', w).lower()

def strip(w):
    return unicodedata.normalize('NFD', cle(w)).encode('ascii', 'ignore').decode()

def connu(w):
    k = cle(w)
    if not k: return True
    if re.search(r'\d', k): return k.isdigit()
    return all(p in sp for p in re.split(r"['\-]", k) if p)

pages, cas = {}, []
for i in range(V0, V1 + 1):
    L = lignes_djvu(i)
    A = [(w, li) for li, (l, _, _) in enumerate(L) for w in l]
    CA = [c for (_, _, co) in L for c in co]
    T = tess(i)
    ka = [cle(w) for w, _ in A]; kb = [cle(w) for w, _ in T]
    sm = difflib.SequenceMatcher(None, ka, kb, autojunk=False)
    sortie = [list(l) for l, _, _ in L]
    pos = {}  # index mot A -> (ligne, rang)
    n = 0
    for li, (l, _, _) in enumerate(L):
        for r in range(len(l)):
            pos[n] = (li, r); n += 1
    for tag, a1, a2, b1, b2 in sm.get_opcodes():
        if tag == 'equal' or a1 == a2:
            continue
        ta = ' '.join(w for w, _ in A[a1:a2]); tb = ' '.join(w for w, _ in T[b1:b2])
        if cle(ta) == cle(tb):
            continue
        okA = all(connu(w) for w, _ in A[a1:a2]); okB = all(connu(w) for w, _ in T[b1:b2]) and b1 != b2
        if okA and not okB:
            continue
        # deux mots connus qui diffèrent (« îles » / « les ») : à voir aussi, sauf simple différence d'accent ou de casse
        if okA and okB and strip(ta) == strip(tb):
            continue
        if okB and not okA and a2 - a1 <= 3:
            choix = tb
        else:
            choix = None
        boite = None
        if a1 != a2:  # coordonnées djvu : gauche, bas, droite, haut
            cs = CA[a1:a2]
            boite = (min(c[0] for c in cs), min(c[3] for c in cs), max(c[2] for c in cs), max(c[1] for c in cs))
        elif b1 != b2:
            xs = [T[k][1] for k in range(b1, b2)]
            boite = (min(x for x, *_ in xs), min(y for _, y, *_ in xs), max(x + w for x, _, w, _ in xs), max(y + h for _, y, _, h in xs))
        num = len(cas)
        cas.append({'n': num, 'vue': i, 'a': ta, 'b': tb, 'auto': choix, 'boite': boite, 'ligne': pos[a1][0]})
        li, r = pos[a1]
        # marque : le premier mot porte le cas, les autres sont vidés
        for k in range(a1, a2):
            l2, r2 = pos[k]
            sortie[l2][r2] = f'⟦{num}⟧' if k == a1 else ''
    pages[i] = [[' '.join(w for w in l if w), deb] for l, (_, deb, _) in zip(sortie, L)]
json.dump(pages, open(W / 'pages.json', 'w'), ensure_ascii=False, indent=0)
json.dump(cas, open(W / 'cas.json', 'w'), ensure_ascii=False, indent=0)
print(len(cas), 'cas,', sum(1 for c in cas if c['auto']), 'proposés par le dictionnaire')
