import json,re,glob,collections,sys
D='/home/user/hortus-g/data/'
W=re.compile(r"[^\W\d_]+")
def strs(o):
    if isinstance(o,str): yield o
    elif isinstance(o,list):
        for x in o: yield from strs(x)
    elif isinstance(o,dict):
        for x in o.values(): yield from strs(x)
def mots(fs):
    c=collections.Counter()
    for f in fs:
        for s in strs(json.load(open(f))): c.update(m.lower() for m in W.findall(s))
    return c
la=mots(glob.glob(D+'office/breviaire/**/*.json',recursive=True)); fr=mots(glob.glob(D+'ecriture/*.json'))
print(len(la),len(fr))
LA={w for w,n in la.items() if len(w)>2 and n>=2 and fr[w]*20<n}; FR={w for w,n in fr.items() if len(w)>2 and n>=2 and la[w]*20<n}
def score(p,fen=300,ec=60):
    S=[]
    pv=None
    for m in W.finditer(p):
        w=m[0].lower(); l='L' if w in LA else 'F' if w in FR else None
        if l:
            if pv and pv[1]!=l and m.start()-pv[0]<ec: S.append(m.start())
            pv=(m.start(),l)
    best=i=0
    for j in range(len(S)):
        while S[j]-S[i]>fen: i+=1
        best=max(best,j-i+1)
    return best
src={'orig':[(int(f[-7:-5]),e,x['corps']) for f in sorted(glob.glob('orig/v*.json')) for e,x in enumerate(json.load(open(f))['entrees'])],'final':[(t,e,x) for t,e,k,ti,x,s in json.load(open('final.json'))]}
FK={(t,e) for t,e,_ in src['final']}
for nom in src:
    c=collections.Counter(); T=collections.defaultdict(set)
    for t,e,x in src[nom]:
        for p in x.split('\n\n'):
            s=score(p); c[s]+=1
            if s>=int(sys.argv[1]):
                T[t].add(e)
                if nom=='final' or (t,e) not in FK: print(nom,t,e,s,p[:200].replace('\n','⏎'))
    print(nom,sorted(c.items()),sum(map(len,T.values())),{t:len(v) for t,v in T.items()})
