import json,re,difflib,sys
from v2 import tome,segments
a=json.load(open(sys.argv[1]));E=json.load(open('h0.json'))['entrees'];o={}
nf=lambda s:re.findall(r"[a-zà-ÿœæ]+",s.lower())
par={}
for i,e in enumerate(E): par[i]=e
print('fins:')
for k,s in a.items():
    if k.endswith('sommaire') and not re.search(r'[.!?»…]\s*$',s): print(k,repr(s[-60:]))
    for q in s.split('\n\n'):
        if k.endswith('corps') and len(q)>120 and not re.search(r'[.!?»…:;)]\s*$',q): print(k,repr(q[-70:]))
print('manques:')
for v in 'ab':
  T={t:tome(t,v)[0] for t in(1,2,3)};S={t:{x['p']:x for x in segments(T[t])} for t in T}
  for i,e in par.items():
    g=S[e['tome']].get(e['page_pdf'])
    if not g: print('seg?',i);continue
    X=[]
    for x in T[e['tome']][g['s0']:g['fin']]:
        for w in nf(x[0]): X.append((w,x[1],x[2]))
    A=nf(a[f'{i}|sommaire']+' '+a[f'{i}|corps'])
    for t,a1,a2,b1,b2 in difflib.SequenceMatcher(None,A,[x[0] for x in X],autojunk=False).get_opcodes():
        if t!='equal' and (b2-b1)-(a2-a1)>=2 and sum(len(x[0]) for x in X[b1:b2])-sum(map(len,A[a1:a2]))>=7:
            print(v,i,X[b1][1],' '.join(A[max(0,a1-3):a1]),'[',' '.join(A[a1:a2])[:80],'<-',' '.join(x[0] for x in X[b1:b2])[:130],']',' '.join(A[a2:a2+3]))
