import json,re,difflib,sys
from v2 import tome,segments
from lexi import connu
a=json.load(open(sys.argv[1]));E=json.load(open('h0.json'))['entrees']
def mots(s): return [(m.group(),m.start(),m.end()) for m in re.finditer(r"[^\W\d_]+",s)]
R={}
for v in 'ab':
  T={t:tome(t,v)[0] for t in(1,2,3)};S={t:{x['p']:x for x in segments(T[t])} for t in T}
  for i,e in enumerate(E):
    if i==154: continue
    g=S[e['tome']].get(e['page_pdf'])
    X=[];car=''
    for x in T[e['tome']][g['s0']:g['fin']]:
        tx=car+x[0];car=''
        if re.search(r'\w[-‐—]$',tx) : car=tx[:-1];continue
        for w,_,_ in mots(tx): X.append((w,x[1],x[2]))
    u=a[f'{i}|sommaire'];W=[(w,f'{i}|sommaire',p,q) for w,p,q in mots(u)]+[(w,f'{i}|corps',p,q) for w,p,q in mots(a[f'{i}|corps'])]
    for t,a1,a2,b1,b2 in difflib.SequenceMatcher(None,[w[0] for w in W],[x[0] for x in X],autojunk=False).get_opcodes():
        if t=='equal' or b2-b1>4 or a2-a1>4: continue
        k=(W[a1][1],W[a1][2],W[a2-1][3] if a2>a1 else W[a1][2]) if a1<len(W) else None
        if k: R.setdefault((k,' '.join(x[0] for x in X[b1:b2])),set()).add(v)
out=[]
for (k,o),v in R.items():
    if len(v)<2: continue
    s=a[k[0]][k[1]:k[2]];lo=o.lower();ls=' '.join(re.findall(r"[^\W\d_]+",s)).lower()
    if lo==ls or lo.replace(' ','')==ls.replace(' ',''): continue
    ok=all(connu(w) for w in o.split()) and o
    out.append((k,s,o,bool(ok)))
json.dump(out,open('cons.json','w'))
print(len(out),sum(x[3] for x in out))
for n,((k,p,q),s,o,ok) in enumerate(out):
    if ok: print(n,k.replace('corps','c').replace('sommaire','s'),a[k][max(0,p-18):p].replace('\n','¶')+'['+s.replace('\n','¶')+' <- '+o+']'+a[k][q:q+14].replace('\n','¶'))
