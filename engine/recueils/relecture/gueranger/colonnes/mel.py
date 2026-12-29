from ord import *
def places(sc,e):
    """pour chaque mot de la lecture : (page, k) ou None"""
    t,r,q=sc.a[e]; S=sc.a['S']; return t,[None if v is None else S[v][:2] for v in r]
def etat(sc,e):
    """bandes de la lecture : (page,bande) -> suite des côtés dans l'ordre du recueil, plages >=2 mots"""
    t,pl=places(sc,e); d=collections.OrderedDict()
    for q,p in enumerate(pl):
        if p is None: continue
        inf=sc.page(p[0]); w=inf[2][p[1]]
        if w is None: continue
        d.setdefault((p[0],w[0]),[]).append((q,w[1],w[2],w[3],p[1]))
    out=[]
    for (i,b),L in d.items():
        x,y=sc.page(i)[3][b][2]
        if x*y>=0: continue
        runs=[]
        for q,c,*_ in L:
            if runs and runs[-1][0]==c: runs[-1][1]+=1
            else: runs.append([c,1])
        runs=[r for r in runs if r[1]>=2]; m=[]
        for r in runs:
            if m and m[-1][0]==r[0]: m[-1][1]+=r[1]
            else: m.append(r[:])
        out.append((i,b,len(L),len(m)))
    return out
if __name__=='__main__':
    tot=collections.Counter()
    for n in (1,3,4,8,9,10,11,12,13,14,15):
        sc=Scan(n);E=json.load(open(R0+f'v{n:02d}.json'))['entrees']; c=collections.Counter(); ent=set()
        for e,x in enumerate(E):
            if x.get('source'): 
                et=etat(sc,e)
                for z in et:
                    if z[3]>2 and z[2]>40: c['SRC']+=1
                continue
            for i,b,l,m in etat(sc,e):
                c['bandes']+=1
                if m>2: c['mêlées']+=1; ent.add(e)
                if m>6: c['très']+=1
        print(n,dict(c),'lectures',len(ent)); tot+=c
    print(tot)
