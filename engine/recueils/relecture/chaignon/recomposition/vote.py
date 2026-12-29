from rb import *
W=re.compile(r'\w')
def flux(L):
    """liste de (jeton, fin_de_ligne_coupée, page_idx_ligne)"""
    o=[]
    for li,s in enumerate(L):
        s=s.replace('|',' ').replace('_',' ').replace('=','—') if True else s
        t=toks(s)
        o+= [(x,li) for x in t]
    return o
def soude(L,fin=None):
    """recolle les mots coupés entre lignes d'une même page"""
    L=[l.strip() for l in L];
    for i in range(len(L)-1):
        if fin and difflib.SequenceMatcher(None,L[i],fin).ratio()>0.7: continue
        if re.search(r'\w[-­¬]\s*$',L[i]) and L[i+1]:
            a=re.sub(r'[-­¬]\s*$','',L[i]);m=re.match(r'^\W*(\S+)\s*(.*)$',L[i+1])
            if not m: continue
            a0=a.rsplit(' ',1);
            c=colle(a0[-1],m[1]);L[i]=(a0[0]+' ' if len(a0)>1 else '')+c;L[i+1]=m[2]
    return L
def key(x): return x
def spans(a,b):
    """pour chaque jeton de a, la portion correspondante de b (blocs) ; renvoie liste de (i1,i2,j1,j2,egal)"""
    return difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes()
def marge(lig):
    # marge gauche : droite robuste (l'image penche), puis retrait de chaque ligne
    for k in 'cn':
        g=[l for l in lig if l['k']==k]
        if len(g)<3:
            for l in g: l['r']=l['x']-min(m['x'] for m in g)
            continue
        best=None
        for sl in [i/500 for i in range(-14,15)]:
            r=[l['x']-sl*l['y'] for l in g]
            for b in sorted(set(r)):
                n=sum(abs(x-b)<=6 for x in r)
                if best is None or n>best[0]: best=(n,sl,b)
        for l in g: l['r']=l['x']-best[1]*l['y']-best[2]
def sansfolio(L):
    while L and sum(ch.isalpha() for x in L[0] for ch in x[4])<5 and len(L[0])<6: L=L[1:]
    return L
def page(t,p):
    f=f'{t}-{p:03d}.tsv'
    A=lignesT('t/'+f);cp,nt,_=tri(A,1.0,f'{t}-{p}')
    B=sorted(lignesT('t2/'+f),key=lambda w:st.median(x[1] for x in w));C=lignesC(t,p)
    # lignes, avec retrait
    lig=[]
    for k,grp in (('c',cp),('n',nt)):
        for x in grp:
            w=[y for y in x[5] if re.search(r'\w|[«»—]',y[4])]
            if not w: continue
            lig.append(dict(k=k,x=min(y[0] for y in w),x1=max(y[2] for y in w),y=x[1],h=x[3],s=' '.join(y[4] for y in x[5]),w=x[5]))
    marge(lig)
    B=sansfolio(B);C=sansfolio(C)
    q=[l['s'].strip() for l in lig if l['k']=='c'];fin=q[-1] if q and len(q)<len(lig) and len(q[-1])>12 else None
    sa=soude([l['s'] for l in lig],fin);sb=soude([' '.join(x[4] for x in w) for w in B],fin);sc=soude([' '.join(x[4] for x in w) for w in C],fin)
    fa,fb,fc=flux(sa),flux(sb),flux(sc)
    ta,tb,tc=[x[0] for x in fa],[x[0] for x in fb],[x[0] for x in fc]
    return lig,fa,ta,tb,tc
def fus(ta,tb,tc):
    """vote : renvoie des segments (i1,i2,texteA,texteB,texteC)"""
    ob,oc=spans(ta,tb),spans(ta,tc)
    # frontières où A est en accord avec B et C
    def acc(o,n):
        m=[None]*n
        for op,i1,i2,j1,j2 in o:
            if op=='equal':
                for k in range(i2-i1): m[i1+k]=j1+k
        return m
    mb,mc=acc(ob,len(ta)),acc(oc,len(ta))
    seg=[];i=0;pb=pc=0;n=len(ta)
    while i<=n:
        # prochain jeton ancré dans les deux
        j=i
        while j<n and (mb[j] is None or mc[j] is None): j+=1
        eb=mb[j] if j<n else len(tb); ec=mc[j] if j<n else len(tc)
        if j>i or eb>pb or ec>pc: seg.append((i,j,ta[i:j],tb[pb:eb],tc[pc:ec]))
        if j>=n: break
        pb,pc=eb+1,ec+1;i=j+1
    return seg
if __name__=='__main__':
    lig,fa,ta,tb,tc=page(int(sys.argv[1]),int(sys.argv[2]))
    for s in fus(ta,tb,tc): print(ta[max(0,s[0]-2):s[0]],'|',*[' '.join(x) for x in s[2:]],sep=' | ')
    print([ (l['r'],l['k'],l['h']) for l in lig])
