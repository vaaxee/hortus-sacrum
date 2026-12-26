"""numéros « N° » lus par A ou B et absents du texte ; et l'inverse"""
import json,re,sys
from loc import charge
from v2 import tome,segments
a,E=charge(sys.argv[1]);R={}
for t in(1,2,3):
  for lec in 'ab':
    try: T=tome(t,lec)[0]
    except Exception as x: print(lec,x);continue
    S={x['p']:x for x in segments(T)}
    for i,e in enumerate(E):
        g=S.get(e['page_pdf']) if e['tome']==t else None
        if not g: continue
        W=[];ids=set()
        for z in T[g['s0']:g['fin']]:
            d=next(c for c in z if isinstance(c,dict))
            if id(d) not in ids: ids.add(id(d));W+=[(w[0],z[1]) for w in d['w']]
        s=a[f'{i}|sommaire']+'\n@@'+a[f'{i}|corps'];N=[(m.group().lower(),m.start()) for m in re.finditer(r'[^\W\d_]+',s)]
        for j,(w,pg) in enumerate(W):
            m=re.fullmatch(r"\W*(\d{1,2}|[lIi]|[Aa])[°ºo*?]\W*",w)
            if not m: continue
            nx=[re.sub(r'[\W\d_]','',x[0].split("'")[0].split('’')[0]).lower() for x in W[j+1:j+6]];nx=[x for x in nx if x][:3]
            if len(nx)<3: continue
            c=[N[q][1] for q in range(len(N)-3) if N[q][0]==nx[0]]
            c2=[]
            for q in range(len(N)-8):
                if N[q][0]==nx[0] and nx[1] in [N[r][0] for r in range(q+1,q+4)] and nx[2] in [N[r][0] for r in range(q+2,q+8)]: c2.append(N[q][1])
            if c2 and not any(re.search(r"\d°\W*$",s[max(0,p-6):p]) for p in c2):
                p=c2[0];R.setdefault((i,p),[]).append((lec,w,pg));R[i,p,'c']=s[max(0,p-40):p]+'▲'+s[p:p+25]
n=0
for (key,v) in list(R.items()):
    if len(key)==2: print(n,E[key[0]]['cle'],key,v,R[key+('c',)].replace('\n','¶'));n+=1
