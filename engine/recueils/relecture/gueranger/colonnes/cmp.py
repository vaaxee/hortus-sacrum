"""Confronte chaque colonne remise en ordre à une lecture Tesseract neuve de la même colonne."""
from mel import *
def colonnes(sc,e):
    """(page,bande,côté) -> [(q, mot du recueil)] dans l'ordre de la colonne"""
    t,pl=places(sc,e); d=collections.defaultdict(list)
    for q,p in enumerate(pl):
        if p is None: continue
        z=sc.page(p[0])[2][p[1]]
        if z: d[(p[0],z[0],z[1])].append((z[2],z[3],q))
    return t,{k:[q for *_,q in sorted(v)] for k,v in d.items()}
def relire(L,ech):
    """lignes refaites d'après la hauteur des mots ; la lettrine se joint au mot de la première ligne"""
    M=[w for l in L.values() for w in l if w[5]<330]
    if not M: return []
    hm=st.median(w[5] for w in M if len(cl(w[0]))>1) if any(len(cl(w[0]))>1 for w in M) else 50
    H=[]
    for l in L.values():
        l=[w for w in l if w[5]<330]; n=[w[4]+w[5]/2 for w in l if w[5]<=1.5*hm]
        m=st.median(n) if n else None
        for w in l:
            if w[5]>1.5*hm and m is not None and len(cl(w[0]))>1 and w[2]>min(z[2] for z in l):   # deux lignes touchées : le mot reste à sa ligne
                w[4]=int(m-hm*.52); w[5]=int(hm*1.05)
            t=w[5]>1.5*hm; y=w[4]+(hm*.75 if t else w[5]/2)
            H.append((m if not t and m is not None and abs(y-m)<=70 else y,t,w))
    for _,t,w in H:
        if t: w[5]=int(hm*1.05)
    H.sort(key=lambda z:z[0]); G=[]
    for y,t,w in H:
        if G and y-G[-1][0]<=30: G[-1][1].append((t,w)); G[-1][2].append(y); G[-1][0]=st.mean(G[-1][2])
        else: G.append([y,[(t,w)],[y]])
    out=[]
    for y,g,_ in G:
        g.sort(key=lambda z:z[1][2]); l=[]
        for t,w in g:
            if l and l[-1][1] and re.fullmatch(r'[^\W\d_]',l[-1][0][0]) and re.match(r"[’']?[A-ZÆŒÉÈÊÀÂÔÎ]",w[0]) and w[2]-l[-1][0][2]-l[-1][0][3]<60: l[-1]=[[l[-1][0][0].upper()+w[0],w[1],w[2],w[3],w[4],w[5]],False]
            else: l.append([w,t])
        out.append([a[0] for a in l])
    return out
def tess(n,k,pre='t',ech=1):
    """lecture neuve : [mot, confiance, début de paragraphe]"""
    p=f'{D}/x{n:02d}/{pre}{k[0]}_{k[1]}_{k[2]}.tsv'
    if not os.path.exists(p): return None
    L=collections.OrderedDict()
    for l in open(p).read().split('\n')[1:]:
        c=l.split('\t')
        if len(c)<12 or c[0]!='5' or not c[11].strip(): continue
        L.setdefault((int(c[2]),int(c[3]),int(c[4])),[]).append([c[11],float(c[10]),*(int(int(c[z])*ech) for z in (6,8,7,9))])
    L=relire(L,ech); xs=[l[0][2] for l in L]; out=[]; prec=99
    for q,l in enumerate(L):
        v=sorted(xs[max(0,q-4):q+6]); d=xs[q]-v[len(v)//4]; par=36<=d<=170 and prec<36; prec=d
        for r,(w,cf,x,wi,y,h) in enumerate(l):
            if r==0 and out and re.search(r'\w[-­—=~]$',out[-1][0]) and re.match(r'[^\W\d_]',w) and w[0].islower():
                out[-1]=[out[-1][0][:-1]+w,min(out[-1][1],cf),out[-1][2],out[-1][3]]+(out[-1][4:] or [[]]); out[-1][4].append((x,y,wi,h))
            else: out.append([w,cf,par and r==0,(x,y,wi,h)])
    fin=[]
    for o in out:
        if cl(o[0]): fin.append(o)
        elif fin and re.fullmatch(r'[;:!?]',o[0]) and fin[-1][0][-1:] not in '.,;:!?': fin[-1][0]+=' '+o[0]
    return fin
if __name__=='__main__':
    n=int(sys.argv[1]); sc=Scan(n);E=json.load(open(R0+f'v{n:02d}.json'))['entrees']
    for e in map(int,sys.argv[2:]):
        c=E[e]['corps'];t,col=colonnes(sc,e)
        for k in sorted(col):
            T=tess(n,k)
            if T is None: continue
            A=[c[t[q][0]:t[q][1]] for q in col[k]]; A=re.sub(r'(\w)- (?=[a-zà-ÿœæ])',r'\1',' '.join(A)).split(); A=[w for w in A if cl(w)]
            a=[cl(w) for w in A];T=[w[0] for w in T];b=[cl(w) for w in T]
            m=difflib.SequenceMatcher(None,a,b,autojunk=False); print(k,round(m.ratio(),3),[(' '.join(A[i:j]),' '.join(T[x:y])) for g,i,j,x,y in m.get_opcodes() if g!='equal'])
