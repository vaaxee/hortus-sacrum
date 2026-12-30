"""règles appliquées après ret.txt : Alleluia sans accent ; dans les alinéas purement latins, ni accents français ni « ae » non lié (l'édition n'en a pas)"""
import re
from regles import connu,sans_accent,aesc
exec(open('lat.py').read().split('n=0')[0])
J=[]; EXC=set('agnès israel réjouiront même coéternelle cèdres tranchés fidèle iç îi mèr nazaréen'.split())
def apres(F):
    for k,v in F.items():
        y=re.sub(r'\b([Aa])lléluia\b',r'\1lleluia',v[2]); i=y.find('### Notes'); n=y[i:] if i>=0 else ''; y=y[:i] if i>=0 else y
        P=y.split('\n\n')
        for j,p in enumerate(P):
            if len(L.findall(p))<=len(F_.findall(p)): continue
            pur=len(F_.findall(p))==0
            def f(m):
                w=m[0]; z='Israel' if m[0]=='Israël' and pur else m[0]
                if w.lower() in EXC: return w
                if re.search('[éèêàâùûôîç]',w,re.I) and pur:
                    s=sans_accent(w)
                    if len(w)>1 and (connu(s,True) or connu(s.lower(),True)): z=s
                a=aesc(z)
                if a!=z and (connu(a,True) or connu(a.lower(),True)): z=a
                if z!=w: J.append((*k,w,z,p[max(0,m.start()-20):m.end()+15].replace('\n',' ')))
                return z
            P[j]=re.sub(r"[^\W\d_]+",f,p)
        v[2]='\n\n'.join(P)+n
