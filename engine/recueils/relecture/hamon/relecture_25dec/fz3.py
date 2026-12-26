import json,re,collections
from loc import charge,boites,planche
a,E=charge('tout3.json');req=json.load(open('m2.json'));B=boites(req,a,E);tr=[];ed=[]
JC=[0,1,3,4,8,11,12,14,15,18,22,23,25,28,29,31,32,33,36,37,39,42,46,47,48,55,56]
X={n:("Jésus Christ","Jésus-Christ") for n in JC}
X.update({9:("Notre Seigneur","Notre-Seigneur"),60:("Notre Seigneur","Notre-Seigneur"),5:("nous à aimés","nous a aimés"),19:("nous à été","nous a été"),53:("nous à promis","nous a promis"),6:("son.âme","son âme"),7:(", De",". De"),13:(", Quelle",". Quelle"),16:(", De lui",", lui"),17:(", Il",". Il"),20:("en tendons","entendons"),24:(", Rien",". Rien"),30:(", De",". De"),34:(", Notre",". Notre"),38:("de mander","demander"),40:(", Nous",". Nous"),41:("qui conque","quiconque"),43:("ré compense","récompense"),44:("ta lent","talent"),45:(", Prions",". Prions"),50:("examiner. si","examiner si"),51:("Ré jouissons","Réjouissons"),52:("DIX -N","DIX-N"),54:("le. suivre","le suivre"),57:("nous -m","nous-m"),58:(", Quel",". Quel"),63:(", Remercions",". Remercions"),66:(", Je ne",", je ne"),72:("sang-de-Jésus","sang de Jésus"),87:("si-Dieu","si Dieu"),88:("de-Dieu","de Dieu"),91:("foi-Résolutions","foi.\n\nRésolutions")})
for n,(o,w) in X.items():
    k,p,q=req[n];s=a[k];c=[i for i in range(max(0,p-14),p+4) if s.startswith(o,i)]
    if len(c)!=1: print('??',n,o,repr(s[p-15:q+15]));continue
    ed.append((k,c[0],o,w,B[k,p]))
for k,p,o,w,b in sorted(ed,key=lambda x:(x[0],-x[1])):
    s=a[k];tr.append([E[int(k.split('|')[0])]['cle'],k.split('|')[1],b[0],b[1],s[max(0,p-25):p+len(o)+20].replace('\n','¶'),o,w.replace('\n','¶'),'image']);a[k]=s[:p]+w+s[p+len(o):]
json.dump(a,open('tout4.json','w'),ensure_ascii=False,indent=0);json.dump(tr,open('trace-z3.json','w'),ensure_ascii=False);print(len(tr))
low=collections.Counter(w for s in a.values() for w in re.findall(r"\b[a-zéèêàâîôœ]+\b",s))
R=[]
for k,s in a.items():
    for m in re.finditer(r"(?<=[^\W\d_]), ([A-ZÉÈÊÀÂÎÔ][\w’']*)",s):
        w=re.sub(r"['’].*",'',m.group(1));
        if low[w.lower()]>15 and not re.match(r'(Notre|Dieu|Père|Vierge)',w) : R.append((k,m.start(1),m.end()))
    for m in re.finditer(r"\ble-Thabor|foi ré|[a-z] [.]|[a-zé,;] (?:Il|Elle|Nous|Ce|Cette|Et|Mais|Les|La|Le|Que|Car) |[.!?] (?:il|elle|nous|ce|cette|et|mais|les|la|le|que|car) (?!.{0,0}x)",s):
        if m.group()[0] in '!?.' and (m.group()[0]!='.' or s[m.start()-1]=='.'): continue
        R.append((k,m.start(),m.end()))
print(len(R));print(' ~ '.join(f"{i}:"+(a[k][max(0,p-14):q+10]).replace('\n','¶') for i,(k,p,q) in enumerate(R)));json.dump(R,open('m3.json','w'))
