"""césures de fin de ligne restées dans le texte (« ensei- gnement ») : lexique tiré des recueils, traits d'union gardés"""
import json,re,collections
LEX=None
W=r"[^\W\d_]+"
def lexique(textes):
    global LEX
    LEX=collections.Counter()
    for x in textes: LEX.update(re.findall(W+r"(?:-"+W+")*",x)); 
def un(m,log=None):
    a,b=m.group(1),m.group(2); j=a+b; h=a+'-'+b
    lj=LEX[j]+LEX[j.lower()]; lh=LEX[h]+LEX[h.lower()]
    if b[0].isupper() and not a.isupper(): r=h if lh or a in('Saint','Sainte','Jésus','Homme','Notre','Quatre') else None
    elif lh>lj: r=h
    elif lj: r=j
    else: r=None
    if log is not None: log.append((m.group(0),r,lj,lh))
    return r or m.group(0)
R=re.compile(r"\b((?:"+W+"-)*"+W+")-[ \n]+(?!(?:et|ou)\\b)("+W+")")
if __name__=='__main__':
    F=json.load(open('final.json')); lexique(f[4] for f in F)
    for t,e,k,ti,x,s in F:
        for m in R.finditer(x):
            if un(m)==m.group(0):
                d=any(a<=m.start()<b for _,a,b in [(q[0],q[1],q[2]) for q in s])
                print(t,e,'SEG' if d else '-',repr(x[max(0,m.start()-60):m.end()+60]))
