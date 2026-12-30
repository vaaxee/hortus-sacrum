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
        k=best[2]; M[k:k]=[[w[0],None,False,'vu',tuple(w[4])] for w in ws]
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
