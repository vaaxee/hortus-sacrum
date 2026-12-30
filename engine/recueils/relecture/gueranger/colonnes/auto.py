"""fin2.pkl : propositions sûres (coupure unique, ligature unique) -> auto.json ; le reste -> reste.pkl"""
import pickle,re,json,collections,itertools
from fin2 import bons,norme
from regles import connu
X=pickle.load(open('fin2.pkl','rb'))
def nu(w): return w.strip('.,;:!?*«»()†—"\' ’')
LIG=[('cce','cœ'),('Cce','Cœ'),('Cc','Cœ'),('cc','cœ'),('ce','cœ'),('œ','æ'),('z','æ'),('x','æ'),('ae','æ'),('oe','œ'),('fc','fœ'),('tce','tæ'),('nse','næ'),('a?','æ'),('a;','æ'),('a:','æ'),('Ì','I'),('ì','i')]
def cands(w,lg):
    C=set()
    if lg:
        for a,b in LIG:
            P=[m.start() for m in re.finditer(re.escape(a),w)]
            for p in P: C.add(w[:p]+b+w[p+len(a):])
            if len(P)>1: C.add(w.replace(a,b))
    return C
def coup(w):
    C=set()
    for k in range(1,len(w)):
        C.add((w[:k],w[k:]))
    return C
V={True:set(),False:set()}
def fm(w,lg):
    n=norme(nu(w),lg); return n
def add(w,lg):
    n=fm(w,lg)
    if re.fullmatch(r"[^\W\d_]+(?:'[^\W\d_]+)?",n): V[lg]|={n,n.lower(),n.capitalize()}
for x in X:
    w,lg=x[6],x[5]
    for c in cands(w,lg): add(c,lg)
    for a,b in coup(w): add(a,lg); add(b,lg)
B={lg:bons(V[lg],lg) for lg in V}
def ok(w,lg):
    y=nu(w)
    if not y: return False
    if re.search(r'[a-zà-ÿæœ][A-ZÆŒ]|\d',y): return False
    n=fm(w,lg); return connu(y,lg) and len(n)>0 or n in B[lg] or n.lower() in B[lg] and n[1:]==n[1:].lower() or n.capitalize() in B[lg] and n==n.capitalize()
PET={True:{'a','e','o','ab','ad','ac','at','de','et','ex','in','ne','se','si','te','tu','me','ut','es','id','eo','ea','is','re','os','ob','da','an','tuæ','tua','nos','vos','qui','cum','non','est','per','pro','sub','sua','suo'},False:{'a','à','y','ô','ou','et','le','la','de','du','en','au','un','il','je','me','se','te','ce','ne','si','sa','ma','ta','on','es','où','tu','nu','or','ni','qu','les','des','que','qui','ces','ses','mes','vos','nos','par','sur','son','mon','ton','une','est'}}
def cop(a,b,lg):
    # chaque moitié : mot connu, et les moitiés courtes dans la petite liste
    for z in (a,b):
        y=nu(z).lower()
        if not ok(z,lg) or not (connu(nu(z),lg)): return False
        if len(y)<4 and y not in PET[lg]: return False
    return True
AUTO={}; R=[]; K=collections.Counter()
for x in X:
    w,lg=x[6],x[5]; y=nu(w); av=x[7]
    if re.fullmatch(r'[1-9IVXLi]{1,5}[.,]?\)?',w): K['nombre']+=1; continue
    L={c for c in cands(w,lg) if ok(c,lg)}
    if len(L)==1: AUTO.setdefault('lig',[]).append((x,L.pop())); continue
    m=re.match(r'^(.*[a-zà-ÿæœ][.,;:!?])([A-Za-zÀ-ÿÆŒæœ].*)$',w)
    if m and cop(m[1],m[2],lg): AUTO.setdefault('ponct',[]).append((x,(m[1][:-1]+',' if m[1][-1]=='.' and m[2][0].islower() else m[1])+' '+m[2])); continue
    C={a+' '+b for a,b in coup(w) if cop(a,b,lg) and not re.match(r'[-.,;:]',b)} if len(y)>4 and '-' not in y else set()
    if len(C)==1: AUTO.setdefault('coupe',[]).append((x,C.pop())); continue
    R.append((x,sorted(L|C)))
for k,v in AUTO.items(): print(k,len(v),[(x[6],p) for x,p in v][::max(1,len(v)//50)])
print(K,len(R),collections.Counter(len(x[0][6]) for x in R)); pickle.dump(R,open('reste.pkl','wb')); pickle.dump(AUTO,open('auto.pkl','wb'))
print([(x[6],p[:2]) for x,p in R][::9])
