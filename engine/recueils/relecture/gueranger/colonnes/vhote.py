import pickle,glob,collections
from ref import kk
BL=collections.defaultdict(collections.Counter)
for f in glob.glob('blocs_*.pkl'):
    for n,e,i,b,cc,lg,M in pickle.load(open(f,'rb')):
        for m in M:
            for w in m[0].split():
                for j in (i-1,i,i+1): BL[(n,e,j)][kk(w)]+=1
for f in sorted(glob.glob('hote_*.pkl')):
    for n,e,i,L in pickle.load(open(f,'rb')):
        X=[w for w,c in L if c in 'Bb']
        if not X: continue
        m=[w for w in X if len(kk(w))>2 and not BL[(n,e,i)][kk(w)]]
        if m: print(n,e,i,len(X),'absents:',' '.join(m)[:500])
