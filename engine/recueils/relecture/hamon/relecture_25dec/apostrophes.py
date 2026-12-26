import json,re,difflib,sys
from v2 import tome,segments
a=json.load(open('tout9.json'));E=json.load(open('h0.json'))['entrees'];R={}
nz=lambda s:re.sub(r"[^\w]","",s.lower())
for v in 'ab':
  T={t:tome(t,v)[0] for t in(1,2,3)};S={t:{x['p']:x for x in segments(T[t])} for t in T}
  for i,e in enumerate(E):
    if i==154: continue
    g=S[e['tome']].get(e['page_pdf']);X=[(nz(x[0]),x[0]) for x in T[e['tome']][g['s0']:g['fin']] if nz(x[0])]
    W=[(nz(m.group()),m.group(),k,m.start(),m.end()) for k in (f'{i}|sommaire',f'{i}|corps') for m in re.finditer(r'\S+',a[k]) if nz(m.group())]
    for t,a1,a2,b1,b2 in difflib.SequenceMatcher(None,[w[0] for w in W],[x[0] for x in X],autojunk=False).get_opcodes():
        if t=='equal':
            for p,q in zip(range(a1,a2),range(b1,b2)):
                f=W[p][1];r=X[q][1]
                c=lambda s:re.sub(r"[^\w']","",s.replace('’',"'").replace('‘',"'")).strip("'")
                d=lambda s:re.sub(r"^\W+|\W+$","",s).count('-')
                if c(f)!=c(r) and c(f).lower()!=c(r).lower(): R.setdefault((W[p][2:],'apo '+r),set()).add(v)
                elif d(f)>d(r): R.setdefault((W[p][2:],'tir '+r),set()).add(v)
        elif t=='replace' and a2-a1==b2-b1:
            for p,q in zip(range(a1,a2),range(b1,b2)):
                f,r=W[p][0],X[q][0]
                if f==r+'s' or f+'s'==r : R.setdefault((W[p][2:],'s '+X[q][1]),set()).add(v)
for (w,r),v in R.items():
    k,p,q=w
    print(''.join(sorted(v)),k.replace('corps','c').replace('sommaire','s'),r,'|',a[k][max(0,p-18):p].replace('\n','¶')+'['+a[k][p:q]+']'+a[k][q:q+14].replace('\n','¶'))
