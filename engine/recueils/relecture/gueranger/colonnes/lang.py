"""Segmente un texte en plages latin / français (Viterbi, coût de changement), par lexiques."""
import json,glob,re,collections,unicodedata
R='/home/user/hortus-g/'
def norm(w): 
    w=unicodedata.normalize('NFD',w.lower()); w=''.join(c for c in w if unicodedata.category(c)!='Mn')
    return w.replace('æ','ae').replace('œ','oe').replace('j','i').replace('’',"'")
MOT=re.compile(r"[A-Za-zÀ-ÿœŒæÆ]+")
def compte(ts):
    c=collections.Counter()
    for t in ts:
        for m in MOT.findall(t): c[norm(m)]+=1
    return c
def lat():
    ts=[]
    for f in glob.glob(R+'data/office/breviaire/2026-2027/*.json')+glob.glob(R+'data/office/breviaire/2026-2027/**/*.json'): ts.append(re.sub(r'\\n',' ',open(f).read()))
    return compte(ts)
def fr():
    ts=[]
    for f in glob.glob(R+'data/recueils/chaignon*.json')+glob.glob(R+'data/recueils/hamon*.json')+glob.glob(R+'data/recueils/mois-*.json')+glob.glob(R+'data/recueils/fillion*.json'):
        ts.append(re.sub(r'\\n',' ',open(f).read()))
    return compte(ts)
import math,os,pickle
P=os.path.dirname(__file__)+'/lex.pkl'
if os.path.exists(P): L,F=pickle.load(open(P,'rb'))
else:
    L,F=lat(),fr(); pickle.dump((L,F),open(P,'wb'))
nl,nf=sum(L.values()),sum(F.values())
SUF_L=re.compile(r'(?:orum|arum|ibus|ntur|tur|que|isse|erunt|avit|ium|um|us|am|is|os|as|it|at|ae|em|abat|andum)$')
SUF_F=re.compile(r"(?:ait|aient|eux|euse|eur|eurs|tion|ment|ments|ee|ees|er|ez|ait|ant|ants|oir|oire|ique|aux|ence|ance)$")
def score(m):
    w=norm(m)
    a=(L.get(w,0)+.02)/nl; b=(F.get(w,0)+.02)/nf
    s=math.log(a/b)
    if L.get(w,0)+F.get(w,0)==0:
        s=0
        if SUF_L.search(w): s+=1.2
        if SUF_F.search(w): s-=1.2
        if 'ae' in w: s+=1
        if re.search(r'[éèêçàùâîôû]',m): s-=1.5
    return max(-3,min(3,s))
def plages(t,cout=5):
    ms=list(MOT.finditer(t)); 
    if not ms: return []
    v=[0,0]; bt=[]   # 0 latin 1 français
    for m in ms:
        s=score(m.group()); e=(s,-s); n=[];b=[]
        for k in (0,1):
            if v[k]>=v[1-k]-cout: n.append(v[k]+e[k]);b.append(k)
            else: n.append(v[1-k]-cout+e[k]);b.append(1-k)
        v=n;bt.append(b)
    k=0 if v[0]>v[1] else 1; out=[]
    for i in range(len(ms)-1,-1,-1): out.append(k); k=bt[i][k]
    out.reverse(); r=[]
    for m,k in zip(ms,out):
        if r and r[-1][0]==k: r[-1][2]=m.end(); r[-1][3]+=1
        else: r.append([k,m.start(),m.end(),1])
    return r
