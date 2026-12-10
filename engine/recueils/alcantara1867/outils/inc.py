"""inc.py MD : mots du texte absents du vocabulaire relu de l'app (sources.json, jardin, recueils) : à voir sur l'image."""
import re, sys, json, glob, collections
R = '/home/user/hortus-sacrum/.claude/worktrees/agent-ab7596b2e3b92b7e9/data/'
voc = collections.Counter()
for f in [R + 'prieres/sources.json', R + 'prieres/jardin.json'] + glob.glob(R + 'recueils/*.json') + glob.glob(R + 'recueils/gueranger/*.json'):
    voc.update(w.lower() for w in re.findall(r"[\wÀ-ÿœŒ]+", open(f).read()))
v = 0
for l in open(sys.argv[1]):
    m = re.match(r'@@ v(\d+)', l)
    if m:
        v = int(m.group(1)); continue
    for w in re.findall(r"[\wÀ-ÿœŒ]+", l[2:]):
        if voc[w.lower()] < 2 and not w.isdigit():
            i = l.find(w)
            print(f'v{v} {w:20} …{l[max(0, i - 40):i + len(w) + 30].strip()}…')
