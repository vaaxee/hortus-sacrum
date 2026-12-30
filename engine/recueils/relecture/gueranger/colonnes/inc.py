"""mots du texte final inconnus des deux langues, et signes collés"""
import json,re,collections,sys
from regles import connu
F=json.load(open('final.json')); R=[]
seg=[]
for n,e,c,t,y,sg in F:
    for p,a,b in sg:
        s=y[a:b]
        for m in re.finditer(r"[^\W\d_]+(?:[-'’][^\W\d_]+)*",s):
            w=m[0]
            if len(w)<2 or re.fullmatch('[IVXLCDMivxlcdm]+',w): continue
            lo=w.lower()
            if connu(w,True) or connu(w,False) or connu(lo,True) or connu(lo,False) : continue
            pr=re.split(r"['’-]",w)
            if len(pr)>1 and all(len(x)<2 or connu(x,True) or connu(x,False) or connu(x.lower(),False) for x in pr): continue
            R.append((n,e,w,s[max(0,m.start()-35):m.end()+35].replace('\n','⏎')))
        for m in re.finditer(r"[!?;:,»](?=[^\W\d_])|(?<=\w): (?=[a-z])",s):
            if m[0]!=': ': R.append((n,e,'SIGNE '+m[0],s[max(0,m.start()-35):m.end()+35].replace('\n','⏎')))
C=collections.Counter(r[2] for r in R); print(len(R),len(C))
pickle=None
for n,e,w,s in R:
    print(n,e,w,'|',s)
