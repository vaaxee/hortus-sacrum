import json,re
from loc import charge,boites
a,E=charge('tout5.json');L=json.load(open('m6.json'));B=boites(L,a,E);tr=[]
COL={1,9,12,13,15,16,19,20,22,23,25,29,30,31,32,37,38,39,41,42};NON={2,3,8,35}
for n,(k,p,q) in sorted(enumerate(L),key=lambda z:(z[1][0],-z[1][1])):
    if n in NON: continue
    s=a[k];w=s[p:q].replace(' ','' if n in COL else '-')
    if n==43: w='1° '+w
    b=B[k,p];v=lambda z:z.replace('\n','¶')
    tr.append([E[int(k.split('|')[0])]['cle'],k.split('|')[1],b[0],b[1],v(s[max(0,p-25):q+20]),s[p:q],w,'image']);a[k]=s[:p]+w+s[q:]
for k in a:
    if '?2° La combattons' in a[k]: a[k]=a[k].replace('?2° La combattons','? 2° La combattons')
json.dump(a,open('tout6.json','w'),ensure_ascii=False,indent=0);json.dump(tr,open('trace-z5.json','w'),ensure_ascii=False);print(len(tr))
