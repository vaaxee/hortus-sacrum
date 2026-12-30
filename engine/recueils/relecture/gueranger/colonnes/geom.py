"""Fusion par la place dans la page : chaque mot de la lecture neuve est apparié aux mots du scan qu'il recouvre.
Le mot du scan porte la forme du recueil (déjà corrigée) quand elle lui répond."""
from fus import *
import collections
SIG=re.compile(r"^[*†]$|^[VR]/|[℣℟]")
CPT=collections.Counter(); DES=[]
def valeurs(sc,i,texte,t,pl):
    """mot k de la page -> (forme, q) ; le mot suivant coupé en fin de ligne est joint"""
    mots,g,w,inf,_=sc.page(i); V={}
    col=collections.defaultdict(list)
    for k,z in enumerate(w):
        if z: col[z[:2]].append((z[2],z[3],k))
    suiv={}
    for v in col.values():
        v.sort()
        for a,b in zip(v,v[1:]): suiv[a[2]]=(b[2],a[0]!=b[0])
    Q=collections.defaultdict(list)
    for q,p in enumerate(pl):
        if p and p[0]==i: Q[p[1]].append(q)
    pris=set(); prec={b[0]:a for a,b in suiv.items() if b[1]}
    # la forme du recueil couvre les deux moitiés, mais n'est rattachée qu'à la seconde
    for k,a in prec.items():
        qs=Q.get(k,[]); d=mots[a][0].strip()
        if len(qs)!=1 or d[-1:] not in '-­—=~' or not cl(d): continue
        r=texte[t[qs[0]][0]:t[qs[0]][1]]; j=cl(d)+cl(mots[k][0])
        if len(cl(r))>len(cl(mots[k][0]))+.6*len(cl(d)) and rat(cl(r),j)>=.75:
            qa=Q.get(a,[])
            if qa and qa!=qs and rat(cl(texte[t[qa[0]][0]:t[qa[0]][1]]),j)>=.75: continue
            V[a]=(r,qs[0],k); pris|={a,k}
    for k in range(len(mots)):
        if k in pris: continue
        d=mots[k][0].strip(); s=suiv.get(k); f=lambda q: texte[t[q][0]:t[q][1]]
        qs=Q.get(k,[]); 
        if len(qs)==1:
            r=f(qs[0]); c=cl(r); cd=cl(d)
            if s and s[1] and d[-1:] in '-­—=~' and len(cl(mots[s[0]][0])) and c and rat(c,cd+cl(mots[s[0]][0]))>=.75 and len(c)>len(cd)+.5*len(cl(mots[s[0]][0])):
                V[k]=(r,qs[0],s[0]); pris.add(s[0]); continue
            if c and cd and len(c)>len(cd)+1 and k+1<len(mots) and rat(c,cd+cl(mots[k+1][0]))>rat(c,cd)+.05 and rat(c,cd+cl(mots[k+1][0]))>.8 and suiv.get(k,(None,))[0]!=k+1:
                V[k]=(d,None,None); CPT['collé d’une colonne à l’autre']+=1; continue
            if cd and c and rat(c,cd)<.4 and min(len(c),len(cd))>2: V[k]=(d,None,None); continue
            V[k]=(r,qs[0],None)
        elif qs:
            r=' '.join(map(f,qs)); V[k]=(r if rat(cl(r),cl(d))>.6 else d,qs[0],None)
        else: V[k]=(d,None,None)
    return V
def fusion_geo(sc,i,b,c,T0,V,x0,y0,la,U0=None,remis=False):
    mots,g,w,inf,tete=sc.page(i)
    K=[k for k in range(len(mots)) if w[k] and w[k][:2]==(b,c) and k in V]; K.sort(key=lambda k:w[k][2:4])
    boxs=[]   # (n, partie, x0,y0,x1,y1)
    for n,o in enumerate(T0):
        for p,a in enumerate([o[3]]+list(o[4] if len(o)>4 else [])): boxs.append((n,p,x0+a[0]/2,y0+a[1]/2,x0+(a[0]+a[2])/2,y0+(a[1]+a[3])/2))
    rec={}; lien=collections.defaultdict(list); inv=collections.defaultdict(list)
    hm=sorted(mots[k][4]-mots[k][2] for k in K)[len(K)//2] if K else 40
    for k in K:
        _,X0,Y0,X1,Y1=mots[k][:5]; best=[]
        if Y1-Y0>1.45*hm: Y1=Y0+1.05*hm    # lettrine : le mot est sur la première ligne
        for n,p,a,bb,cc,d in boxs:
            v=min(d,Y1)-max(bb,Y0); h=min(cc,X1)-max(a,X0)
            if v>.45*min(d-bb,Y1-Y0) and h>.5*min(cc-a,X1-X0): best.append((n,h))
        for n,h in best: lien[n].append(k); inv[k].append(n); rec[n,k]=rec.get((n,k),0)+h
    J=[tuple(mots[V[k][2]][1:5])+(cl(V[k][0]),) for k in K if V[k][2] is not None]; moitie=set()
    for n,p,a,bb,cc,d in boxs:
        if p==0 and not lien.get(n) and len(T0[n])<5 and any(min(d,Y1)-max(bb,Y0)>.45*min(d-bb,Y1-Y0) and min(cc,X1)-max(a,X0)>.5*min(cc-a,X1-X0) for X0,Y0,X1,Y1,j_ in J if cl(T0[n][0]) and rat(j_[-len(cl(T0[n][0])):],cl(T0[n][0]))>=.7 and (len(cl(T0[n][0]))>1 or abs(X0-a)<8)): moitie.add(n)
    # un groupe ne réunit que des mots qui se suivent
    for n in list(lien): lien[n]=[k for k in lien[n]]
    for k in list(inv):
        ns=sorted(set(inv[k]))
        if any(b_-a_>1 for a_,b_ in zip(ns,ns[1:])):
            m=max(ns,key=lambda z:rec[z,k]); R=[m]
            for z in ns:
                if z>m and z==R[-1]+1: R.append(z)
            for z in ns[::-1]:
                if z==R[0]-1: R.insert(0,z)
            for z in ns:
                if z not in R: lien[z]=[x for x in lien[z] if x!=k]
            inv[k]=R; CPT['groupe coupé']+=1
    # ordre : celui des lignes du scan quand le mot y répond
    cle={}; pr=(-1,-1,0)
    for n in range(len(T0)):
        ks=lien.get(n)
        if ks: pr=tuple(w[min(ks,key=lambda k:w[k][2:4])][2:4])+(0,)
        else: pr=pr[:2]+(pr[2]+1,)
        cle[n]=pr
    if not remis:
        O=[];z=0
        while z<len(T0):
            f=z
            while f<len(T0) and cle[f][0]==cle[z][0]: f+=1
            O+=sorted(range(z,f),key=lambda n:cle[n]); z=f
        if O!=list(range(len(T0))): CPT['ligne remise en ordre']+=1; return fusion_geo(sc,i,b,c,[T0[n] for n in O],V,x0,y0,la,U0,True)
    av=[n for n in range(len(T0)) if lien.get(n)]
    for n,m_ in zip(av,av[1:]):
        if cle[n]>cle[m_]: DES.append((sc.n,i,b,c,T0[n][0],cle[n],T0[m_][0],cle[m_],T0[n][3],T0[m_][3]))
    out=[]; fait=set(); vus={}
    def emettre(S,v,q,W,ns,ks):
        n=ns[0]; o=T0[n]; cf=min(T0[z][1] for z in ns); L=(i,)+tuple(mots[ks[0]][1:5]) if ks else None
        out.append([S,v,q,W,cf,o[2],o[3],'',L,[a for z in ns for a in [T0[z][3]]+list(T0[z][4] if len(T0[z])>4 else [])]])
        for z in ns: vus[z]=len(out)-1
    for n,o in enumerate(T0):
        if n in fait or n in moitie: continue
        ks=[]; ns=[n]; pile=[n]
        while pile:
            z=pile.pop()
            for k in lien.get(z,[]):
                if k in ks: continue
                ks.append(k)
                for y in inv[k]:
                    if y not in ns: ns.append(y); pile.append(y)
        ks.sort(key=lambda k:w[k][2:4]); ns.sort(); fait|=set(ns)
        W=' '.join(T0[z][0] for z in ns)
        # les parties d'un mot coupé
        f=[]; q=None; saut=set()
        for z,k in enumerate(ks):
            if k in saut: continue
            v,qq,s=V[k]; q=qq if q is None else q
            if s is not None: saut.add(s)
            if f and re.search(r'[^\W\d_][-­—=~]$',f[-1]) and w[ks[z-1]][2]!=w[k][2]: f[-1]=f[-1][:-1]+v
            else: f.append(v)
        f=[x for x in f if x]; v=' '.join(f)
        if not cl(v):
            for z in ns: emettre('ajout' if lex(T0[z][0],la) else 'ajout?','',None,T0[z][0],[z],ks)
            continue
        a,bb=[lex(x,la) for x in f if cl(x)],[lex(T0[z][0],la) for z in ns]
        if kk(v)==kk(W) or cl(v)==cl(W):
            if ' ' in v and ' ' not in W and all(bb) and cl(v)==cl(W): emettre('colle',v,q,W,ns,ks)
            elif len(f)==len(ns) or cl(v)!=cl(W): emettre('=',v,q,W,ns,ks)
            elif all(bb) : emettre('=' if v==W else 'colle',v,q,W,ns,ks)
            else: emettre('=',v,q,W,ns,ks)
        elif len(f)==1 and len(ns)==1: emettre(('deux' if all(bb) else '=') if all(a) else 'corr' if all(bb) else 'ni',v,q,W,ns,ks)
        elif len(f)>=len(ns): emettre('=' if all(a) or not all(bb) else 'corr',v,q,W,ns,ks)
        else: emettre('colle' if all(bb) and rat(kk(v),kk(W))>.8 else '=' if all(a) else 'ni',v,q,W,ns,ks)
    # mots du scan que la lecture neuve n'a pas vus
    joints={V[k][2] for k in V if V[k][2] is not None}
    ins=collections.defaultdict(list)
    for z,k in enumerate(K):
        if k in inv or k in joints or not V[k][0]: continue
        y=-1
        for p in K[z-1::-1] if z else []:
            if p in inv:
                y=next((vus[n] for n in vus if n in inv[p] or any(m in inv[p] for m in [n])),None)
                if y is None: continue
                break
        else: y=-1
        v,q,_=V[k]; ins[y if y is not None else -1].append(['reste' if lex(v,la) else 'reste?',v,q,'',0,False,None,'',(i,)+tuple(mots[k][1:5])]); CPT['reste']+=1
    fin=ins.get(-1,[])[:]
    for y,o in enumerate(out):
        fin.append(o)
        for z in ins.get(y,[]):
            p=fin[-1]; w0=(p[1] or p[3]).strip()
            if not cl(z[1]) and not SIG.search(z[1]) and (not re.fullmatch(r'[;:!?»«—–.,]',z[1]) or w0[-1:] in '.,;:!?»' and z[1]!='»' and z[1]!='—'): continue
            if cl(z[1]) and cl(z[1])==cl(p[3] or p[1]): continue
            fin.append(z)
    # mot coupé rendu entier par le recueil : la seconde moitié, lue à la ligne suivante, est la même
    z=0
    while z+1<len(fin):
        o,p=fin[z],fin[z+1]
        if o[0].startswith('reste') and cl(o[1]) and cl(o[1])==cl(p[1]) and len(p)>9 and len(p[9])>1: del fin[z]; CPT['seconde moitié']+=1; continue
        if p[0]=='ajout?' and len(cl(p[3]))<2 and z+2<len(fin) and re.search('[-—=~]$',o[3].strip()) and rat(cl(o[1]),cl(o[3])+cl(fin[z+2][3]))>=.8 and len(cl(o[1]))>len(cl(o[3])): del fin[z+1]; p=fin[z+1]
        a,b,j=cl(o[1]),cl(o[3]),cl(p[3] or p[1])
        if b and j and len(a)>len(b) and len(a)-len(b)<=len(j)+1 and rat(a,b+j)>=.8 and (cl(p[1]) in('',a) or rat(cl(p[1]),j)>=.7): fin[z][3]=o[3].rstrip('-—=~ ')+p[3]; del fin[z+1]; CPT['seconde moitié']+=1
        elif re.search('[-—=~]$',o[3].strip()) and not cl(o[1]) and cl(p[1]) and len(cl(p[1]))>len(j) and rat(cl(p[1]),b+j)>=.8: del fin[z]; CPT['seconde moitié']+=1
        z+=1
    if U0 is not None: tierce(fin,U0,x0,y0)
    return fin

def tierce(fin,U0,x0,y0):
    """troisième lecture (image agrandie autrement) : o[7] = ce qu'elle porte à la même place"""
    B=[]
    for n,o in enumerate(U0):
        for a in [o[3]]+list(o[4] if len(o)>4 else []): B.append((n,x0+a[0]/2,y0+a[1]/2,x0+(a[0]+a[2])/2,y0+(a[1]+a[3])/2))
    for o in fin:
        P=[(x0+a[0]/2,y0+a[1]/2,x0+(a[0]+a[2])/2,y0+(a[1]+a[3])/2) for a in o[9]] if len(o)>9 else [o[8][1:]] if o[8] else []
        ns=[]
        for X0,Y0,X1,Y1 in P:
            for n,a,b,c,d in B:
                if min(d,Y1)-max(b,Y0)>.45*min(d-b,Y1-Y0) and min(c,X1)-max(a,X0)>.5*min(c-a,X1-X0) and n not in ns: ns.append(n)
        o[7]=' '.join(U0[n][0] for n in sorted(ns))
def egal(a,b): return bool(cl(a)) and (cl(a)==cl(b) or kk(a)==kk(b))
def fin_ponct(x):
    m=re.search(r'\s*([.,;:!?])[»)]*$',x); return m and m.group(1)
def tranche3(o,la):
    r,c=tranche3_(o,la); a,b=fin_ponct(o[3]),fin_ponct(o[7])
    if r and cl(r) and a and a==b and re.search(r'\w$',r): r+=(' ' if a in ';:!?' else '')+a
    return r,c
VER=re.compile(r"^[^\w]*[fyYÿÝV^j1]{1,2}[.,]?$")
def tranche3_(o,la):
    a,b,c=(x.strip() for x in (o[1],o[3],o[7]))
    if a not in('V.','I.') and re.fullmatch(r'[yYÿÝ]\s*[.,]?',b or c) and (not a or VER.match(a) or re.fullmatch(r"[^a-zà-ÿ]{0,3}[.,]",a)) and (b[-1:] in '.,' or c[-1:] in '.,') and (la or a!='y'): return 'V/.','sûr'
    if not la and {a,b,c}&{'Il'} and {a,b,c}<={'Il','II','1l','11','ll','I1','1I',''}: return 'Il','sûr'
    if not la and {a,b,c}&{'il'} and {a,b,c}<={'il','ii','1l','11','ll','i1','1i',''}: return 'il','sûr'
    k,v,q,w,cf=o[:5]; u=o[7]
    if la: w,u=(' '.join(lig(y) if not lex(y,la) and lex(lig(y),la) else y for y in x.split()) for x in (w,u))
    L=lambda x: bool(cl(x)) and all(lex(y,la) for y in x.split() if cl(y))
    if not cl(v) and v and not w: return v,None
    if SIG.search(v): return v,None
    if v and w:
        if egal(v,w):
            nb=lambda x: sum(1 for y in x.split() if cl(y))
            if nb(v)>nb(w) and cl(v)==cl(w) and L(w) or nb(w)>nb(v) and L(w) and not L(v): return w,'séparé'
            if cl(v)!=cl(w) and not L(v) and L(w): return w,'corrigé'
            return v,'sûr'
        if la and ae(v)==ae(w) and (re.search('[æœ]',v) and L(v) or not L(w) and re.search('[æœ]|ae',v)): return v,'sûr'
        if la and L(v) and re.search('(æ|ae)[^a-z]*$',v) and cl(v)[:-1]==cl(w): return v,'sûr'
        if egal(v,u): return (v,'sûr') if L(v) or not L(w) else (w,'doute')
        if egal(w,u) and L(v) and max(len(cl(v)),len(cl(w)))<3: return v,'doute'
        if egal(w,u): return (w,'corrigé') if L(w) or not L(v) else (v,'doute')
        if L(v)!=L(w):
            r=rat(kk(v),kk(w)); a,b=(v,w) if L(v) else (w,v)
            return a,('sûr' if L(v) and (r>=.5 or cf<60) else 'doute' if r<.6 else 'corrigé')
        if L(v) and cf<55: return v,'sûr'
        return v,'doute'
    if w:
        if egal(w,u): return (w,'ajouté') if L(w) else (w,'doute')
        if len(cl(w))<2 or not L(w) and cf<60 : return '','ôté'
        return (w,'doute') if L(w) and cf>=50 or cf>=75 else ('','ôté')
    if egal(v,u): return v,'sûr'
    if u and L(u) and not L(v) and rat(kk(u),kk(v))>=.5: return u,'corrigé'
    if o[0]=='reste' and L(v) and (len(cl(v))>1 or cl(v) in ('aoy' if not la else 'aeo')) and not w and not u: return v,'doute'
    if len(cl(v))<3 or not L(v): return ('','ôté') if len(cl(v))<4 else ('','doute')
    return v,'doute'
