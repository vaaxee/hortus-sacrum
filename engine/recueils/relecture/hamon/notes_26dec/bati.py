"""Écrit data/recueils/hamon.json : seules les sections « ### Notes » changent."""
import json,re,sys,copy
P=__import__('os').environ['DEPOT']+'/data/recueils/hamon.json'
from attr import E
raw=open(P,encoding='utf8').read();D=json.loads(raw)
aff=json.load(open('affect.json'))
assert len(D['entrees'])==len(E)==443
for i,(n,o) in enumerate(zip(D['entrees'],E)):
    corps=o['corps'].split('### Notes')[0].rstrip()
    N=[x[2] for x in aff.get(str(i),[])]
    n['corps']=corps+('\n\n### Notes\n\n'+'\n\n'.join(f'{j+1}. {t}' for j,t in enumerate(N)) if N else '')
ind=2 if raw.startswith('{\n  "') else 1 if raw.startswith('{\n "') else None
s=json.dumps(D,ensure_ascii=False,indent=ind)+('\n' if raw.endswith('\n') else '')
open(P,'w',encoding='utf8').write(s)
# preuve
for i,(n,o) in enumerate(zip(D['entrees'],E)):
    assert {k:v for k,v in n.items() if k!='corps'}=={k:v for k,v in o.items() if k!='corps'},i
    a,b=n['corps'].split('### Notes')[0].rstrip(),o['corps'].split('### Notes')[0].rstrip()
    assert a==b,i
print('corps identiques : 443/443 ; notes',sum(map(len,aff.values())))
