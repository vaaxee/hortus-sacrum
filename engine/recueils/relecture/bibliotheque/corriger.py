"""Corrige les coquilles de la bibliothèque d'après un fichier de décisions (chaque passage vu sur l'image du livre).
Usage : python3 -I engine/recueils/relecture/bibliotheque/corriger.py <decisions.tsv> [--ecrire]
Chaque passage doit se trouver une seule fois dans la pièce ; sinon rien n'est écrit. Rejouable : une correction déjà faite est passée.
La pièce touchée gagne une `revision`, et sa `note_interne` garde la forme imprimée."""
import json, sys
from collections import OrderedDict
from pathlib import Path

R = Path(__file__).resolve().parents[4] / 'data/prieres/sources.json'
brut = R.read_text(encoding='utf-8')
d = json.loads(brut)
P = {p['id']: p for p in d['pieces']}
faites = OrderedDict()
for l in Path(sys.argv[1]).read_text(encoding='utf-8').splitlines():
    if not l or l.startswith('#'): continue
    i, vue, a, b, nature = (x.replace('\\n', '\n') for x in l.split('\t'))
    c = P[i]['corps']
    if c.count(a) == 1 and not (a in b and b in c):
        P[i]['corps'] = c.replace(a, b)
        faites.setdefault(i, []).append((a, b, nature))
    elif not (c.count(a) == 0 or a in b) or b not in c:
        raise SystemExit(f'{i} : « {a} » trouvé {c.count(a)} fois')
for i, cas in faites.items():
    p = P[i]
    p['revision'] = p.get('revision', 1) + 1
    propre = lambda t: t.strip('*« »')
    livre = [f'« {propre(a)} » → « {propre(b)} »' for a, b, n in cas if n == 'livre']
    if livre:
        note = p.get('note_interne', '')
        for x, y in (('mpression gardées', 'mpression relevées'), ('mpression gardée ', 'mpression relevée ')): note = note.replace(x, y)
        p['note_interne'] = (note + ' ' if note else '') + 'Coquilles évidentes du livre corrigées, vues sur l’image : ' + ' ; '.join(livre) + '.'
print(sum(map(len, faites.values())), 'corrections dans', len(faites), 'pièces')
if '--ecrire' in sys.argv:
    R.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
