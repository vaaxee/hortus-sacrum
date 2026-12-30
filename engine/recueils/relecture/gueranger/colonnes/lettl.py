"""Lit, rouge effacé, ce qui est à droite et à gauche de chaque lettrine : python3 lettl.py <fils> -> lettl/<rang>_{d,g}.tsv"""
import pickle,sys,os,subprocess,json
from concurrent.futures import ThreadPoolExecutor
from ref import *
from PIL import Image,ImageFilter
import numpy as np
def sansrouge(z):
    a=np.asarray(z).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; m=(r-g>45)&(r-b>45)&(r>90)
    m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>0
    a[m]=np.median(a[~m],axis=0) if (~m).any() else 220; return Image.fromarray(a.astype('uint8')).convert('L')
if __name__=='__main__':
    R=pickle.load(open('lett.pkl','rb')); S={}; T={}; J=[]; LG={}
    import glob
    for f in glob.glob('blocs_*.pkl'):
        for n,e,i,b,c,lg,M in pickle.load(open(f,'rb')): LG[(n,i,b,c)]=(lg,e)
    os.makedirs('lettl',exist_ok=True)
    B={}
    for q,(n,i,b,c,x0,y0,x1,y1) in enumerate(R):
        if (n,i,b,c) not in B:
            sc=S[n] if n in S else S.setdefault(n,Scan(n)); mots,g,pl,inf,_=sc.page(i); ms=[mots[k] for k in range(len(mots)) if pl[k] and pl[k][:2]==(b,c)]
            B[(n,i,b,c)]=(min(m[1] for m in ms)-12 if c==0 else int(g)+6, int(g)-4 if c==0 else max(m[3] for m in ms)+14)
        X0,X1=B[(n,i,b,c)]; lg,e=LG[(n,i,b,c)]
        d=(x1+3,y0-14,X1,y1+12); gg=(max(0,X0),y0-14,x0-3,y1+12) if x0-X0>70 else None
        J.append(dict(q=q,n=n,e=e,i=i,b=b,c=c,lg=lg,l=(x0,y0,x1,y1),d=d,g=gg)); T.setdefault((n,i),[]).append(J[-1])
    json.dump(J,open('lettl.json','w'))
    def f(v):
        im=None
        for j in v:
            for k in 'dg':
                o=f"lettl/{j['q']}_{k}"
                if not j[k] or os.path.exists(o+'.tsv') or j[k][2]-j[k][0]<20: continue
                im=im or Image.open(f"x{j['n']:02d}/n{j['i']}.jpg").convert('RGB')
                z=sansrouge(im.crop(j[k])); z=z.resize((z.width*2,z.height*2),Image.BICUBIC); p=Image.new('L',(z.width+40,z.height+40),int(np.median(np.asarray(z)))); p.paste(z,(20,20)); p.save(o+'.png')
                subprocess.run(['tesseract',o+'.png',o,'-l','lat' if j['lg'] else 'fra','--psm','6','tsv'],env={**os.environ,'OMP_THREAD_LIMIT':'1'},stderr=subprocess.DEVNULL)
    with ThreadPoolExecutor(int(sys.argv[1])) as ex: list(ex.map(f,T.values()))
    print('fini',len(J))
