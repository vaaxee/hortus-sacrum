"""Texte d'une colonne : l'ordre est celui de la lecture neuve (Tesseract, colonne seule) ; les mots sont ceux du recueil.
Un mot du recueil n'est changé que s'il n'existe pas (lexique) et que la lecture neuve en donne un qui existe. Tout est consigné."""
from cmp import *
from lang import L,F
def kk(w): 
    w=cl(w); return w.replace('ae','e').replace('oe','e').replace('z','e').replace('ii','n').replace('1','i').replace('l','i')
def lex(w,la):
    ws=[x for x in re.split(r"[’'\-]",w) if MOT.search(x)]
    if not ws: return False
    for x in ws:
        x=norm(''.join(MOT.findall(x)))
        if la:
            if L.get(x,0)<1: return False
        elif F.get(x,0)<2 and not (x in ('l','d','s','n','c','j','m','t','qu','y','a')): return False
    return True
def rat(a,b): return difflib.SequenceMatcher(None,a,b,autojunk=False).ratio()
def fusion(J,T,la):
    """J: [(q,mot)], T: [mot] -> [(sorte, mot, q ou None, mot lu)]"""
    j=[kk(w) for _,w in J]; t=[kk(w) for w in T]; S=[None]*len(T); pris=set()
    for m in difflib.SequenceMatcher(None,j,t,autojunk=False).get_matching_blocks():
        for x in range(m.size): S[m.b+x]=m.a+x; pris.add(m.a+x)
    # mots déplacés : égaux, puis ressemblants, au plus près
    for seuil in (.999,.8,.62):
        for y in range(len(T)):
            if S[y] is not None or not t[y]: continue
            ref=next((S[z] for d in range(1,40) for z in (y-d,y+d) if 0<=z<len(T) and S[z] is not None),0)
            best=(seuil,None)
            for x in range(len(J)):
                if x in pris or not j[x] or abs(len(j[x])-len(t[y]))>max(2,.45*len(t[y])): continue
                if len(t[y])<3 and abs(x-ref)>6: continue
                r=rat(j[x],t[y])-abs(x-ref)*.0008+.0
                if seuil>.99: r=1.0-abs(x-ref)*.000001 if j[x]==t[y] else 0
                if r>=best[0]-(.001 if seuil>.99 else 0) and (best[1] is None or r>best[0]): best=(r,x)
            if best[1] is not None: S[y]=best[1]; pris.add(best[1])
    out=[]
    for y,w in enumerate(T):
        x=S[y]
        if x is None: out.append(['ajout' if lex(w,la) else 'ajout?',w,None,w]); continue
        q,v=J[x]
        if j[x]==t[y] or cl(v)==cl(w): out.append(['=',v,q,w])
        elif lex(v,la): out.append(['deux' if lex(w,la) else '=',v,q,w])
        elif lex(w,la): out.append(['corr',w,q,w])
        else: out.append(['ni',v,q,w])
    # mots du recueil sans lecture neuve : après le mot qui les précède dans la colonne
    pos={S[y]:y for y in range(len(T)) if S[y] is not None}; ins=collections.defaultdict(list)
    for x,(q,v) in enumerate(J):
        if x in pris: continue
        y=next((pos[z] for z in range(x-1,-1,-1) if z in pos),-1)
        ins[y].append(['reste' if lex(v,la) else 'reste?',v,q,''])
    fin=ins.get(-1,[])[:]
    for y,o in enumerate(out): fin.append(o); fin+=ins.get(y,[])
    return fin
def lire(sc,n,e,E):
    c=E[e]['corps'];t,col=colonnes(sc,e); out={}
    for k in sorted(col):
        T=tess(n,k)
        if T is None: continue
        inf=sc.page(k[0])[3][k[1]][2]; la=inf[k[2]]>0
        out[k]=(la,fusion([(q,c[t[q][0]:t[q][1]]) for q in col[k]],T,la))
    return out
if __name__=='__main__':
    n=int(sys.argv[1]); sc=Scan(n);E=json.load(open(R0+f'v{n:02d}.json'))['entrees']
    for e in map(int,sys.argv[2:]):
        for k,(la,o) in lire(sc,n,e,E).items():
            print(k,'LA' if la else 'FR',' '.join(w if s=='=' else f'«{s}:{w}|{v}»' for s,w,q,v in o))
