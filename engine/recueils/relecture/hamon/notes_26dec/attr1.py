from attr import *
import sys
# entrée en cours pour chaque page
cur=None;before={};own={}
allp=sorted(set(pages)|set(d),key=key)
cur=None
for k in allp:
    before[k]=cur
    if k in d: own[k]=d[k]; cur=d[k][0][-1]
print([k for k in d if len(d[k][0])>1])
N=[notes(e) for e in E]
out=[]
for k in pages:
    if k not in own or not f[k]: continue
    ix,ys=own[k];b=before[k];y=ys[0]
    c=sorted(a.get(k,[]));hy=[(v[0]<y) for v in c]
    m=[]
    for t in f[k]:
        sb=max([sim(t,x) for x in N[b]] or [0]) if b is not None else 0
        so=max([sim(t,x) for x in N[ix[0]]] or [0])
        m.append('A' if sb>.7 and sb>so else 'B' if so>.7 and so>sb else '=' if sb>.7 else '.')
    nc=sum(hy)
    exact=len(c)==len(f[k])
    want='A'*nc+'B'*(len(f[k])-nc) if exact else None
    if want and all(x in('.','=',w) for x,w in zip(m,want)): continue
    out.append(k);print(k,'y',int(y),'n',len(f[k]),'appels',[(int(v[0]),v[6]) for v in c],''.join(m),'EXACT!' if exact else '')
print(len(out))
