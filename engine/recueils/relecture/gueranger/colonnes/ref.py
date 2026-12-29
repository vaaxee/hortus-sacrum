"""Refait l'ordre des passages mêlés. Sortie : corps nouveau, régions, mots ôtés (titres courants)."""
from mel import *
LET=re.compile(r'[^\W\d_]')
def regions(sc,pages_):
    """régions (listes de bandes qui se suivent d'une page à l'autre), dans l'ordre du scan"""
    out=[]
    for i in pages_:
        mots,g,pl,inf,tete=sc.page(i); H=sc.P[i]['h']
        for b,(y0,y1,(x,y)) in enumerate(inf):
            if x*y>=0 or abs(x-y)<.9: continue
            avant=[k for k in range(len(mots)) if k not in tete and pl[k] is None and mots[k][4]<=y0+8 and cl(mots[k][0])]
            if out and out[-1][-1][0]==i-1 and out[-1][-1][2] and b==0 and not avant: r=out[-1]
            else: r=[]; out.append(r)
            sous=[k for k in range(len(mots)) if pl[k] is None and mots[k][2]>=y1-8 and cl(mots[k][0]) and k not in tete]
            fin=b==len(inf)-1 and (not sous or (min(mots[k][2] for k in sous)>.80*H and len(sous)<45))
            r.append((i,b,fin,0 if x>y else 1))   # côté latin
    return out
def refaire(sc,e,texte,tout=False):
    t,pl=places(sc,e); n=len(t); ps=[p[0] for p in pl if p]
    if not ps: return texte,[],[]
    REG=regions(sc,range(min(ps),max(ps)+1)); rid={}
    for r,B in enumerate(REG):
        for i,b,_,lat in B: rid[(i,b)]=(r,lat)
    # unité de chaque mot
    U=[None]*n
    for q,p in enumerate(pl):
        if p is None: continue
        mots,g,w,inf,tete=sc.page(p[0]); z=w[p[1]]
        if p[1] in tete: U[q]=('t',p[0])
        elif z is not None and (p[0],z[0]) in rid:
            r,lat=rid[(p[0],z[0])]; U[q]=('r',r,0 if z[1]==lat else 1,(p[0],z[0],z[2],z[3]),z[4])
        else:
            y=mots[p[1]][2]; nb=sum(1 for b in inf if b[0]<y); U[q]=('p',p[0],nb)
    # étendue de chaque région dans la lecture
    et=[]
    for r in range(len(REG)):
        Q=[q for q in range(n) if U[q] and U[q][0]=='r' and U[q][1]==r]
        if len(Q)<8: continue
        g=[[Q[0]]]
        for q in Q[1:]:
            if q-g[-1][-1]>120: g.append([q])
            else: g[-1].append(q)
        G=max(g,key=len)
        for o in g:
            if o is not G:
                for q in o: U[q]=None if len(o)<4 else ('p',U[q][3][0],99)
        runs=[]
        for q in G:
            c=U[q][2]
            if runs and runs[-1][0]==c: runs[-1][1]+=1
            else: runs.append([c,1])
        runs=[x for x in runs if x[1]>=2]; m=[]
        for x in runs:
            if not m or m[-1]!=x[0]: m.append(x[0])
        et.append([G[0],G[-1],r,len(m)])
    # grappes d'étendues qui se chevauchent
    et.sort(); gr=[]
    for a,z,r,m in et:
        if gr and a<=gr[-1][1]: gr[-1][1]=max(z,gr[-1][1]); gr[-1][2].append((r,m))
        else: gr.append([a,z,[(r,m)]])
    out=[];der=0;info=[];ote=[]
    def sep(q): return texte[(t[q-1][1] if q else 0):t[q][0]]
    for a,z,rs in gr:
        if len(rs)==1 and rs[0][1]<=2 and not tout: continue
        # mots sans place : même unité que le voisin
        for q in range(a,z+1):
            if U[q] is None: U[q]=('?',)
        cle={}
        def ordre(q):
            u=U[q]
            if u[0]=='r':
                i,b,l,k=u[3]; return (REG[u[1]][0][0],REG[u[1]][0][1]*2+1,0,u[2],i,b,l,k)
            if u[0]=='p':
                # bas de page dans une région : après elle
                for r,_ in rs:
                    B=REG[r]
                    if len(B)>1 and B[0][0]<=u[1]<=B[-1][0] and (u[1],u[2]) != (B[0][0],B[0][1]):
                        if u[1]<B[-1][0] or u[2]>B[-1][1]: return (B[0][0],B[0][1]*2+1,1,0,u[1],0,0,0)
                return (u[1],u[2]*2,0,0,0,0,0,0)
        prec=None;items=[]
        suiv=[None]*(z-a+2)
        for q in range(z,a-1,-1): suiv[q-a]=ordre(q) if U[q][0] in 'rp' else suiv[q-a+1]
        for q in range(a,z+1):
            u=U[q]
            if u[0]=='t': ote.append((q,texte[t[q][0]:t[q][1]])); continue
            if u[0]=='?':
                w=texte[t[q][0]:t[q][1]]; s=score(w); o=prec or suiv[q-a]; n2=suiv[q-a]
                if prec and n2 and prec[3]!=n2[3] and abs(s)>1.5:
                    want=0 if s>0 else 1
                    if n2[3]==want and prec[3]!=want: o=n2[:7]+(-1,)
                items.append((o,q)); continue
            prec=ordre(q); items.append((prec,q))
        items.sort(key=lambda x:(x[0],x[1]))
        s='';p=None
        for o,q in items:
            w=texte[t[q][0]:t[q][1]]
            if p is None: s=w
            else:
                po,pq=p; bloc=lambda o:(o[0],o[1],o[2],o[3]) if o[2]==0 and o[1]%2 else (o[0],o[1],o[2],o[4])
                if bloc(o)!=bloc(po): s+='\n\n'+w
                elif o[1]%2==0 or o[2]==1: s+=(sep(q) if pq==q-1 else ' ')+w
                else:
                    ligne=o[4:7]!=po[4:7]
                    if ligne and re.search(r'\w-$',s) and w[:1].islower(): s=s[:-1]+w
                    elif ligne and U[q][0]=='r' and U[q][4] and re.search(r"[.!?:;»]\W*$",s): s+='\n\n'+w
                    else: s+=' '+w
            p=(o,q)
        out.append(texte[der:t[a][0]]+s); der=t[z][1]
        info.append((a,z,[(REG[r][0][0],REG[r][-1][0],m) for r,m in rs],s))
    out.append(texte[der:])
    return ''.join(out),info,ote
def sac(s): return collections.Counter(LET.findall(s))
if __name__=='__main__':
    n=int(sys.argv[1]);sc=Scan(n);E=json.load(open(R0+f'v{n:02d}.json'))['entrees']
    for e in map(int,sys.argv[2:]):
        x,info,ote=refaire(sc,e,E[e]['corps'])
        d=sac(E[e]['corps']); d.subtract(sac(x)); d.subtract(sac(''.join(w for _,w in ote)))
        print('=====',n,e,E[e]['cle'],E[e]['titre'],'| lettres',{k:v for k,v in d.items() if v},'| ôtés:',' '.join(w for _,w in ote))
        for a,z,rs,s in info: print('---',a,z,rs);print(s)
