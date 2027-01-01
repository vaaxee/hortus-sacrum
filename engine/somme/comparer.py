"""Somme (Lachat) : compare la transcription faite à l'œil (une page par fichier) aux lectures de machine des exemplaires.

Chaque lecture (Tesseract, ABBYY) est alignée mot à mot sur la transcription. Un mot est signalé quand aucune lecture ne
le donne, ou quand deux lectures au moins s'accordent sur autre chose et l'emportent sur celles qui le confirment ; de
même un mot que deux lectures au moins ont en plus. L'outil ne corrige rien : chaque signalement se tranche sur l'image.

Usage : python3 -I comparer.py <config.json> <dossier des pages transcrites> <n0> <n1> [--court]
config.json : {"lectures": [{"type": "tess"|"abbyy", "chemin": dossier ou djvu.xml, "pages": décalage ou table}], …}
Sortie : page, ligne, mot, lectures, contexte.
"""
import collections, difflib, json, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from abbyy import dechiffrer, pages  # noqa: E402


def norm(s):
    s = unicodedata.normalize('NFC', s).replace('’', "'").replace('‘', "'").replace('<<', '«').replace('>>', '»')
    s = re.sub(r'[“”„"]', '', s).replace('—', ' — ')
    s = re.sub(r'([«»(),.;:?!])', r' \1 ', s)
    s = re.sub(r"(\w)'(?=\w)", r"\1' ", s)
    return s


def jetons(lignes):
    """[(mot, ligne)] ; les mots coupés en fin de ligne sont recollés."""
    out = []
    for i, l in enumerate(lignes):
        for w in norm(l).split():
            if out and out[-1][0].endswith('-') and len(out[-1][0]) > 1 and out[-1][1] < i:
                out[-1] = (out[-1][0][:-1] + w.lstrip('-'), out[-1][1])
            else:
                out.append((w, i))
    return [(w.strip('|_*•■^~') or w, i) for w, i in out]


CONF = str.maketrans({'î': 'i', 'ï': 'i', 'è': 'ê', 'ü': 'û', 'u': 'û', 'â': 'a', 'e': 'c'})
PONCT = set('«»(),.;:?!—-')


def proche(a, b):
    """Fautes connues des machines, sans portée : accent circonflexe de l'i, 1/4, l/I/1."""
    f = lambda w: w.translate(CONF).replace('4', '1').replace('l', '1').replace('I', '1').replace('i', '1').replace('°', '').replace('-', '')
    return f(a) == f(b)


INTITULE = re.compile(r'(ARTICLE|QUESTION) ')


def mise_en_page(n, l, brutes, vu):
    """Alinéas (retrait de la ligne lue par Tesseract) et lignes : ce qui manque, ce qui continue sous la dernière."""
    m = l['pages'].get(str(n)) if isinstance(l['pages'], dict) else n + l['pages']
    g = f"{l['chemin']}/{m}.json"
    if not os.path.exists(g):
        return
    d = json.load(open(g))
    T = d['lignes']
    r = lambda a, b: difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()  # noqa: E731
    p, paires = 0, []
    for i, b in enumerate(brutes):
        t = b.lstrip('¶§¤')
        cand = [(r(t, x['t']), j) for j, x in enumerate(T[p:p + 6], p)]
        if cand and max(cand)[0] > 0.6:
            j = max(cand)[1]
            for k in range(p, j):
                if paires and len(T[k]['mots']) >= 4 and sum(c.isalpha() for c in T[k]['t']) > 15:
                    print(f"{n}\t{i}\tLIGNE SAUTÉE ? ({l['nom']}) {T[k]['t'][:70]}")
            paires.append((i, T[j], b))
            p = j + 1
    pts = []
    for i, x, b in paires:
        # place du premier mot imprimé (les taches de la marge faussent le début de la ligne)
        mot = b.lstrip('¶§¤').split()[0]
        c = [m for m in x['mots'][:4] if r(m[0], mot) >= 0.5]
        if len(b) > 30 and c:
            pts.append((i, c[0][1], b))
    for i, x, b in pts:
        v = sorted(y for k, y, _ in pts if abs(k - i) <= 5)
        e = (x - v[len(v) // 3]) / d['W']
        if i > 0 and INTITULE.match(brutes[i - 1]):
            continue
        if (e > 0.014) != b.startswith(('¶', '§', '¤')):
            vu.setdefault(i, []).append((e, b))
    if paires and len(T) > p and len(paires[-1][1]['mots']) > 1:
        h = [x['h'] for _, x, _ in paires if x['h']]
        x = T[p]
        if x['h'] >= 0.85 * sorted(h)[len(h) // 2] and len(x['mots']) >= 4 and not re.search(r'^\W*\w?\W*\(?[\d{]\W*\)', x['t']):
            print(f"{n}\tfin\tSUITE ? ({l['nom']}) {x['t'][:80]}")


def grave(c, pour, nl, ajout=False):
    """Aucune lecture pour le mot ; ou les deux machines d'accord sur l'exemplaire qui fait foi (« T1 », « A1 ») ;
    ou trois lectures sur quatre d'accord sur autre chose."""
    if not pour and nl >= 2 and (not ajout or any(len(v) > 1 for v in c.values())):
        return True
    return any({'T1', 'A1'} <= set(v) or len(v) >= 3 for v in c.values())


def main():
    cfg = json.load(open(sys.argv[1]))
    dos, n0, n1 = sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    L = []
    for l in cfg['lectures']:
        L.append((l, pages(l['chemin']) if l['type'] == 'abbyy' else None))
    total = 0
    for n in range(n0, n1 + 1):
        f = f'{dos}/{n}.txt'
        if not os.path.exists(f):
            print(f'{n}\tMANQUE')
            continue
        lignes = [x.lstrip('¶§¤') for x in open(f, encoding='utf-8').read().rstrip('\n').split('\n')]
        J = jetons(lignes)
        mots = [w for w, _ in J]
        vus = [[] for _ in J]
        plus = collections.defaultdict(list)
        nl = 0
        for l, P in L:
            m = l['pages'].get(str(n)) if isinstance(l['pages'], dict) else n + l['pages']
            if m is None:
                continue
            if P:
                src = [dechiffrer(x['t']) for x in P[m]['lines']]
            else:
                g = f"{l['chemin']}/{m}.json"
                if not os.path.exists(g):
                    continue
                src = [x['t'] for x in json.load(open(g))['lignes']]
            o = [w for w, _ in jetons(src)]
            sm = difflib.SequenceMatcher(None, mots, o, autojunk=False)
            if sm.ratio() < 0.2:
                continue
            nl += 1
            e = l['nom']
            for op, i1, i2, j1, j2 in sm.get_opcodes():
                if op == 'equal':
                    for k in range(i1, i2):
                        vus[k].append((mots[k], e))
                elif op == 'replace':
                    if i2 - i1 == j2 - j1:
                        for k in range(i2 - i1):
                            vus[i1 + k].append((o[j1 + k], e))
                    else:
                        j = ''.join(o[j1:j2])
                        if j == ''.join(mots[i1:i2]):
                            for k in range(i1, i2):
                                vus[k].append((mots[k], e))
                        elif i2 < len(mots) and j2 - j1 < 12:
                            for k in range(i1, i2):
                                vus[k].append(('~' + ' '.join(o[j1:j2]), e))
                elif op == 'delete':
                    for k in range(i1, i2):
                        vus[k].append(('∅', e))
                elif op == 'insert' and 0 < i1 < len(mots) and j2 - j1 < 12:
                    plus[i1].append((' '.join(o[j1:j2]), e))
        sig = []
        vu, bouts = {}, open(f, encoding='utf-8').read().rstrip('\n').split('\n')
        for l, P in L:
            if l['type'] == 'tess':
                mise_en_page(n, l, bouts, vu)
        for i, v in sorted(vu.items()):
            if len(v) >= 2:
                print(f"{n}\t{i}\tALINÉA ? {[round(e, 3) for e, _ in v]} {v[0][1][:60]}")
        for k, (w, i) in enumerate(J):
            c = collections.defaultdict(list)
            for x, e in vus[k]:
                c[w if proche(x, w) and x != '∅' else x].append(e)
            pour = c.pop(w, [])
            if w in ('Conclusion', 'CONCLUSION') or not vus[k] and w.endswith('-'):
                continue
            if grave(c, pour, nl) or '⟦' in w:
                sig.append((i, w, dict(c), ' '.join(pour), k))
        for k, v in plus.items():
            c = collections.defaultdict(list)
            for x, e in v:
                if re.search(r"[\w«»(),.;:?!]", x):
                    c[x].append(e)
            sans = [l['nom'] for l, _ in L if l['nom'] not in [e for _, e in v]]
            if c and grave(c, sans, nl, ajout=True):
                sig.append((J[k][1], '+', dict(c), ' '.join(sans), k))
        for i, w, c, pour, k in sorted(sig, key=lambda s: s[4]):
            total += 1
            print(f"{n}\t{i}\t{w}\t[{pour}]\t{c}\t… {' '.join(mots[max(0, k - 4):k + 4])}")
    print(total, 'signalements')


if __name__ == '__main__':
    main()
