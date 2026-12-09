"""appliquer.py MD FIX.txt OUT : applique les décisions (lignes « vue | ancien | nouveau | raison », séparateur « | »;
« ancien » doit figurer exactement une fois, sauf « *N » en 5e champ = N occurrences) ; ôte les marques <<<v N>>>."""
import re, sys
t = open(sys.argv[1]).read()
for l in open(sys.argv[2]):
    if not l.strip() or l.startswith('#'):
        continue
    f = [x.strip() for x in l.rstrip('\n').split(' | ')]
    v, a, b = f[0], f[1], f[2]
    n = int(f[4][1:]) if len(f) > 4 and f[4].startswith('*') else 1
    a = a.replace('\\n', '\n'); b = b.replace('\\n', '\n')
    c = t.count(a)
    if c != n:
        sys.exit(f'{c} occurrences (attendu {n}) : {l}')
    t = t.replace(a, b)
t = re.sub(r'\n*<<<v \d+>>>\n*', '\n\n', t).strip() + '\n'
t = re.sub(r'\n{3,}', '\n\n', t)
open(sys.argv[3], 'w').write(t)
