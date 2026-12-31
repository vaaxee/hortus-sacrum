"""Chaignon : remet dans la suite du parcours ordinaire (clés « S: ») les dix méditations retrouvées en fin de recueil, à leur
place imprimée, et renumérote la suite en une fois. Fait une seule fois, le 29 décembre 2026 : relancé, il s'arrête.

Seules les clés changent (et `partie` pour les dix) : aucune entrée ne change de rang, car les corrections de l'utilisateur
tiennent au rang. Les règles d'illustration (`propres.chaignon` d'illustrations.json) qui citent une clé S: suivent.

Usage : python3 -I renumeroter.py <chaignon.json> <illustrations.json>
"""

import json
import re
import sys

RETROUVEES = ['L:131', 'L:132', 'L:133', 'L:134', 'L:135', 'L:136', 'L:138', 'L:141', 'L:142', 'L:143']


def main(recueil, illustrations):
    d = json.load(open(recueil))
    E = d['entrees']
    if sum(e['cle'] in RETROUVEES for e in E) != len(RETROUVEES):
        sys.exit('déjà renuméroté')
    # L'ordre du livre est celui des tomes et des pages.
    suite = sorted((e for e in E if e['cle'].startswith('S:') or e['cle'] in RETROUVEES), key=lambda e: (e['tome'], e['page']))
    nouvelle = {e['cle']: f'S:{n}' for n, e in enumerate(suite, 1)}
    for e in suite:
        e['cle'] = nouvelle[e['cle']]
        e['partie'] = 'parcours'
    brut = open(recueil).read()
    separateurs = (',', ':') if '": ' not in brut[:60] else (', ', ': ')
    retrait = 1 if brut.startswith('{\n ') else None
    open(recueil, 'w').write(json.dumps(d, ensure_ascii=False, indent=retrait, separators=(',', ': ') if retrait else separateurs) + ('\n' if brut.endswith('\n') else ''))

    def motif(m):
        """Une règle est une suite de « ^clé$ » ; chaque partie qui vise des clés S: est réécrite d'après ce qu'elle vise."""
        parties = []
        for p in re.findall(r'\^.*?\$', m):
            if p.startswith('^S:'):
                n = [int(b[2:]) for a, b in nouvelle.items() if re.search(p, a)]
                parties.append(f'^S:{n[0]}$' if len(n) == 1 else f'^S:({"|".join(map(str, sorted(n)))})$')
            else:
                parties.append(p)
        return '|'.join(parties)

    t = open(illustrations).read()
    vus = 0

    def ligne(m):
        nonlocal vus
        vus += 1
        return f'"cle": "{motif(m[1])}"'

    t = re.sub(r'"cle": "([^"]*\^S:[^"]*)"', ligne, t)
    json.loads(t)
    open(illustrations, 'w').write(t)
    print(len(suite), 'méditations ;', vus, "règles d'illustration")
    print(' '.join(f'{a}→{b}' for a, b in nouvelle.items() if a != b))


main(*sys.argv[1:])
