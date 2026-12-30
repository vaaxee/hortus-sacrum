"""Mots lus à la même place par les lectures ×2 et ×3 et absents du texte refait -> omis_<cle>.json"""
import sys,pickle,json,difflib,re
CL=sys.argv[1:]; sys.argv=['x']
from ref import *; from regles import connu
SC={}
def r_(a,b): return difflib.SequenceMatcher(None,a,b,autojunk=False).ratio()
for f in CL:
    out=[]
    for n,e,i,b,c,lg,M in pickle.load(open(f'blocs_{f}.pkl','rb')):
        if n not in SC: SC[n]=Scan(n)
        T=tess(n,(i,b,c)) or []; U=tess(n,(i,b,c),'u',2/3) or []
        if not U and not T: continue
        x0,y0=boite(SC[n],i,b,c)
        def pg(w): a=w[3]; return (x0+a[0]/2,y0+a[1]/2,x0+(a[0]+a[2])/2,y0+(a[1]+a[3])/2)
        A=U or T; B=T if U else []
        TB=[(kk(w[0]),pg(w)) for w in B]; MB=[(kk(m[0]),m[1]) for m in M]
        dj=[(kk(m[0]),m) for m in SC[n].page(i)[0]]
        prev=None; pos=[]
        for w in A:
            k=kk(w[0]); 
            if not k: continue
            bx=pg(w); yc=(bx[1]+bx[3])/2; xc=(bx[0]+bx[2])/2; best=None
            for q,(s,o) in enumerate(MB):
                if not o or not s: continue
                dy=yc-(o[2]+o[4])/2; h=o[4]-o[2]
                if -30<dy<30 or (h>60 and o[2]-8<yc<o[4]+8):
                    v=r_(k,s)+(1 if k in s or s in k and len(s)>2 else 0)-abs(xc-(o[1]+o[3])/2)/400
                elif 0<dy<75 and len(k)>1 and s.endswith(k): v=1
                elif 0<dy<75 and len(k)>2 and k in s: v=.8
                else: continue
                if v>.5 and (best is None or v>best[0]): best=(v,q)
            if best: prev=best[1]; continue
            ag=0
            for s,o in TB:
                if abs((o[1]+o[3])/2-yc)<22 and abs((o[0]+o[2])/2-xc)<60 and (r_(s,k)>.7): ag=1
            for s,m in dj:
                if abs((m[2]+m[4])/2-yc)<22 and abs((m[1]+m[3])/2-xc)<60 and r_(s,k)>.7: ag+=1
            cv=0
            for s,o in MB:
                if o and abs((o[2]+o[4])/2-yc)<24 and s: cv=max(cv,(min(o[3],bx[2])-max(o[1],bx[0]))/max(1,bx[2]-bx[0]))
            pos.append((prev,w[0],round(w[1]),(ag,round(cv,2)),connu(w[0],lg),[i]+[round(z) for z in bx]))
        G=[]
        for p in pos:
            if G and G[-1][0]==p[0]: G[-1][1].append(p[1:])
            else: G.append([p[0],[p[1:]]])
        for p,ws in G:
            if not any(z[2][0] and (z[3] or len(kk(z[0]))>2) or z[3] and z[1]>70 for z in ws): continue
            q=-1 if p is None else p
            out.append((n,e,i,b,c,lg,q,[m[0] for m in M[max(0,q-4):q+1]],ws,[m[0] for m in M[q+1:q+5]]))
    json.dump(out,open(f'omis_{f}.json','w'),ensure_ascii=False); print(f,len(out),flush=True)
