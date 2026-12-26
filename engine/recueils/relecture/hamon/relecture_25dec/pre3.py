import json,re
a=json.load(open('b3.json'));E=json.load(open('h0.json'))['entrees'];tr=[]
def sub(c,av,ap,ch='corps'):
    ks=[k for k in a if E[int(k.split('|')[0])]['cle']==c and av in a[k]]
    if len(ks)!=1 or a[ks[0]].count(av)!=1: print('?',c,av[:50],len(ks)); return
    a[ks[0]]=a[ks[0]].replace(av,ap); tr.append((c,ks[0].split('|')[1],3,'',av.replace('\n','¶'),av.replace('\n','¶'),ap.replace('\n','¶'),'image'))
k='442|corps'; s=a[k]; i=s.index('TABLE DES MATIÈRES'); tr.append((E[442]['cle'],'corps',3,482,'TABLE DES MATIÈRES…',s[i:i+60]+'…','','image')); a[k]=s[:i].strip()
sub('T:Pent19-0','obsti- Descendamus in infernum viventes, ut non descendamus mortui. (S. Aug.) nément','obstinément')
sub('T:Pent21-0','\n\nt Procidens servns ille. (Matth, xvt, 26.','')
sub('T:Pent22-6',"morte,\n\nU. II. — T. III.\n\nelle","morte, elle")
sub('D:08-21','la V. H. C T. III. 21 contradiction','la contradiction')
n=0
for k in a:
    s=a[k]
    t=re.sub(r'(?<![.!?:»…])\n\n(?!#)(?=[a-zà-ÿœ«])',lambda m:' ',s)
    t=re.sub(r'(?<=[a-zà-ÿ,;])\n\n(?!#)(?=[a-zà-ÿœ])',' ',t)
    if t!=s: n+=1; a[k]=t
print('paragraphes joints',n)
json.dump(a,open('b3r.json','w'),ensure_ascii=False,indent=0);json.dump(tr,open('trace-b3r.json','w'),ensure_ascii=False)
for c in('T:Pent19-0','T:Pent21-0'):
    print([re.findall('Descendamus[^\n]*|Procidens[^\n]*',e['corps']) for e in E if e['cle']==c])
for k,s in a.items():
    for m in re.finditer(r'\n\n(?=[a-zà-ÿœ«»])',s): print(k,s[m.start()-30:m.end()+30].replace('\n','¶'))
