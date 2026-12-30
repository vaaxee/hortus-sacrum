"""Lignes pleine largeur prises à tort dans une bande à deux colonnes (fin de colonne trop longue)."""
import sys,pickle,statistics as st,collections
CL=sys.argv[1:]; sys.argv=['x']
from ref import *
out=[]
for f in CL:
    _,pg=pickle.load(open(f'res_{f}.pkl','rb'))
    S={}
    for n,i in sorted(pg):
        if n not in S: S[n]=Scan(n)
        sc=S[n]; mots,g,pl,inf,t=sc.page(i)
        for b in range(len(inf)):
            L=[collections.defaultdict(list),collections.defaultdict(list)]
            for k,p in enumerate(pl):
                if p and p[0]==b and kk(mots[k][0]): L[p[1]][p[2]].append(k)
            if not L[0] or not L[1]: continue
            x0=[min(mots[k][1] for k in v) for v in L[1].values()]; x1=[max(mots[k][3] for k in v) for v in L[0].values()]
            if len(x0)<3: continue
            mg=st.median_low(sorted(x0)[:max(3,len(x0)*2//3)]); md=st.median(sorted(x1)[len(x1)//3:])
            for li,v in sorted(L[1].items()):
                w=sorted(v,key=lambda k:mots[k][1]); y=(mots[w[0]][2]+mots[w[0]][4])/2
                for lj,u in L[0].items():
                    z=sorted(u,key=lambda k:mots[k][1]); y2=(mots[z[-1]][2]+mots[z[-1]][4])/2
                    ec=mots[w[0]][1]-mots[z[-1]][3]
                    if abs(y-y2)<16 and (li>=len(L[1])-3 or li<2) and (ec<33 or mots[w[0]][1]<mg-9 and ec<100):
                        out.append((n,i,b,len(L[1])-1-li,li,round(mg-mots[w[0]][1]),round(mots[w[0]][1]-mots[z[-1]][3]),' '.join(mots[k][0].strip() for k in z[-4:])+' | '+' '.join(mots[k][0].strip() for k in w[:4]),inf[b][3])); break
pickle.dump(out,open(f'larg_{"-".join(CL)}.pkl','wb')); print(len(out))
for o in out: print(*o)
