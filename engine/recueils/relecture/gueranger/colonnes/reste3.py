"""Troisième filet : alinéa coupé au milieu d'une phrase, au voisinage de latin, hors des régions relues."""
import json,re,glob
from reste import ln
F=json.load(open('final.json')); done={(x[0],x[1]) for x in F}
R=[]
def go(n,e,y,sg,t):
    pos=0; P=[]
    for p in y.split('\n\n'): P.append((pos,p)); pos+=len(p)+2
    for (a,p),(b,q) in zip(P,P[1:]):
        z=a+len(p)
        if any(u<=z<v and u<=b<v for _,u,v in sg): continue
        if not p.strip() or not q.strip(): continue
        fin=not re.search(r"[.!?:;»*)\]…,’'\"0-9]\s*$",p) and p.strip()[-1].islower() or p.rstrip().endswith('-')
        deb=q.lstrip()[0].islower()
        if (fin and deb and len(p.split())>1) or p.rstrip().endswith('-') or (deb and len(p.split())>3 and ln(q.split()[0]) ):
            c=y[max(0,z-110):b+110]; L=[ln(w) for w in re.findall(r"[^\W\d_]+",c)]
            if L.count('L')>=3: R.append((n,e,t,sum(1 for _,u,v in sg if v<=z),c.replace('\n','⏎'),[s[0] for s in sg if s[2]<=z][-1:]+[s[0] for s in sg if s[1]>=z][:1]))
for n,e,c,t,y,sg in F: go(n,e,y,sg,'R')
for f in sorted(glob.glob('/home/user/hortus-g/data/recueils/gueranger/v*.json')):
    n=int(re.search(r'v(\d+)',f)[1])
    for e,x in enumerate(json.load(open(f))['entrees']):
        if (n,e) not in done and not x.get('source'): go(n,e,x['corps'],[],'N')
if __name__=='__main__':
    print(len(R),sum(r[2]=='N' for r in R),len({r[:2] for r in R}))
    for r in R: print(*r[:3],r[5],r[4])
