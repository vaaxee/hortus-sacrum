import sys,json; sys.path.insert(0,'/tmp/claude-0/s/446290656762/scratchpad/gue')
from lang import *
tot=0;res=[]
for n in range(1,16):
    d=json.load(open(R+f'data/recueils/gueranger/v{n:02d}.json'))['entrees']
    for i,e in enumerate(d):
        p=plages(e['corps'])
        # zone mêlée : >=4 plages de suite dont la médiane est courte (<=25 mots)
        z=[];j=0
        while j<len(p):
            k=j
            while k+1<len(p) and min(p[k][3],p[k+1][3])<=25 and (p[k][3]<=60 or k==j): k+=1
            if k-j>=4: z.append((p[j][1],p[k][2],k-j+1)); j=k+1
            else: j+=1
        if z:
            res.append((n,i,e['cle'],e['titre'],'propre' if e.get('source') else 'ocr',len(z),sum(b-a for a,b,_ in z),sum(c for *_,c in z),z))
for r in res: print(*r[:8],sep=' | ')
json.dump(res,open('/tmp/claude-0/s/446290656762/scratchpad/gue/zones.json','w'))
print(len(res),sum(r[6] for r in res), sum(r[5] for r in res))
