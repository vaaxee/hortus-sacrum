"""lacunes.py v : suites de mots du second témoin (cf) absentes de notre texte entre deux ancrages voisins"""
import sys,difflib; from lib import *
v=int(sys.argv[1]); mn=int(sys.argv[2]) if len(sys.argv)>2 else 6
K=[(key(w),w) for w in re.sub(r"(\w)[-\xad]\s*\n\s*(?=[a-zà-ÿœæ])",r"\1",open(D+f'cf/{v}/t.txt',errors='replace').read()).split() if key(w)]
ix=defaultdict(list)
for i in range(len(K)-2): ix[tuple(k for k,_ in K[i:i+3])].append(i)
tous=set()
out=[]
for e in json.load(open(W+f'v{v:02d}.json'))['entrees']:
    if e.get('source'): continue
    T=[key(w) for w in re.sub(r"(\w)-\s*\n\s*(?=[a-zà-ÿœæ])",r"\1",e['corps']).split()]; T=[t for t in T if t]
    p=[];S=set(T); tri=set(zip(T,T[1:],T[2:]));big=set(zip(T,T[1:]))
    for i in range(len(T)-2):
        h=ix.get(tuple(T[i:i+3]),[])
        if len(h)==1: p.append((i,h[0]))
    # chaîne : prend ancrages consécutifs rapprochés dans le texte, écart plus grand dans le témoin
    for (a,b),(c,d) in zip(p,p[1:]):
        g1=c-a-3; g2=d-b-3
        if d>b and 0<=g2-g1<400 and g2-max(g1,0)>=mn:
            M=[k for k,_ in K[b+3:d]]
            abs_=sum((x,y) not in big for x,y in zip(M,M[1:]))
            if abs_>=max(mn-1,.7*(len(M)-1)): out.append((v,e['cle'],' '.join(w for _,w in K[b:b+3]),' '.join(w for _,w in K[b+3:d]),' '.join(w for _,w in K[d:d+3]),g1))
for o in out: print('\t'.join(map(str,o)))
print(len(out),file=sys.stderr)
