import json,re
from loc import charge,boites
a,E=charge('tout6.json');L=json.load(open('num2.json'));A=json.load(open('anom.json'));B=boites(L,a,E);BA=boites(A,a,E);ed=[]
for n,o,w in((0,"","3° "),(3,"","1° "),(4,"ces-saints","ces saints"),(8,"","3° "),(10,"","2° "),(11,"","3° ")):
    k,p,q=L[n];ed.append((k,p,o,w,B[k,p]))
k,p,q=L[12];assert a[k][p-3:p]=='—. ';ed.append((k,p-3,'—. ','— 3° ',B[k,p]))
for n in(2,4,13): k,p,q=A[n];ed.append((k,p,'5°','3°',BA[k,p]))
k,p,q=A[1];ed.append((k,p,'',' ',BA[k,p]))
tr=[]
for k,p,o,w,b in sorted(ed,key=lambda x:(x[0],-x[1])):
    s=a[k];assert s.startswith(o,p);tr.append([E[int(k.split('|')[0])]['cle'],k.split('|')[1],b[0],b[1],s[max(0,p-25):p+20].replace('\n','¶'),o,w,'image']);a[k]=s[:p]+w+s[p+len(o):]
json.dump(a,open('tout7.json','w'),ensure_ascii=False,indent=0);json.dump(tr,open('trace-z6.json','w'),ensure_ascii=False);print(len(tr))
for k,s in a.items():
    for m in re.finditer(r"—\.|[;:?!]\d|\d°[A-Za-z]|  |— —|[a-z]\d",s): print(E[int(k.split('|')[0])]['cle'],repr(s[max(0,m.start()-25):m.end()+15]))
