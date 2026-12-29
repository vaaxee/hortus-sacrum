# som.py bN tome : bandes des sommaires (lignes « I. … » en petit corps avant le premier point) quand ils suivent une introduction
import json,re,sys,statistics as st
from med import *
from PIL import Image
t=int(sys.argv[2]);W=json.load(open(sys.argv[1]+'.json'));sol=set(map(int,sys.argv[3:]));R=[]
for w in W:
    if sol and w['p'] not in sol: continue
    for p in range(w['p'],w['p']+4):
        A=sorted(((st.median(x[1] for x in l),' '.join(x[4] for x in l)) for l in lignesT(f't/{t}-{p:03d}.tsv')))
        if p==w['p']: A=[a for a in A if a[0]>[y for y,s in A if TIT.search(s)][0]]
        k=next((y for y,s in A if re.match(r'^\W*\S{2,4} P\.',s)),None)
        z=[y for y,s in A if re.match(r'^\W*[I1lH]{1,3}[.,] ?[A-Z]',s) and (k is None or y<k)]
        if z: 
            im=Image.open(f'pg/{t}-{p:03d}.png').convert('L');c=im.crop((0,int(z[0])-14,im.width-20,int(min(k or 9999,z[-1]+90))));R.append(c.resize((800,int(c.height*800/c.width))));print(w['p'],p)
        if k: break
O=Image.new('L',(800,sum(r.height+10 for r in R)),255);y=0
for r in R:O.paste(r,(0,y));y+=r.height+10
O.save('mt/som.png')
