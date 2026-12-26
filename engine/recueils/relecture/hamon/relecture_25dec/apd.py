"""apd.py <base> <dif.json> <verdicts> <m.tsv> <sortie> : verdicts 'ids à prendre' + id=texte"""
import json,sys,os,re
import assembler as A
b,dj,vf,mf,out=sys.argv[1:6]; a=json.load(open(b)); Z={z['n']:z for z in json.load(open(dj))}; E=json.load(open('h0.json'))['entrees']; key={e['cle']:i for i,e in enumerate(E)}
v={}
for l in open(vf):
    for x in (re.split(r';(?=\d+=)',l.strip()) if '=' in l else l.split()):
        if '=' in x: k,y=x.split('=',1); v[int(k)]=y
        elif x: v[int(x)]=Z[int(x)]['B']
tr=[]
for n in sorted(v,key=lambda n:(Z[n]['k'],-Z[n]['p'])):
    z=Z[n]; s=a[z['k']]; assert s[z['p']:z['q']]==z['w'],z
    a[z['k']]=s[:z['p']]+v[n]+s[z['q']:]; tr.append((z['cle'],z['k'].split('|')[1],E[key[z['cle']]]['tome'],z['page'],(z['av']+z['w']+z['ap']).replace('\n','¶'),z['w'],v[n],'image'))
if os.path.exists(mf):
  for l in open(mf):
    if l.count('\t')<2: continue
    cle,av,ap=l.rstrip('\n').split('\t')[:3]; av=av.replace('¶','\n'); ap=ap.replace('¶','\n')
    ks=[k for k in a if E[int(k.split('|')[0])]['cle']==cle and av in a[k]]
    if len(ks)!=1 or a[ks[0]].count(av)!=1: print('NON UNIQUE',len(ks),l[:80]); continue
    a[ks[0]]=a[ks[0]].replace(av,ap); tr.append((cle,ks[0].split('|')[1],E[key[cle]]['tome'],'',av.replace('\n','¶'),av.replace('\n','¶'),ap.replace('\n','¶'),'page'))
for k in a: a[k]=A.typo(a[k])
json.dump(a,open(out,'w'),ensure_ascii=False,indent=0); json.dump(tr,open('trace-'+os.path.basename(out),'w'),ensure_ascii=False); print(len(tr))
