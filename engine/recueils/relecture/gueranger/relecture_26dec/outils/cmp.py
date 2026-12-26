import sys; sys.path.insert(0,__file__.rsplit('/',1)[0])
from lib import *
import pickle
v=int(sys.argv[1]); src=sys.argv[2] if len(sys.argv)>2 else W+f'v{v:02d}.json'
es=json.load(open(src))['entrees']
T=[(n,B,index(B)) for n,B in temoins(v)]
res=[];cov=Counter()
for ei,e in enumerate(es):
    if e.get('source') and v>=8: pass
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
        for (s,t),(a,b) in lectures(A,B,m).items(): R[(s,t)][n]=' '.join(norm(x) for x in B[a:b]); RAW[(s,t,n)]=' '.join(B[a:b])
    cov['ours']+=len(A)
    R={k:r for k,r in R.items() if k[0]!=k[1] or any(r.values())}
    RAW={k:x for k,x in RAW.items() if (k[0],k[1]) in R and R[(k[0],k[1])][k[2]]!=' '.join(norm(x) for x in A[k[0]:k[1]])}
    res.append((ei,e['cle'],e.get('source'),A,pos,dict(R),RAW))
pickle.dump(res,open(D+f'c{v:02d}.pkl','wb'))
print(v,cov)
