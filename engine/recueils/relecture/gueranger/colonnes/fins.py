"""Dernière ligne d'un alinéa, prise avec la première ligne des colonnes : remise à la fin de l'alinéa."""
import re
from regles import connu
OTE=re.compile(r"[RV]/|Ant|Amen|\.Amen|\(|[A-Z]{3}|page|Lectio|Lecture|Gloria|Prov\.|[IVX]+[. ]|JoH|\W")
TIT=re.compile(r" (IN|GR|SE|PR|EV|OF|E|CO) (?=[A-ZÆŒ]\w)")
SAUF={(12,22,359),(12,22,343),(1,21,501),(8,5,367),(13,35,463),(14,11,242),(15,0,130),(15,1,188),(15,1,191),(15,4,250)}
NOM={'IN':'INTROÏT.','GR':'GRADUEL.','SE':'SECRÈTE.','PR':'PRÉFACE.','EV':'ÉVANGILE.','OF':'OFFERTOIRE.','E':'ÉPITRE.','CO':'COMMUNION.'}
def fins(F,log=None):
    n=0
    for k,v in F.items():
        for i in range(len(v[3])):
            y=v[2]; p,a,b=v[3][i]; av=y[:a].rstrip(); s=y[a:b]
            if not av: continue
            P=s.split('\n\n'); inc=not re.search(r'[.!?:;»*)\]…]\s*$',av) and av[-1:].isalpha() and not av[-3:].isupper()
            L=re.search(r"([^\W\d_]+)[.,;:!?»' ]*$",av); L=L[1] if L else ''
            C=[]
            for j,x in enumerate(P):
                if len(x.split())>6 or not re.search(r'[a-zé].*[.!?:;]$',x) or OTE.match(x): continue
                w=re.match(r'[^\W\d_]+',x)
                if not w: continue
                w=w[0]; suf=len(w)<len(L) and L.lower().endswith(w.lower()) and not (w[0].isupper()) and w.lower() not in ('le','la','les','des','de','et')
                if suf: C.append((0,j,x,x[len(w):].strip()))
                elif inc: C.append((1,j,x,x))
            if not C: continue
            C.sort(); q,j,x,t=C[0]
            if (*k,p) in SAUF: continue
            if log: log(k,p,av[-40:],'|',x,'|',[c[2] for c in C[1:]])
            del P[j]
            t=t.strip()
            if av[-1:] in ',;': t=t.lstrip(',; ')
            if q==0 and (not re.search(r'\w',t)): t=''
            new=av+(' '+t if t else '' )+'\n\n'+'\n\n'.join(P)
            if q==0 and av[-1:].isalpha() and not t: new=av+re.search(r'\W*$',x)[0]+'\n\n'+'\n\n'.join(P)
            v[2]=new+y[b:]; d=len(new)-b; da=len(new)-len('\n\n'.join(P))-a
            v[3][i]=[p,a+da,b+d]
            for g in v[3][i+1:]: g[1]+=d; g[2]+=d
            n+=1
        # titres coupés en tête de colonne
        for i in range(len(v[3])):
            p,a,b=v[3][i]; s=v[2][a:b]
            t=TIT.sub(lambda m: '\n\n'+NOM[m[1]]+'\n\n',s) if not re.search('E mente',s) else s
            if t!=s:
                n+=1; d=len(t)-len(s); v[2]=v[2][:a]+t+v[2][b:]; v[3][i][2]+=d
                for g in v[3][i+1:]: g[1]+=d; g[2]+=d
    return n
