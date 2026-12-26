import json,re
from loc import charge,boites
a,E=charge('tout4.json');M=json.load(open('m3.json'));R=json.load(open('m4.json'));BM=boites(M,a,E);BR=boites(R,a,E);ed=[]
X={n:(", Ô",", ô") for n in (1,2,4,6,7,8,10,11,12,14,17,21,37,38,41,43,47,57)}
X.update({3:("n Mais","n ? Mais"),5:(", Tous",". Tous"),13:("h Il","h. Il"),15:("t Nous","t ? Nous"),19:("le-T","le T"),20:(", Saint",". Saint"),27:(", C'est",". C'est"),29:("e Nous","e — Nous"),35:(", Ces",". Ces"),44:(", Souvent",". Souvent"),45:(", Rendons",". Rendons"),46:(", À",", ô"),50:("Les réserves","ces réserves")})
for n,(o,w) in X.items():
    k,p,q=M[n];s=a[k];c=[i for i in range(max(0,p-3),p+4) if s.startswith(o,i)]
    if len(c)!=1: print('??M',n,repr(s[p-8:q+8]));continue
    ed.append((k,c[0],o,w,BM[k,p],'image'))
D={0:"Dieu nous a tout",1:"Tous les mérites",2:"Nous lui devons",3:"Le Verbe",4:"Un des traits",5:"Celui qui aime",6:"Deux sentiments",7:"1° Elle",8:"L'Esprit-Saint a",9:"Dieu, dans",10:"Trop souvent",11:"C'est : 1°",12:"Saint Bonaventure",13:"Jésus-Christ, ce",14:"Dès son",15:"Que peut-on",16:"Allez à",17:"Quelles grandes",18:"Notre premier",19:"De même",20:"On entend",21:"Elle gagne deux",22:"Rien n'est",23:"Car 1°",24:"C'est à la sainte",25:"Avant tout",26:"1° Il faut",27:"Madeleine ne",28:"Le premier défaut",29:"Il faut d'abord",30:"Quoique notre",31:"La lâcheté",32:"L'imagination étant",33:"La cause",34:"1° Le vrai",35:"Les maîtres",36:"Saint Barthélemy, après",37:"Moi, être"}
SP={12:(" ; ",".\n\n"),13:(". — ",".\n\n"),15:(" ",".\n\n"),16:(", ",".\n\n"),20:(" y "," ?\n\n"),22:(". — ",".\n\n"),24:(". — ",".\n\n")}
for n,x in D.items():
    k,p,q=R[n];i=a[k].index(x,p);o,w=SP.get(n,(" ","\n\n"));assert a[k][i-len(o):i]==o,(n,a[k][i-9:i]);ed.append((k,i-len(o),o,w,BR[k,p],'image'))
k,p,_=R[12];i=a[k].index("à là lance",p);ed.append((k,i,"à là lance","à la lance",BR[k,p],'image'))
for k,s in a.items():
    for m in re.finditer(r"(?<=[?!]) (?=Résolutions et bouquet)|(?<=heure), (?=Résolutions et bouquet)",s): ed.append((k,m.start(),m.group(),"\n\n" if m.group()==' ' else ".\n\n",(E[int(k.split('|')[0])]['tome'],'',0),'mise en page'))
tr=[]
for k,p,o,w,b,pr in sorted(ed,key=lambda x:(x[0],-x[1])):
    s=a[k];assert s[p:p+len(o)]==o;v=lambda z:z.replace('\n','¶')
    tr.append([E[int(k.split('|')[0])]['cle'],k.split('|')[1],b[0],b[1],v(s[max(0,p-25):p+len(o)+20]),o,v(w),pr]);a[k]=s[:p]+w+s[p+len(o):]
json.dump(a,open('tout5.json','w'),ensure_ascii=False,indent=0);json.dump(tr,open('trace-z4.json','w'),ensure_ascii=False);print(len(tr))
