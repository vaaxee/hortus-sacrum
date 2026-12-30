"""Pose dans les blocs les débuts de passage relus sur l'image (lettrines), puis les mots corrigés un à un (dec_M)."""
import json,os,re,difflib,unicodedata,collections
from fus import kk,cl,D
J=json.load(open(D+'/lcomp.json')); F=json.load(open(D+'/lfin.json')); L=collections.defaultdict(list); VUS=[]
for j,f in zip(J,F):
    if f.get('non') : continue
    V=L[(j['n'],j['i'],j['b'],j['c'])]
    if any(abs(j['l'][1]-o['l'][1])<25 for o,_ in V): continue
    V.append((j,f))
INS=collections.defaultdict(list); INSV=[]
if os.path.exists(D+'/ins.json'):
    for x in json.load(open(D+'/ins.json')): INS[(x[0],x[2],x[3],x[4])].append(x)
def inserer(n,i,b,c,M):
    for x in INS.get((n,i,b,c),[]):
        av,ws,ap=x[6],x[8],x[9]; y0=ws[0][4][2]
        # place : après « av », près de la même hauteur, avant « ap »
        best=None
        for k in range(len(M)+1):
            a=M[k-1][0] if k else None; s=0
            if av and a==av[-1]: s+=2
            if not av and k==0: s+=2
            for j,w in enumerate(ap[:3]):
                if k+j<len(M) and M[k+j][0]==w: s+=1
            q=M[k-1] if k else (M[0] if M else None)
            dy=abs(((q[4][2] if q and q[4] else y0))-y0)
            if s>=2 and dy<130 and (best is None or (s,-dy)>best[:2]): best=(s,-dy,k)
        if not best: INSV.append(x); continue
        k=best[2]; M[k:k]=[[w[0],None,False,'ins',tuple(w[4])] for w in ws]
    return M
import pickle
CORR=collections.defaultdict(list); JM=[]
def lire_M():
    if not os.path.exists(D+'/cas_M.pkl') or os.environ.get('SANS_M'): return
    S_,X_=pickle.load(open(D+'/cas_M.pkl','rb')); d={}
    for l in open(D+'/dec_M.txt'):
        l=l.rstrip('\n')
        if not l.strip() or l[0] in '#=': continue
        q,v=l.split(' ',1); av=ap=0
        while True:
            r=re.search(r' ([+-])(\d+)$',v)
            if not r: break
            if r[1]=='+': ap=int(r[2])
            else: av=int(r[2])
            v=v[:r.start()]
        d[int(q)]=(v,av,ap)
    for k,(x,p) in enumerate(S_): CORR[(x[0],x[2],x[3],x[4])].append((('S',k),x,p[0],0,0))
    for q,(v,av,ap) in sorted(d.items()):
        if v!='=': x=X_[q][0]; CORR[(x[0],x[2],x[3],x[4])].append((q,x,v,av,ap))
lire_M()
PC=collections.defaultdict(list); PV=[]
if os.path.exists(D+'/ponct.json') and not os.environ.get('SANS_P'):
    for r in json.load(open(D+'/ponct.json')): PC[tuple(r[:4])].append(r)
def ponctuer(n,i,b,c,M):
    for r in PC.get((n,i,b,c),[]):
        K=[m for m in M if m[0].split(" ")[-1]==r[4].split(" ")[-1] and m[4] and tuple(m[4])==tuple(r[5])]
        if not K: PV.append(r); continue
        K[0][0]=r[6]
    return [m for m in M if m[0]]
TC=collections.defaultdict(list)
if os.path.exists(D+'/tirets.json') and not os.environ.get('SANS_P'):
    for r in json.load(open(D+'/tirets.json')): TC[tuple(r[:4])].append(r)
def tirer(n,i,b,c,M):
    for r in TC.get((n,i,b,c),[]):
        for k,m in enumerate(M):
            if m[4] and tuple(m[4])==tuple(r[4]) and r[5].startswith(m[0]):
                z=k; t=m[0]
                while t!=r[5] and z+1<len(M) and len(t)<len(r[5]): z+=1; t+=' '+M[z][0]
                if t==r[5]: M[k:z+1]=[[r[6],m[1],m[2],'vu',m[4]]]; break
        else: PV.append(r)
    return M
DD={}
if os.path.exists(D+'/dbl.json') and not os.environ.get('SANS_P'):
    for n,a,x,b,y in json.load(open(D+'/dbl.json')): DD[(n,tuple(a or ()),x,tuple(b or ()),y)]=1
def dedoubler(n,M):
    k=0
    while k<len(M)-1:
        a,b=M[k],M[k+1]
        if DD.get((n,tuple(a[4] or ()),a[0],tuple(b[4] or ()),b[0])):
            p=re.search(r'[.,;:!? ]*$',b[0])[0]
            if ' ' in b[0].strip() and not re.match(r'\S+ [;:!?]$',b[0]): b[0]=b[0].split(' ',1)[1]
            else:
                if p and a[0][-1:].isalpha(): a[0]+=p
                del M[k+1]; continue
        k+=1
    return M
def corriger(n,i,b,c,M):
    for q,x,v,av,ap in CORR.get((n,i,b,c),[]):
        P=x[11]; bo=tuple(x[8]) if x[8] else None
        K=[k for k,m in enumerate(M) if P[0] in m[0] and (tuple(m[4]) if m[4] else None)==bo]
        if not K: JM.append((q,'absent',x[6],v)); continue
        best=None
        for a in K:
            z=a; ok=True
            for p in P[1:]:
                y=z+1
                while y<len(M) and p not in M[y][0] and M[y][3]=='ins': y+=1
                if y<len(M) and p in M[y][0]: z=y
                elif p in M[z][0]: pass
                else: ok=False; break
            if ok: best=(a,z); break
        if not best: JM.append((q,'coupé',x[6],v)); continue
        a,z=best; t0,t1=M[a][0],M[z][0]
        if v.startswith('::'): w=v[2:]
        else:
            v2='' if v=='-' else v
            pre=t0[:t0.find(P[0])]; f=t1.rfind(P[-1])+len(P[-1]); w=(pre+v2+t1[f:]).strip()
        a2=max(0,a-av); z2=min(len(M)-1,z+ap)
        JM.append((q,'fait',' '.join(m[0] for m in M[max(0,a2-3):a2])+' ['+' '.join(m[0] for m in M[a2:z2+1])+'] '+' '.join(m[0] for m in M[z2+1:z2+4]),w))
        M[a2:z2+1]=[[w,M[a][1],M[a2][2],'vu',M[a][4]]] if w else []
    return M
def rat(a,b): return difflib.SequenceMatcher(None,a,b,autojunk=False).ratio()
def j_(T): return ''.join(kk(w) for w in T)
def yc(m): return (m[4][2]+m[4][4])/2 if m[4] else None
def poser(n,i,b,c,M):
    for j,f in sorted(L.get((n,i,b,c),[]),key=lambda z:-z[0]['l'][1]):
        x0,y0,x1,y1=j['l']; T=[('Ant.' if w=='ANT.' else w) for w in f['T']]
        cur=[k for k,m in enumerate(M) if m[4] and y0-4<=yc(m)<=y1-2]
        if not cur: VUS.append((j['q'],0,'absent',' '.join(T),'')); continue
        t=j_(T); best=(-1,)
        for a in range(max(0,cur[0]-3),min(cur[0]+3,len(M))):
            for z in range(a+1,min(len(M),max(cur)+len(T)+4)+1):
                if z-a>len(T)*2+8: break
                m=[x[0] for x in M[a:z]]; s=j_(m); r=rat(t,s)
                # mêmes mots, ordre indifférent
                A=collections.Counter(kk(w) for w in T); B=collections.Counter(kk(w) for w in m); r2=2*sum(len(k)*v for k,v in (A&B).items())/max(1,len(t)+len(s))
                r=max(r,r2)+(.02 if a==cur[0] else 0)
                # ne pas avaler un mot connu de la suite
                if r>best[0]+1e-9: best=(r,a,z)
        r,a,z=best
        # avaler les débris de la même ligne juste avant
        while a>0 and M[a-1][4] and y0-4<=yc(M[a-1])<=y1-2: a-=1
        while z<len(M) and M[z][4] and y0-4<=yc(M[z])<=y1-6 and z-1 in cur and (kk(M[z][0]) in t): z+=1
        av=[m[0] for m in M[a:z]]
        if T[-1].endswith('-') and re.search(r'\w-$',T[-1]):
            st=kk(T[-1]); q=[w for w in av[-2:] if kk(w).startswith(st) and len(kk(w))>len(st)]
            if q: T=T[:-1]+[q[-1]]
            elif z<len(M) and kk(M[z][0]).startswith(st): T=T[:-1]
        elif z<len(M) and len(kk(T[-1]))>2 and kk(M[z][0])==kk(T[-1]) : z+=1
        if z<len(M) and len(kk(M[z][0]))>2 and kk(T[-1])!=kk(M[z][0]) and kk(T[-1]).endswith(kk(M[z][0])): z+=1
        VUS.append((j['q'],round(r,3),(n,i),' '.join(T),' '.join(av)+' >> '+' '.join(m[0] for m in M[z:z+4])+' << '+' '.join(m[0] for m in M[max(0,a-3):a])))
        ref=M[a]; neuf=[]
        for k,w in enumerate(T):
            p=next((m for m in M[a:z] if m[0] and kk(m[0])==kk(w)),None) or ref
            neuf.append([w,None,False,'vu',p[4] or ref[4]])
        if a and re.search(r'[.!?;:»]\W*$',M[a-1][0]) : neuf[0][2]=True
        neuf[0][2]=neuf[0][2] or ref[2]
        M[a:z]=neuf
    return M
