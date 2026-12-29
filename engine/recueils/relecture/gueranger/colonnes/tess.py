"""Lecture neuve de chaque colonne : une image par colonne et par bande, Tesseract dans la langue de la colonne."""
import subprocess,os,sys
from concurrent.futures import ThreadPoolExecutor
from ref import *
from PIL import Image
res,_=pickle.load(open(D+'/res.pkl','rb'))
def f(a):
    n,i,taches=a
    try: im=Image.open(f'{D}/x{n:02d}/n{i}.jpg').convert('RGB')
    except Exception as e: return print('image',n,i,e)
    for b,c,(x0,y0,x1,y1),lang in taches:
        o=f'{D}/x{n:02d}/t{i}_{b}_{c}'
        if os.path.exists(o+'.txt'): continue
        z=im.crop((x0,y0,x1,y1)).split()[0]; z=z.resize((z.width*2,z.height*2),Image.LANCZOS); z.save(o+'.png')   # canal rouge : la lettrine orange s'y efface
        z=im.crop((x0,y0,x1,y1)).convert('L'); z=z.resize((z.width*2,z.height*2),Image.LANCZOS); z.save(o+'.png')
        subprocess.run(['tesseract',o+'.png',o,'-l',lang,'--psm','6'],env={**os.environ,'OMP_THREAD_LIMIT':'1'},stderr=subprocess.DEVNULL); os.remove(o+'.png')
T=[]
for n in (1,3,4,8,9,10,11,12,13,14,15):
    if len(sys.argv)>2 and n not in map(int,sys.argv[2:]): continue
    sc=Scan(n); ps=sorted({i for k,v in res.items() if k[0]==n and not v[2] for *_,rs,s in v[3] for p,q,m in rs for i in range(p,q+1)})
    for i in ps:
        mots,g,pl,inf,tete=sc.page(i); t=[]
        for b,(y0,y1,(x,y)) in enumerate(inf):
            if x*y>=0: continue
            for c in (0,1):
                ms=[mots[k] for k in range(len(mots)) if pl[k] and pl[k][:2]==(b,c)]
                if not ms: continue
                gg=int(g); X0=min(m[1] for m in ms); X1=max(m[3] for m in ms)
                box=(max(0,X0-12),y0-8,min(X1+8,gg-3) if not c else X1+12,y1+8) if c==0 else (max(gg+5,X0-10),y0-8,X1+12,y1+8)
                t.append((b,c,box,'lat' if (x,y)[c]>0 else 'fra'))
        if t: T.append((n,i,t))
print(len(T),sum(len(t) for *_,t in T),flush=True)
with ThreadPoolExecutor(int(sys.argv[1])) as ex: list(ex.map(f,T))
print('fini')
