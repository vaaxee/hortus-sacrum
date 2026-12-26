"""fin.py <tome> : assemble avec v<tome>.txt → a<tome>.json et suspects restants"""
import json,sys,re,os
import assembler as A
from ops_util import connu,voc
t=sys.argv[1]; d=json.load(open('h0.json')); op=json.load(open(f'o{t}.json')); pl=json.load(open(f'plan-o{t}.json'))
v=A.verdicts(f'v{t}.txt') if os.path.exists(f'v{t}.txt') else {}
out,tr=A.assembler(d['entrees'],pl,op,v)
json.dump({f'{i}|{c}':x for (i,c),x in out.items()},open(f'a{t}.json','w'),ensure_ascii=False,indent=0)
json.dump(tr,open(f'trace{t}.json','w'),ensure_ascii=False)
S=[]
import pickle,collections as C
va,vb=[C.Counter(x[0].lower() for x in pickle.load(open(f'flux-{t}-{q}.pkl','rb'))[0]) for q in 'ab']
_c=connu
connu=lambda w:_c(w) or min(va[w.lower()],vb[w.lower()])>=2
for (i,c),x in out.items():
    for m in re.finditer(r"[A-Za-zÀ-ÿœŒæÆ]+|[^\s\w]+",x):
        w=m.group(); bad=None
        if w.isalpha():
            if not connu(w) : bad='mot'
            elif len(w)==1 and w not in 'aàyAÀYOôÔoldnsmtcjqLDNSMTCJQ': bad='seul'
        elif re.search(r"[>|*<}{®©•&$%=+_~^@#\\]",w) and not re.fullmatch(r"#+",w): bad='signe'
        elif not re.fullmatch(r"#+|[.,;:!?'’«»()\-—…°]|\.\.\.+|[!?]\.\.\.|»[.,;:]|['’]«|\(|\)[.,;:]|--|[!?.]»",w): bad='ponct'
        if bad: S.append((i,c,bad,m.start(),x[max(0,m.start()-35):m.end()+25].replace('\n','¶')))
json.dump(S,open(f'sus{t}.json','w'),ensure_ascii=False)
import collections; print(len(out),len(tr),collections.Counter(s[2] for s in S))
