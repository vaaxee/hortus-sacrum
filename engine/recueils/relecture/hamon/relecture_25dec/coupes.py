"""fins de ligne « x- » de la lecture B dont le texte livré garde « x y » ou « x-y »"""
import json,re
from loc import charge
from v2 import tome,segments
a,E=charge('tout5.json');R=[];H=[]
for t in(1,2,3):
    T=tome(t,'b')[0];S={x['p']:x for x in segments(T)}
    for i,e in enumerate(E):
        if e['tome']!=t: continue
        g=S.get(e['page_pdf'])
        if not g: continue
        W=T[g['s0']:g['fin']]
        LL=[];ids=set()
        for z in W:
            d=next(c for c in z if isinstance(c,dict))
            if id(d) not in ids: ids.add(id(d));LL.append(d['w'])
        for u,v in zip(LL,LL[1:]):
            x=re.search(r"([^\W\d_]+)[-‐—=~]+[^\w]*$",u[-1][0]);y=re.search(r"[^\W\d_]+",v[0][0])
            if x and y:
                for ch in('sommaire','corps'):
                    for m in re.finditer(r"(?<!\w)"+x[1]+"([ -])"+y[0]+r"\b",a[f'{i}|{ch}']):
                        (R if m[1]==' ' else H).append((f'{i}|{ch}',m.start(),m.end()))
R=sorted(set(R));H=sorted(set(H))
f=lambda L:' ~ '.join(f"{n}:{a[k][max(0,p-9):p]}[{a[k][p:q]}]{a[k][q:q+6]}".replace('\n','¶') for n,(k,p,q) in enumerate(L))
print(len(R),f(R));print('TRAITS',len(H),{a[k][p:q] for k,p,q in H if not re.match(r"Jésus-Christ|Notre-S|Saint-E|.*-(nous|vous|le|la|les|moi|toi|lui|il|elle|on|t|ce|même|mêmes|en|y|je|dire|là|leur|ils)$",a[k][p:q])})
json.dump(R,open('coupes.json','w'))
