"""Lecture de la lettrine elle-même : le rouge seul, noir sur blanc, une lettre -> llet.json"""
import json,subprocess,os,re
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
J=json.load(open('lettl.json')); os.makedirs('llet',exist_ok=True); T={}
for j in J: T.setdefault((j['n'],j['i']),[]).append(j)
def f(v):
    im=Image.open(f"x{v[0]['n']:02d}/n{v[0]['i']}.jpg").convert('RGB'); o={}
    for j in v:
        x0,y0,x1,y1=j['l']; a=np.asarray(im.crop((x0-4,y0-4,x1+4,y1+4))).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
        m=np.clip(255-((r-(g+b)/2)-15)*4,0,255).astype('uint8'); z=Image.new('L',(a.shape[1]+60,a.shape[0]+60),255); z.paste(Image.fromarray(m),(30,30)); z=z.resize((z.width*2//3*1,z.height*2//3*1),Image.LANCZOS); p=f"llet/{j['q']}.png"; z.save(p); s=''
        for psm in ('10','8'):
            s=subprocess.run(['tesseract',p,'-','-l','fra','--psm',psm,'-c','tessedit_char_whitelist=ABCDEFGHIJKLMNOPQRSTUVXYZÆŒÉÈÀ'],env={**os.environ,'OMP_THREAD_LIMIT':'1'},capture_output=True,text=True).stdout.strip()
            if s: break
        o[j['q']]=s
    return o
R={}
with ThreadPoolExecutor(4) as ex:
    for o in ex.map(f,T.values()): R.update(o)
json.dump(R,open('llet.json','w')); print(len(R),sum(1 for v in R.values() if len(v)==1))
