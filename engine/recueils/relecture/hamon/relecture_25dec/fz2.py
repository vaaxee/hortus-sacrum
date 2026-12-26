import json
from loc import charge,boites
a,E=charge();req=json.load(open('lq.json'));X={0:"ils",1:"Matthieu",2:"Vous",3:"Seigneur",8:"Cette",9:"Vous",12:"Septuagésime",13:"y",14:"lors",15:"vertus",16:"qu'il a",17:"s'ét",18:"s'éc",19:"Rendons-lui",20:"était",21:"Moïse",23:"Jésus",25:"De la",26:"De profundis",48:"cette ",51:"cette "}
B=boites(req,a,E);tr=[]
for n in sorted(X,key=lambda n:(req[n][0],-req[n][1])):
    k,p,q=req[n];s=a[k];q2=q
    if n==19: q2=s.index(',',q); print(repr(s[p:q2]))
    print(repr(s[p-5:q2+6]));tr.append([E[int(k.split('|')[0])]['cle'],k.split('|')[1],B[k,p][0],B[k,p][1],s[max(0,p-25):q2+20].replace('\n','¶'),s[p:q2],X[n],'image']);a[k]=s[:p]+X[n]+s[q2:]
json.dump(a,open('tout3.json','w'),ensure_ascii=False,indent=0);json.dump(tr,open('trace-z2.json','w'),ensure_ascii=False);print(len(tr))
