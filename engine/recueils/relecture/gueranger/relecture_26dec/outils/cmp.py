import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
import pickle,functools
def lev(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
def fin(X,Y):
    """découpe fine d'une plage : [(i0,i1,j0,j1)]"""
    kx=[key(x) for x in X];ky=[key(y) for y in Y]
    @functools.lru_cache(None)
    def f(i,j):
        if i==len(X) and j==len(Y): return 0,()
        best=(1e9,())
        for a,b in((1,1),(1,2),(2,1),(1,0),(0,1),(1,3),(3,1)):
            if i+a>len(X) or j+b>len(Y): continue
            u=''.join(kx[i:i+a]);w=''.join(ky[j:j+b])
            c=lev(u,w)+.4*(a!=b) if a and b else 1+.8*len(u+w)
            if a and b and c>.6*max(len(u),len(w))+.5: c+=2
            r=f(i+a,j+b)
            if c+r[0]<best[0]: best=(c+r[0],((i,i+a,j,j+b),)+r[1])
        return best
    return f(0,0)[1]
v=int(sys.argv[1]); src=sys.argv[2] if len(sys.argv)>2 else W+f'v{v:02d}.json'
es=json.load(open(src))['entrees']
T=[(n,B,index(B)) for n,B in temoins(v)]
res=[];cov=Counter()
for ei,e in enumerate(es):
    if e.get('source') and os.environ.get('OCRSEUL'): continue
    c=e['corps']
    A=[];pos=[]
    for m_ in re.finditer(r'\S+',c):
        if key(m_.group()): A.append(m_.group());pos.append((m_.start(),m_.end()))
    R=defaultdict(dict);RAW={}
    for n,B,idx in T:
        m=aligner(A,B,idx); cov[n]+=len(m)
        for i,j in m.items():
            R[(i,i+1)][n]=norm(B[j]); RAW[(i,i+1,n)]=B[j]
            if m.get(i+1,0)-j>1 and m.get(i+1,0)-j<=7: R[(i+1,i+1)][n]=' '.join(norm(x) for x in B[j+1:m[i+1]]); RAW[(i+1,i+1,n)]=' '.join(B[j+1:m[i+1]])
            elif i+1 in m: R[(i+1,i+1)][n]=''
        for (s,t),(a,b) in lectures(A,B,m).items():
            for i0,i1,j0,j1 in fin(tuple(A[s:t]),tuple(B[a:b])):
                k=(s+i0,s+i1); R[k][n]=' '.join(norm(x) for x in B[a+j0:a+j1]); RAW[(*k,n)]=' '.join(B[a+j0:a+j1])
    cov['ours']+=len(A)
    R={k:r for k,r in R.items() if k[0]!=k[1] or any(r.values())}
    RAW={k:x for k,x in RAW.items() if (k[0],k[1]) in R and R[(k[0],k[1])][k[2]]!=' '.join(norm(x) for x in A[k[0]:k[1]])}
    res.append((ei,e['cle'],e.get('source'),A,pos,dict(R),RAW))
pickle.dump(res,open(D+f'c{v:02d}.pkl','wb'))
print(v,cov)
