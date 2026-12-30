"""Refait l'ordre des passages mêlés. Sortie : corps nouveau, régions, mots ôtés (titres courants)."""
from mel import *
from fus import fusion,tranche,tranche2,abime,tess,kk,rat
LET=re.compile(r'[^\W\d_]')
def regions(sc,pages_):
    """régions (listes de bandes qui se suivent d'une page à l'autre), dans l'ordre du scan"""
    out=[]
    for i in pages_:
        mots,g,pl,inf,tete=sc.page(i); H=sc.P[i]['h']
        for b,(y0,y1,(x,y),_) in enumerate(inf):
            if lat(inf[b]) is None: continue
            avant=[k for k in range(len(mots)) if k not in tete and pl[k] is None and mots[k][4]<=y0+8 and cl(mots[k][0])]
            if out and out[-1][-1][0]==i-1 and out[-1][-1][2] and b==0 and not avant: r=out[-1]
            else: r=[]; out.append(r)
            sous=[k for k in range(len(mots)) if pl[k] is None and mots[k][2]>=y1-8 and cl(mots[k][0]) and k not in tete]
            fin=b==len(inf)-1 and (not sous or (min(mots[k][2] for k in sous)>.80*H and len(sous)<45))
            r.append((i,b,fin,lat(inf[b])))   # côté latin
    return out
from geom import egal,tranche3,fusion_geo,valeurs,CPT
from regles import DEC,DECR,net,connu,SIGNE
from fus import cl,lex
import pose; POSE=not os.environ.get('SANS_POSE')
PERD=[]; jour=[]; MAL=[]; RESTE=[]; HORS=[]; HOTE=[]; JOINT=[]; DOUBLE=[]; BLOCS=[]
def boite(sc,i,b,c):
    mots,g,pl,inf,_=sc.page(i); y0,y1,*_=inf[b]; ms=[mots[k] for k in range(len(mots)) if pl[k] and pl[k][:2]==(b,c)]
    return (max(0,min(m[1] for m in ms)-12) if c==0 else max(int(g)+5,min(m[1] for m in ms)-10)),y0-8
def lieu(sc,k,o,pl):
    if len(o)>8 and o[8]: return o[8]
    if o[2] is not None and pl[o[2]]:
        p=pl[o[2]]; m=sc.page(p[0])[0][p[1]]; return (p[0],m[1],m[2],m[3],m[4])
    if len(o)>6 and o[6]:
        x,y=boite(sc,*k); a=o[6]; return (k[0],x+a[0]//2,y+a[1]//2,x+(a[0]+a[2])//2,y+(a[1]+a[3])//2)
    return None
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
    VAL={}
    out=[];der=0;info=[];ote=[];del jour[:],MAL[:],RESTE[:]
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
        bl=[]
        for o,q in items:
            c=(o[0],o[1],o[2],o[3],o[4],o[5]) if o[1]%2 and o[2]==0 else (o[0],o[1],o[2],o[4],-1,-1)
            if not bl or bl[-1][0]!=c: bl.append([c,[],None])
            bl[-1][1].append((o,q))
        mot=lambda q: texte[t[q][0]:t[q][1]]
        for B in bl:
            c=B[0]
            if c[4]<0: continue
            i,b=c[4],c[5]; r=next(x for x in range(len(REG)) if (i,b) in [(y[0],y[1]) for y in REG[x]]); lat=next(y[3] for y in REG[r] if (y[0],y[1])==(i,b))
            T=tess(sc.n,(i,b,lat if c[3]==0 else 1-lat))
            B.append(lat if c[3]==0 else 1-lat)
            if T:
                if i not in VAL: VAL[i]=valeurs(sc,i,texte,t,pl)
                x0,y0=boite(sc,i,b,B[3]); B[2]=fusion_geo(sc,i,b,B[3],T,VAL[i],x0,y0,c[3]==0,tess(sc.n,(i,b,B[3]),'u',2/3))
                E_=collections.Counter(kk(o[k]) for o in B[2] for k in (1,3)); PERD.extend((sc.n,e,i,mot(q)) for _,q in B[1] if len(kk(mot(q)))>3 and not E_[kk(mot(q))] and lex(mot(q),c[3]==0))
        s='';prec=None
        for B in bl:
            c=B[0]; groupe=c[:4]; lg=c[3]==0
            if B[2] is None:
                HORS.append((sc.n,e,c[0],' '.join(mot(q) for _,q in B[1]),[(pl[q][0],)+tuple(sc.page(pl[q][0])[0][pl[q][1]][1:5]) if pl[q] else None for _,q in B[1]]))
                # mots de l'ancienne lecture pris dans la région des colonnes (déjà relue) ou dans le titre courant : ôtés
                cl_=''
                for _,q in B[1]:
                    if not pl[q]: cl_+='?'; continue
                    if U[q][0]=='p' and U[q][2]==99: cl_+='o'; continue
                    b_=sc.page(pl[q][0])[0][pl[q][1]]; y_=(b_[2]+b_[4])/2
                    cl_+='B' if any(v[0]-6<=y_<=v[1]+6 for v in sc.page(pl[q][0])[3]) else 'h' if b_[2]<.09*sc.P[pl[q][0]]['h'] else 'o'
                f_=list(cl_)
                for k in range(len(f_)):
                    if f_[k]=='?':
                        av=next((cl_[j] for j in range(k-1,-1,-1) if cl_[j]!='?'),None); ap=next((cl_[j] for j in range(k+1,len(cl_)) if cl_[j]!='?'),None)
                        if (av or ap or 'o')!='o' and (ap or av or 'o')!='o': f_[k]='b'
                HOTE.append((sc.n,e,c[0],[(mot(q),f_[k]) for k,(_,q) in enumerate(B[1])]))
                B[1]=[x for k,x in enumerate(B[1]) if f_[k] in 'o?']
                if not B[1]: continue
                mots_=[(mot(q),None if k==0 or B[1][k-1][1]!=q-1 else sep(q),False) for k,(o,q) in enumerate(B[1])]
            else:
                mots_=[]; X=B[2]; mal=abime(X,lg); tri=os.path.exists(f'{D}/x{sc.n:02d}/u{c[4]}_{c[5]}_{B[3]}.tsv')
                if mal: MAL.append((c[4],c[5],lg))
                for k,o in enumerate(X):
                    if o[0].startswith('reste') and not o[1]: continue
                    v,cla=tranche3(o,lg) if tri else tranche2(o,lg) if mal else tranche(o,X[k-1] if k else None,X[k+1] if k+1<len(X) else None,lg)
                    L=lieu(sc,(c[4],c[5],B[3]),o,pl); K=(sc.n,e)+tuple(L or ()); dk=DEC.get(K) or DEC.get(K+(v,))
                    if dk and (dk[2],dk[3]) in ((o[1],o[3]),('',o[3]),(o[1],''),(v,'')): v=dk[0]; cla='vu' if dk[1] else 'proposé'
                    if cla and cla!='sûr': jour.append((cla,c[4],c[5],'latin' if lg else 'français',o[1] if not o[0].startswith('ajout') else '',o[3],v,round(o[4]),' '.join(x[1] for x in X[max(0,k-4):k+5]),L))
                    if v: mots_.append([v,None,o[5],'doute' if cla=='doute' else 'reste' if o[0].startswith('reste') else 'ajout' if o[0].startswith('ajout') else 'sûr' if cla in('vu','sûr') or cla=='ajouté' or cla=='corrigé' and len(o)>7 and egal(v,o[7]) or o[4]>=75 and o[1] and cl(o[1])==cl(o[3]) else '',L])
                mots_=net(mots_,lg)
                for m in mots_:
                    d=DECR.get((sc.n,e)+tuple(m[4] or ())+(m[0],))
                    if d is not None: m[0]=d; m[3]='sûr'
                mots_=[m for m in mots_ if m[0]]
                for k in range(len(mots_)-1):      # mot rendu deux fois par deux lignes qui se touchent
                    m,m2=mots_[k],mots_[k+1]
                    if m[0][-1:] not in '.,;:!?' and 'doute' in (m[3],m2[3]) and len(cl(m[0]))>1 and cl(m[0])==cl(m2[0]) and cl(m[0]) not in ('nous','vous','sanctus','alleluia','saint','kyrie','amen'):
                        j=k if m[3]=='doute' else k+1; DOUBLE.append((sc.n,e,c[4],m[0],' '.join(x[0] for x in mots_[max(0,k-3):k+5]))); mots_[j]=['']+list(mots_[j][1:])
                mots_=[m for m in mots_ if m[0]]
                for k,m in enumerate(mots_):
                    sg=(k==0 or mots_[k-1][0].rstrip()[-1:] in '.:;!?»*,') and k+1<len(mots_) and mots_[k+1][0][:1].isupper() and SIGNE.match(m[0]) and m[4] and (sc.n,e)+tuple(m[4])+(m[0],) not in DECR
                    if sg or m[3] in('lig','doute') or m[3]!='sûr' and not connu(m[0],lg): RESTE.append((m[0],lg,c[4],m[4],m[3]+'|'+' '.join(x[0] for x in mots_[max(0,k-5):k+6])))
                if POSE: mots_=pose.dedoubler(sc.n,pose.tirer(sc.n,c[4],c[5],B[3],pose.ponctuer(sc.n,c[4],c[5],B[3],pose.corriger(sc.n,c[4],c[5],B[3],pose.inserer(sc.n,c[4],c[5],B[3],pose.poser(sc.n,c[4],c[5],B[3],mots_))))))
                BLOCS.append((sc.n,e,c[4],c[5],B[3],lg,[(m[0],m[4],m[3]) for m in mots_]))
                mots_=[m[:3] for m in mots_]
            for k,(w,sp,par) in enumerate(mots_):
                if not s: s=w
                elif k==0 and groupe!=prec: s+='\n\n'+w
                elif sp is not None: s+=sp+w
                elif re.search(r'[^\W\d_]-$',s) and w[:1].islower(): s=s[:-1]+w
                elif par and re.search(r"[.!?:;»]\W*$",s): s+='\n\n'+w
                else: s+=' '+w
                prec=groupe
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
        for x in jour: print(x)
