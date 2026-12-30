"""rassemble les cas à trancher ; numérotés de façon stable par (tome, entrée, page, place)"""
import pickle,json,sys,glob
from fus import *
def tous():
    R={}
    for f in ('1_3_4','8','9_10','11','12','13','14','15'):
        res,_=pickle.load(open(f'{D}/res_{f}.pkl','rb')); R.update(res)
    return R
def cas(R):
    out={}
    for k,v in R.items():
        for j in v[6]:
            cla,i,b,lg,a,w,ret,cf,ctx,l=j
            if cla!='doute' or not l: continue
            la=lg=='latin'
            if a and w and cf>=70 and kk(a)!=kk(w) and len(kk(w))>1: t='A'
            elif not a and w and cf>=80 and len(kk(w))>2: t='B'
            elif a and not w and len(kk(a))>3: t='C'
            else: continue
            out[(k[0],k[1])+tuple(l)]=(t,la,a,w,cf,ctx)
    return out
if __name__=='__main__':
    c=cas(tous()); print(len(c),collections.Counter(v[0] for v in c.values()),collections.Counter(k[0] for k in c))
