import pickle,glob,sys,collections
a_=sys.argv; sys.argv=['x']
from ref import *
H=[]
for f in sorted(glob.glob('hors_*.pkl')): H+=pickle.load(open(f,'rb'))
H.sort(key=lambda h:h[:3]); SC={}; R=[]
for k,(n,e,i,t,B) in enumerate(H):
    if n not in SC: SC[n]=Scan(n)
    c=[]
    for w,b in zip(t.split(),B):
        if not b: c.append('?'); continue
        mots,g,pl,inf,tete=SC[n].page(b[0]); y=(b[2]+b[4])/2
        q=[x for x in inf if x[0]-6<=y<=x[1]+6]; c.append('B' if q else 'h' if b[2]<.09*SC[n].P[b[0]]['h'] else 'o')
    R.append((k,n,e,i,t,''.join(c)))
pickle.dump(R,open('HC.pkl','wb'))
for r in R: print(r[0],f'{r[1]}/{r[2]} n{r[3]}',r[5][:60],r[4][:70])
