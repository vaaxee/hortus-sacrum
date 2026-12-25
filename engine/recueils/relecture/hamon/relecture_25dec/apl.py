"""apl.py <base.json> <nom> <sortie.json> : applique r-<nom>.json + xr-<nom>.txt"""
import json,sys
import assembler as A
base,nom,out=sys.argv[1:4]; a=json.load(open(base)); R=json.load(open(f'r-{nom}.json')); E=json.load(open('h0.json'))['entrees']
X=dict(l.rstrip('\n').split('=',1) for l in open(f'xr-{nom}.txt') if '=' in l); tr=[];vus=[]
key={e['cle']:i for i,e in enumerate(E)}
for n,r in sorted(enumerate(R),key=lambda z:(z[1]['cle'],z[1]['ch'],-z[1]['p'])):
    v=X.get(str(n)); v=r['w'] if v=='O' else (r['prop'] if r['prop'] is not None else r['w']) if v is None else v.replace('¶','\n')
    k=f"{r['i']}|{r['ch']}"
    vus.append((r['cle'],r['ch'],v[:60]))
    if v==r['w']: continue
    if a[k][r['p']:r['q']]!=r['w']: print('CHEVAUCHE',n,r['w'],v); continue
    if v!=r['w']: a[k]=a[k][:r['p']]+v+a[k][r['q']:]; tr.append((r['cle'],r['ch'],E[r['i']]['tome'],r['box'][0][0] if r['box'] else '',(r['av']+r['w']+r['ap']).replace('\n','¶'),r['w'].replace('\n','¶'),v.replace('\n','¶'),'image'))
import os
if os.path.exists(f'm-{nom}.tsv'):
    for l in open(f'm-{nom}.tsv'):
        if l.count('\t')<2: continue
        cle,av,ap=l.rstrip('\n').split('\t')[:3]; av=av.replace('¶','\n'); ap=ap.replace('¶','\n')
        ks=[k for k in a if E[int(k.split('|')[0])]['cle']==cle and av in a[k]]
        if len(ks)!=1 or a[ks[0]].count(av)!=1: print('NON UNIQUE',len(ks),l[:80]); continue
        a[ks[0]]=a[ks[0]].replace(av,ap); tr.append((cle,ks[0].split('|')[1],E[key[cle]]['tome'],'',av.replace('\n','¶'),av.replace('\n','¶'),ap.replace('\n','¶'),'page'))
for k in a: a[k]=A.typo(a[k])
json.dump(a,open(out,'w'),ensure_ascii=False,indent=0); json.dump(tr,open(f'trace-{nom}.json','w'),ensure_ascii=False)
json.dump(vus,open(f'vus-{nom}.json','w'),ensure_ascii=False); print(len(tr))
