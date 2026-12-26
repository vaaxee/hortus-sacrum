import json,re
a=json.load(open('b3g.json'));E=json.load(open('h0.json'))['entrees'];tr=[]
def t(k,av,ap,z=None): tr.append((E[int(k.split('|')[0])]['cle'],k.split('|')[1],3,'',av,av,ap,z or 'image'))
s=a['353|corps'];i=s.index('SEIZIÈME SAMEDI');t('353|corps','(texte de T:Pent16-6 accolé)','');a['353|corps']=s[:i].strip()
n=0;w=[]
for k,s in a.items():
    s=re.sub(r'(?m)^PREMIER POINT\.?$','## Premier point',s)
    o=0;out='';p=0
    for m in re.finditer('[«»]',s):
        if m.group()=='«':
            if o:
                n+=1; out+=s[p:m.start()].rstrip(' ')+' '; p=m.end()
                while s[p:p+1]==' ': p+=1
                if n>40: w.append(s[m.start()-60:m.end()+30])
            o=1
        else:
            if not o: w.append('??'+k+s[max(0,m.start()-60):m.end()+30])
            o=0
    out+=s[p:]
    if o: w.append('!!ouvert '+k+' '+out[out.rindex('«'):][:200].replace('\n','¶'))
    a[k]=out
print(n);print(*w,sep='\n')
json.dump(a,open('b3f.json','w'),ensure_ascii=False,indent=0);json.dump(tr,open('trace-b3f.json','w'),ensure_ascii=False)
