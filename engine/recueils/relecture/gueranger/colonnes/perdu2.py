"""suites de 3 mots connus et plus, voisins avant, dont aucune paire (même à un mot près) n'est voisine après"""
import json,re,sys
from perdu import n,W
from collections import Counter
F=json.load(open('final.json')); T=set(map(int,sys.argv[1:])); G=Counter()
for f in F: G.update(set(W(f[4])))
for t,e,k,ti,x,s in F:
    if t not in T: continue
    a=W(json.load(open(f'orig/v{t:02d}.json'))['entrees'][e]['corps']); b=W(x); g=set()
    for h in (1,2,3): g|=set(zip(b,b[h:]))
    run=[]
    for i in range(len(a)):
        w=a[i]; seen=any(0<=i-h and (a[i-h],w) in g or i+h<len(a) and (w,a[i+h]) in g for h in (1,2,3))
        if G[w]>=3 and not seen: run.append((i,w))
        elif seen:
            if len(run)>=2: print(t,e,' '.join(a[max(0,run[0][0]-3):run[-1][0]+4]),'<<',' '.join(r[1] for r in run))
            run=[]
