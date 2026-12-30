"""Second filet : une bascule de langue sans ponctuation, à côté d'un débris (coupure, lettre isolée, signe)."""
import json,re,glob
from reste import ln
F=json.load(open('final.json')); done={(x[0],x[1]) for x in F}
DEB=re.compile(r"\w- (?!t-)|(?<![\w'’.])[b-df-hj-np-wzB-DF-HJ-KPQS-UWZ1-9] (?=\w)|[|^~\\_•■*]{1}\w|\b\w+[|^~\\_•■]")
R=[]
def go(n,e,y,sg,t):
    W=[(m.start(),m.end(),ln(m[0])) for m in re.finditer(r"[^\W\d_]+",y)]
    W=[w for w in W if w[2] in('L','F') and not any(a<=w[0]<b for _,a,b in sg)]
    last=-999
    for u,v in zip(W,W[1:]):
        if u[2]!=v[2] and v[0]-u[1]<45 and not re.search(r'[.:;!?»«(\n]',y[u[1]:v[0]]) and u[0]-last>150:
            c=y[max(0,u[0]-60):v[1]+60]
            if len(DEB.findall(c))>=2: R.append((n,e,t,c.replace('\n','⏎'))); last=u[0]
for n,e,c,t,y,sg in F: go(n,e,y,sg,'R')
for f in sorted(glob.glob('/home/user/hortus-g/data/recueils/gueranger/v*.json')):
    n=int(re.search(r'v(\d+)',f)[1])
    for e,x in enumerate(json.load(open(f))['entrees']):
        if (n,e) not in done and not x.get('source'): go(n,e,x['corps'],[],'N')
print(len(R),sum(r[2]=='N' for r in R))
for r in R: print(*r[:3],r[3])
