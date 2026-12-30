"""Lettrines (encre rouge) des colonnes refaites : boîte de chaque lettrine."""
import pickle,sys,json,collections
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from ref import *
def rouge(z):
    a=np.asarray(z).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    return (r-g>45)&(r-b>45)&(r>90)
def page(t):
    n,i,cols=t; im=Image.open(f'{D}/x{n:02d}/n{i}.jpg').convert('RGB'); m=rouge(im); out=[]
    m=nd.binary_closing(m,np.ones((3,3)),iterations=2); L,k=nd.label(m,np.ones((3,3)))
    for s in nd.find_objects(L):
        y0,y1,x0,x1=s[0].start,s[0].stop,s[1].start,s[1].stop
        if not(45<=y1-y0<=190 and 14<=x1-x0<=190): continue
        for (b,c,X0,X1,Y0,Y1) in cols:
            if X0-60<=(x0+x1)/2<=X1 and Y0-40<=(y0+y1)/2<=Y1: out.append((n,i,b,c,x0,y0,x1,y1)); break
    return out
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    P=collections.OrderedDict(); S={}
    for f in sys.argv[1:]:
        for n,e,i,b,c,lg,M in pickle.load(open(f'blocs_{f}.pkl','rb')):
            sc=S[n] if n in S else S.setdefault(n,Scan(n)); mots,g,pl,inf,_=sc.page(i); y0,y1,*_=inf[b]; ms=[mots[k] for k in range(len(mots)) if pl[k] and pl[k][:2]==(b,c)]
            P.setdefault((n,i),[]).append((b,c,min(m[1] for m in ms) if c==0 else int(g),int(g) if c==0 else max(m[3] for m in ms),y0,y1))
    with ProcessPoolExecutor(3) as ex: R=[z for r in ex.map(page,[(n,i,v) for (n,i),v in P.items()],chunksize=20) for z in r]
    pickle.dump(R,open('lett.pkl','wb')); print(len(P),len(R),collections.Counter(z[0] for z in R)); print(collections.Counter((z[7]-z[5])//10*10 for z in R))
