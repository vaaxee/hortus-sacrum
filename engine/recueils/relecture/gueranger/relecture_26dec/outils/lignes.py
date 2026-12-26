"""lignes.py v : lignes du livre sautées par notre numérisation, lues entre deux ancrages par Tesseract sur nos pages et par le second témoin.
Sort v cle avant texte(tess) texte(cf) après accord"""
from lib import *
import difflib
v=int(sys.argv[1])
def lire(s):
    s=s.replace('\xad','-'); return [(key(w),w) for w in re.sub(r"(\w)-\s*\n\s*(?=[a-zà-ÿœæ])",r"\1",s).split() if key(w)]
TE=lire(lis_tsv(v)); 
def idx(K):
    ix=defaultdict(list)
    for i in range(len(K)-2): ix[tuple(k for k,_ in K[i:i+3])].append(i)
    return ix
I=idx(TE);CF=lire(open(D+f'cf/{v}/t.txt',errors='replace').read()); C=idx(CF)
for e in json.load(open(W+f'v{v:02d}.json'))['entrees']:
    if e.get('source'): continue
    T=[t for t in (key(w) for w in re.sub(r"(\w)-\s*\n\s*(?=[a-zà-ÿœæ])",r"\1",e['corps']).split()) if t]
    big=set(zip(T,T[1:])); p=[]
    for i in range(len(T)-2):
        h=I.get(tuple(T[i:i+3]),[])
        if len(h)==1: p.append((i,h[0]))
    for (a,b),(c,d) in zip(p,p[1:]):
        g1=c-a-3; g2=d-b-3
        if not(d>b and 5<=g2<150 and g2-max(g1,0)>=5): continue
        L=TE[b+3:d]; M=[k for k,_ in L]
        if sum(x not in big for x in zip(M,M[1:]))<.6*(len(M)-1): continue
        ha=C.get(tuple(k for k,_ in TE[b:b+3]),[]); hc=C.get(tuple(k for k,_ in TE[d:d+3]),[])
        cf=''
        for x in ha:
            for y in hc:
                if 0<y-x<g2+60: cf=' '.join(w for _,w in CF[x+3:y]); N=[k for k,_ in CF[x+3:y]]
        r=difflib.SequenceMatcher(None,M,N).ratio() if cf else 0
        o=' '.join(re.sub(r"(\w)-\s*\n\s*(?=[a-zà-ÿœæ])",r"\1",e['corps']).split())
        print(v,e['cle'],' '.join(w for _,w in TE[b:b+3]),' '.join(w for _,w in L),cf,' '.join(w for _,w in TE[d:d+3]),g1,' '.join(T[a+3:c]),round(r,2),sep='\t')
