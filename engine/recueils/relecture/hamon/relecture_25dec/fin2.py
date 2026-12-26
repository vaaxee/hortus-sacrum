"""fin2.py <tome> : applique auto + w<t>.txt à a<t>.json, puis m<t>.tsv (remplacements manuels uniques) → b<t>.json"""
import json,sys,re,os
import assembler as A
t=sys.argv[1]; B=t.endswith('b'); a=json.load(open(f'b{t[0]}.json' if B else f'a{t}.json')); q=json.load(open(f'q2-{t}.json')); E=json.load(open('h0.json'))['entrees']
W=A.verdicts(f'w{t}.txt') if os.path.exists(f'w{t}.txt') else {}
ed={};tr=[]
for r in q['auto']: ed.setdefault((r['i'],r['ch']),[]).append((r,r['prop'],'auto'))
for n,r in enumerate(q['voir']):
    v=W.get(str(n),r['prop'] if not B else 'O')
    if v=='O' and r['w']!='0': v=r['w']
    if v is None or v==r['w'] or v[:1]=='~': continue
    ed.setdefault((r['i'],r['ch']),[]).append((r,v,'image'))
for (i,ch),L in ed.items():
    s=a[f'{i}|{ch}']; b=len(s)+1
    for r,v,how in sorted(L,key=lambda x:(-x[0]['pos'],-x[0]['fin'])):
        p,f=r['pos'],r['fin']
        if f>b: print('chevauche',r['cle'],r['ctx']); continue
        if r['k'].startswith('ponct'):
            old=s[p:f]; m=re.search(r'\n[\s\S]*$',old); tail=m.group() if m else (' ' if f<len(s) and (old[-1:]==' ' or v[-1:] in('.',',',';',':','!','?','—','»')) else '')
            if '\n' in old and '##' in old and not re.search(r'\n\s*##',tail): tail=old
            new=(v if v[:1] in ('.',',','°','-') or not v else ' '+v)+(tail if v[-1:] not in('-',) or '\n' in tail else '')
            if not v and not tail: new=' '
        else: new=v
        s=s[:p]+new+s[f:]; b=p
        tr.append((r['cle'],ch,int(t[0]),r['B'][0] if r['B'] else '',r['ctx'].replace('\n','¶'),r['w'],v,how))
    a[f'{i}|{ch}']=s
for k in a: a[k]=A.typo(a[k])
if os.path.exists(f'm{t}.tsv'):
    for l in open(f'm{t}.tsv'):
        if '\t' not in l: continue
        cle,av,ap=l.rstrip('\n').split('\t'); av=av.replace('¶','\n'); ap=ap.replace('¶','\n')
        ks=[k for k in a if E[int(k.split('|')[0])]['cle']==cle and av in a[k]]
        if len(ks)!=1 or a[ks[0]].count(av)!=1: print('MANUEL non unique',len(ks),l[:80]); continue
        a[ks[0]]=a[ks[0]].replace(av,ap); tr.append((cle,ks[0].split('|')[1],int(t[0]),'',av,av,ap,'page'))
for k in a: a[k]=A.typo(a[k])
json.dump(a,open(f'd{t[0]}.json' if B else f'b{t}.json','w'),ensure_ascii=False,indent=0); json.dump(tr,open(f'trace2-{t}.json','w'),ensure_ascii=False)
print(len(tr))
