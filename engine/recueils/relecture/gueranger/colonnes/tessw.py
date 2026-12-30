"""Quatrième lecture, rouge effacé (lettrines et filets) : les lignes voisines d'une lettrine se lisent alors dans l'ordre.
python3 tessw.py <fils>  : colonnes où ano.json signale un écart."""
import json,os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from ref import *
from PIL import Image
import numpy as np
from collections import OrderedDict
def sansrouge(z):
    a=np.asarray(z).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    m=(r-g>45)&(r-b>45)&(r>90)
    from PIL import ImageFilter
    m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(7)))>0
    fond=np.median(a[~m],axis=0) if (~m).any() else [230,220,200]
    a[m]=fond; return Image.fromarray(a.astype('uint8'))
def f(t):
    n,i,taches=t; im=Image.open(f'{D}/x{n:02d}/n{i}.jpg').convert('RGB')
    for b,c,(x0,y0,x1,y1),lang in taches:
        o=f'{D}/x{n:02d}/w{i}_{b}_{c}'
        if os.path.exists(o+'.tsv'): continue
        z=sansrouge(im.crop((x0,y0,x1,y1))).convert('L'); z=z.resize((z.width*2,z.height*2),Image.BICUBIC); z.save(o+'.png')
        subprocess.run(['tesseract',o+'.png',o,'-l',lang,'--psm','6','tsv'],env={**os.environ,'OMP_THREAD_LIMIT':'1'},stderr=subprocess.DEVNULL); os.remove(o+'.png')
if __name__=='__main__':
    A=json.load(open('ano.json')); K=OrderedDict()
    for n,e,i,b,c,lg,*_ in A: K.setdefault((n,i),{})[(b,c)]=lg
    T=[]; S={}
    for (n,i),d in K.items():
        sc=S[n] if n in S else S.setdefault(n,Scan(n)); mots,g,pl,inf,tete=sc.page(i); t=[]
        for (b,c),lg in d.items():
            y0,y1,*_=inf[b]; x0,_=boite(sc,i,b,c); ms=[mots[k] for k in range(len(mots)) if pl[k] and pl[k][:2]==(b,c)]
            X1=max(m[3] for m in ms); t.append((b,c,(x0,max(0,y0-8),min(X1+8,int(g)-3) if c==0 else X1+12,y1+8),'lat' if lg else 'fra'))
        T.append((n,i,t))
    print(len(T),sum(len(t[2]) for t in T),flush=True)
    if len(sys.argv)>2: T=[t for t in T if t[:2] in [tuple(map(int,x.split(','))) for x in sys.argv[2:]]]
    with ThreadPoolExecutor(int(sys.argv[1])) as ex: list(ex.map(f,T))
    print('fini')
