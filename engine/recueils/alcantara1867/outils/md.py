"""md.py RAW : paragraphes de bt.py -> texte provisoire (+ coupures et jonctions de page sur stderr)."""
import re, sys, json, collections
corpus = re.sub(r'-\n\s*', '', open('/home/user/hortus-sacrum/vendor/sources/recueils-saints/bc-gertrude-mechtilde/all.txt').read())
corpus += json.dumps(json.load(open('/home/user/hortus-sacrum/data/prieres/sources.json')), ensure_ascii=False)
mots = collections.Counter(re.findall(r"[\wÀ-ÿœŒ]+(?:-[\wÀ-ÿœŒ]+)*", corpus.lower()))
GARDE = {'très', 'saint', 'sainte', 'jésus', 'notre', 'bien', 'arc', 'demi', 'grand', 'avant', 'contre', 'peut', 'c',
         'vous', 'moi', 'toi', 'nous', 'lui', 'est', 'là', 'celui', 'celle', 'ceux', 'au', 'non', 'sur', 'tout', 'toute',
         'vice', 'porte', 'ainsi', 'dites', 'faites', 'donnez', 'accordez', 'rendez', 'ayez', 'soyez', 'faut', 'a', 'va'}
DROITE = {'moi', 'toi', 'lui', 'nous', 'vous', 'le', 'la', 'les', 'en', 'y', 'je', 'tu', 'il', 'elle', 'ils', 'elles',
          'on', 'ce', 'même', 'là', 'ci', 't', 'christ', 'esprit', 'aimé', 'aimée', 'aimant', 'saint', 'sainte'}
journal = sys.stderr


def coupe(m):
    g, d = m.group(1), m.group(2)
    gl, dl = g.lower().split('-')[-1], d.lower()
    joint = g + d
    gj = joint.lower().split("'")[-1]; gh = (g + '-' + d).lower().split("'")[-1]
    if mots[gh] > mots[gj]:
        r, why = g + '-' + d, 'corpus-'
    elif mots[gj] > 0:
        r, why = joint, 'corpus'
    elif gl in GARDE or dl in DROITE or d[:1].isupper():
        r, why = g + '-' + d, 'liste'
    else:
        r, why = joint, 'défaut'
    journal.write(f'COUPE {g}-|{d} -> {r} ({why})\n')
    return r


def norm(t):
    t = re.sub(r"([\wÀ-ÿœŒ']+)-‐([\wÀ-ÿœŒ]+)", coupe, t)
    t = t.replace('‐‐', '').replace('‐', '')
    t = re.sub(r'\s+([,.)])', r'\1', t)
    t = re.sub(r'\(\s+', '(', t)
    t = re.sub(r'\s*([;:!?])', r' \1', t)
    t = re.sub(r'([;:!?])(?=[^\s»)\d.,])', r'\1 ', t)
    t = re.sub(r',(?=[^\s\d»])', ', ', t)
    t = re.sub(r'(\w) - (\w)', r'\1-\2', t)
    t = re.sub(r'\b(très|Jésus|Notre|Saint|Esprit) ?- ?(\w)', r'\1-\2', t)
    t = re.sub(r'(\w) -(\w)', r'\1-\2', t)
    t = re.sub(r'(\w)- (\w)', r'\1-\2', t)
    t = re.sub(r'  +', ' ', t)
    return t.strip()


items = []
for bloc in open(sys.argv[1]).read().split('\n\n'):
    bloc = bloc.strip()
    if not bloc:
        continue
    if bloc.startswith('@@'):
        items.append(bloc)
        continue
    k, t = bloc.split(' ', 1)
    t = re.sub(r'\s+\[\d\.\d+\]$', '', t)
    items.append([k, t])
res = []
for x in items:
    if isinstance(x, str):
        res.append(x)
        continue
    k, t = x
    if t.strip() in ('Amen.', 'Amen .', 'Ainsi soit-il.', 'Ainsi soit-il .'):
        j = len(res) - 1
        while j >= 0 and isinstance(res[j], str):
            j -= 1
        if j >= 0 and res[j][0] != 'H':
            res[j][1] += ' ' + t
            continue
    if k.startswith('C'):
        j = len(res) - 1
        while j >= 0 and isinstance(res[j], str):
            j -= 1
        if j >= 0 and res[j][0] != 'H':
            pt = res[j][1]
            if pt.endswith('-'):
                res[j][1] = pt + '‐' + t
            elif re.search(r"[\wÀ-ÿ]$", pt) and re.match(r"[a-zà-ÿ]", t):
                ga = re.search(r"([\wÀ-ÿœ]+)$", pt).group(1); dr = re.match(r"([\wÀ-ÿœ]+)", t).group(1)
                if mots[(ga + dr).lower()] > 2 or (mots[(ga + dr).lower()] > 0 and (mots[ga.lower()] < 3 or mots[dr.lower()] < 3)):
                    journal.write(f'PAGEMOT {ga}|{dr}\n')
                    res[j][1] = pt + '\u2010\u2010' + t
                else:
                    journal.write(f'PAGE …{pt[-25:]} | {t[:25]}…\n')
                    res[j][1] = pt + ' ' + t
            else:
                journal.write(f'PAGE …{pt[-25:]} | {t[:25]}…\n')
                res[j][1] = pt + ' ' + t
            continue
        k = k[1:]
    res.append([k, t])
for x in res:
    if isinstance(x, str):
        print(x)
    else:
        print(x[0], norm(x[1]))
    print()
