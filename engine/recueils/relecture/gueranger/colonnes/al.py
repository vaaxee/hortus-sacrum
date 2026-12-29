"""Aligne chaque lecture sur le scan : pour chaque mot de la lecture, (page, indice du mot) ou None."""
import sys,json,pickle,collections,bisect,difflib,os
from col import *
D=os.path.dirname(os.path.abspath(__file__))
R0='/home/user/hortus-g/data/recueils/gueranger/'
def sim(a,b): return a==b or (len(a)>3 and difflib.SequenceMatcher(None,a,b,autojunk=False).ratio()>.6)
def placer(w,r,sw,pris,i,j,bas,haut,seuil):
    av=next((r[k] for k in range(i-1,-1,-1) if r[k] is not None),bas); ap=next((r[k] for k in range(j,len(r)) if r[k] is not None),haut)
    rayon=1500 if seuil>2 else 250 if seuil==2 else 40
    lo=max(bas,min(av,ap)-rayon); hi=min(haut,max(av,ap)+rayon)
    if hi-lo>6000: lo=max(bas,av-1500); hi=min(haut,av+1500)
    B=[sw[k] if k not in pris and sw[k] else f'\0{k}' for k in range(lo,hi)]
    m=difflib.SequenceMatcher(None,w[i:j],B,autojunk=False).find_longest_match(0,j-i,0,len(B))
    if m.size<seuil or sum(len(x) for x in w[i+m.a:i+m.a+m.size])<(8 if seuil>1 else 2): return
    for t in range(m.size): r[i+m.a+t]=lo+m.b+t; pris.add(lo+m.b+t)
    if m.a>=seuil: placer(w,r,sw,pris,i,i+m.a,bas,haut,seuil)
    if j-(i+m.a+m.size)>=seuil: placer(w,r,sw,pris,i+m.a+m.size,j,bas,haut,seuil)


def aligner(n):
    p=f'{D}/x{n:02d}/al.pkl'
    if os.path.exists(p): return pickle.load(open(p,'rb'))
    P=pages(n)
    S=[(i,k,cl(m[0])) for i,pg in enumerate(P) for k,m in enumerate(m for l in pg['l'] for m in l['m'])]
    sw=[s[2] for s in S]
    K=3
    pos=collections.defaultdict(list)
    for i in range(len(sw)-K+1): pos[tuple(sw[i:i+K])].append(i)
    out={}
    for e_i,e in enumerate(json.load(open(R0+f'v{n:02d}.json'))['entrees']):
        toks=[(m.start(),m.end()) for m in re.finditer(r'\S+',e['corps'])]
        w=[cl(e['corps'][a:b]) for a,b in toks]
        g=collections.defaultdict(list)
        for i in range(len(w)-K+1): g[tuple(w[i:i+K])].append(i)
        anc=[(i[0],pos[k][0]) for k,i in g.items() if len(i)==1 and len(pos.get(k,()))==1 and sum(map(len,k))>8]
        anc.sort()
        if len(anc)<5: out[e_i]=(toks,[None]*len(w),0); continue
        # région : médiane des décalages, puis chaîne croissante
        ys=[y for _,y in anc]; med=sorted(ys)[len(ys)//2]; L=max(3000,len(w)*1.3)
        anc=[a for a in anc if abs(a[1]-med)<L]
        # LIS
        tails=[];idx=[];prev=[-1]*len(anc)
        for q,(x,y) in enumerate(anc):
            j=bisect.bisect_left(tails,y)
            if j==len(tails): tails.append(y); idx.append(q)
            else: tails[j]=y; idx[j]=q
            prev[q]=idx[j-1] if j else -1
        ch=[];q=idx[-1]
        while q!=-1: ch.append(anc[q]); q=prev[q]
        ch.reverse()
        r=[None]*len(w)
        for x,y in ch:
            for t in range(K): r[x+t]=y+t
        pts=[(-1,ch[0][1]-ch[0][0]-30)]+[(i,v) for i,v in enumerate(r) if v is not None]+[(len(w),ch[-1][1]+len(w)-ch[-1][0]+30)]
        for (a,ya),(b,yb) in zip(pts,pts[1:]):
            if b-a<=1: continue
            ya=max(ya,-1)
            if yb-ya-1<=0 or yb-ya>4000: continue
            A=w[a+1:b];B=sw[ya+1:yb]
            for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
                if tag=='equal':
                    for t in range(i2-i1): r[a+1+i1+t]=ya+1+j1+t
                elif tag=='replace':
                    if i2-i1==j2-j1:
                        for t in range(i2-i1): r[a+1+i1+t]=ya+1+j1+t
                    else:
                        # mots recollés ou recoupés : proportion des lettres
                        ca=[0];cb=[0]
                        for x in A[i1:i2]: ca.append(ca[-1]+max(1,len(x)))
                        for x in B[j1:j2]: cb.append(cb[-1]+max(1,len(x)))
                        if .5<ca[-1]/cb[-1]<2:
                            for t in range(i2-i1):
                                f=ca[t]/ca[-1]*cb[-1]
                                r[a+1+i1+t]=ya+1+j1+max(0,bisect.bisect_right(cb,f+.01)-1)
        # suites restées sans place : le recueil les a dans un autre ordre que le scan ; cherchées aux environs, sur des mots libres
        pris={v for v in r if v is not None}
        ok=[v for v in r if v is not None]; bas,haut=max(0,min(ok)-60),min(len(sw),max(ok)+60)
        for seuil in (3,2,1):
            i=0
            while i<len(r):
                if r[i] is not None: i+=1; continue
                j=i
                while j<len(r) and r[j] is None: j+=1
                if j-i>=seuil: placer(w,r,sw,pris,i,j,bas,haut,seuil)
                i=j
        # mots corrigés depuis : le mot libre du scan qui leur ressemble le plus, aux environs
        for q in range(len(r)):
            if r[q] is not None or len(w[q])<3: continue
            v=[x for x in (next((r[k] for k in range(q-1,-1,-1) if r[k] is not None),None),next((r[k] for k in range(q+1,len(r)) if r[k] is not None),None)) if x is not None]
            cand=sorted({k for x in v for k in range(max(bas,x-350),min(haut,x+350)) if k not in pris and len(sw[k])>1},key=lambda k:min(abs(k-x) for x in v))
            best=(.62,None)
            for k in cand:
                if abs(len(sw[k])-len(w[q]))>max(3,len(w[q])*.4): continue
                a=difflib.SequenceMatcher(None,w[q],sw[k],autojunk=False).ratio()-min(abs(k-x) for x in v)*.0006
                if a>best[0]: best=(a,k)
            if best[1] is not None: r[q]=best[1]; pris.add(best[1])
        out[e_i]=(toks,r,len(ch)*1.0/len(w))
    out['S']=S
    pickle.dump(out,open(p,'wb')); return out
if __name__=='__main__':
    n=int(sys.argv[1]); a=aligner(n); E=json.load(open(R0+f'v{n:02d}.json'))['entrees']
    for i,e in enumerate(E):
        t,r,q=a[i]; ok=[v for v in r if v is not None]
        print(n,i,e['cle'],'src' if e.get('source') else 'ocr',len(r),'sans place',round(100*(1-len(ok)/max(1,len(r))),1),'%','pages',(a['S'][min(ok)][0],a['S'][max(ok)][0]) if ok else None,round(q,2))
