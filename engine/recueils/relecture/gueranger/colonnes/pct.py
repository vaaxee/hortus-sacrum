"""Ponctuation finale : ce que disent les lectures ×2 et ×3 à la même place -> pct_<cle>.json"""
import sys,pickle,json,re
CL=sys.argv[1:]; sys.argv=['x']
from ref import *
F=re.compile(r"[.,;:!?]*$"); out=[]; tot=0
def fin(s): 
    s=s.strip("«»”“\"'’)*]"); return F.search(s)[0]
SC={}
for f in CL:
    for n,e,i,b,c,lg,M in pickle.load(open(f'blocs_{f}.pkl','rb')):
        if n not in SC: SC[n]=Scan(n)
        T=tess(n,(i,b,c)) or []; U=tess(n,(i,b,c),'u',2/3) or []
        if not T or not U: continue
        x0,y0=boite(SC[n],i,b,c)
        def I(L):
            d=collections.defaultdict(list)
            for w in L:
                a=w[3]; d[kk(w[0])].append((x0+a[0]/2,y0+a[1]/2,w[0]))
            return d
        t,u=I(T),I(U)
        for q,m in enumerate(M):
            if not m[1]: continue
            k=kk(m[0]); 
            if not k: continue
            g=lambda d:[w[2] for w in d.get(k,[]) if abs(w[0]-m[1][1])<25 and abs(w[1]-m[1][2])<18]
            a,z=g(t),g(u); tot+=1
            if not a or not z: 
                nx=M[q+1][0][:1] if q+1<len(M) else ''
                if fin(m[0])=='.' and nx.islower(): out.append((n,e,i,b,c,lg,q,m[0],None,None,m[1],[y[0] for y in M[max(0,q-3):q+4]]))
                continue
            p,r,s=fin(m[0]),fin(a[0]),fin(z[0]); nx=M[q+1][0][:1] if q+1<len(M) else ''
            if (r!=p and s!=p) or (p=='.' and nx.islower() and len(k)>3 and (r!=p or s!=p)): out.append((n,e,i,b,c,lg,q,m[0],a[0],z[0],m[1],[y[0] for y in M[max(0,q-3):q+4]]))
json.dump(out,open('pct_%s.json'%'_'.join(CL),'w'),ensure_ascii=False)
print(CL,tot,len(out),collections.Counter((fin(o[7]),fin(o[8]) if o[8] else None,fin(o[9]) if o[9] else None) for o in out).most_common(14))
