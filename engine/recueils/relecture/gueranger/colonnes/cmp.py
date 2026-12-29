"""Confronte chaque colonne remise en ordre à une lecture Tesseract neuve de la même colonne."""
from ref import *
def colonnes(sc,e):
    """(page,bande,côté) -> [(q, mot du recueil)] dans l'ordre de la colonne"""
    t,pl=places(sc,e); d=collections.defaultdict(list)
    for q,p in enumerate(pl):
        if p is None: continue
        z=sc.page(p[0])[2][p[1]]
        if z: d[(p[0],z[0],z[1])].append((z[2],z[3],q))
    return t,{k:[q for *_,q in sorted(v)] for k,v in d.items()}
def tess(n,k):
    p=f'{D}/x{n:02d}/t{k[0]}_{k[1]}_{k[2]}.txt'
    if not os.path.exists(p): return None
    s=re.sub(r'(\w)[-­—=]\n+(\w)',r'\1\2',open(p).read()); return [w for w in s.split() if cl(w)]
if __name__=='__main__':
    n=int(sys.argv[1]); sc=Scan(n);E=json.load(open(R0+f'v{n:02d}.json'))['entrees']
    for e in map(int,sys.argv[2:]):
        c=E[e]['corps'];t,col=colonnes(sc,e)
        for k in sorted(col):
            T=tess(n,k)
            if T is None: continue
            A=[c[t[q][0]:t[q][1]] for q in col[k]]; A=re.sub(r'(\w)- (?=[a-zà-ÿœæ])',r'\1',' '.join(A)).split(); A=[w for w in A if cl(w)]
            a=[cl(w) for w in A];b=[cl(w) for w in T]
            m=difflib.SequenceMatcher(None,a,b,autojunk=False); print(k,round(m.ratio(),3),[(' '.join(A[i:j]),' '.join(T[x:y])) for g,i,j,x,y in m.get_opcodes() if g!='equal'])
