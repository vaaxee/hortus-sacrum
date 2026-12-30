"""Mélange restant HORS des régions relues : alternance latin/français serrée ; et recueils entiers non retenus au départ."""
import json,re,sys,glob
from regles import connu
F=json.load(open('final.json')); done={(x[0],x[1]) for x in F}
def ln(w):
    if len(w)<3: return None
    l=w.lower(); a=connu(w,True) or connu(l,True); b=connu(w,False) or connu(l,False)
    return 'L' if a and not b else 'F' if b and not a else None if a else '?'
def spots(y,segs):
    W=[(m.start(),m[0],ln(m[0])) for m in re.finditer(r"[^\W\d_]+",y)]
    W=[w for w in W if w[2] and not any(a<=w[0]<b for _,a,b in segs)]
    out=[];i=0
    sw=[W[k][0] for k in range(1,len(W)) if {W[k][2],W[k-1][2]}=={'L','F'} and W[k][0]-W[k-1][0]<60]
    while i<len(sw):
        j=i
        while j+1<len(sw) and sw[j+1]-sw[j]<130: j+=1
        if j-i>=3: out.append((sw[i],sw[j],j-i+1))
        i=j+1
    return out
if __name__=='__main__':
    R=[]
    for n,e,c,t,y,sg in F:
        for a,b,k in spots(y,sg): R.append((n,e,k,'R',y[max(0,a-50):b+50]))
    for f in sorted(glob.glob('/home/user/hortus-g/data/recueils/gueranger/v*.json')):
        d=json.load(open(f)); n=int(re.search(r'v(\d+)',f)[1])
        for e,x in enumerate(d['entrees']):
            if (n,e) in done or x.get('source'): continue
            for a,b,k in spots(x['corps'],[]): R.append((n,e,k,'N',x['corps'][max(0,a-50):b+50]))
    print(len(R),sum(r[3]=='N' for r in R),len({r[:2] for r in R}))
    for r in R: print(f'[{r[0]} {r[1]}] {r[3]} x{r[2]}',r[4][:420].replace('\n','⏎'))
