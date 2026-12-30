import pickle,glob,sys
from PIL import Image,ImageDraw
from plz import ft
H=[]
for f in sorted(glob.glob('hors_*.pkl')): H+=pickle.load(open(f,'rb'))
H.sort(key=lambda h:h[:3])
K=[]
for a in sys.argv[2].split(','):
    p=a.split('-'); K+=range(int(p[0]),int(p[-1])+1)
C=3; W=660; cols=[[] for _ in range(C)]; ht=[0]*C; I={}
for k in K:
    n,e,i,t,B=H[k]; B=[b for b in B if b]
    import os
    B=[b for b in B if os.path.exists(f'x{n:02d}/n{b[0]}.jpg')]; f=f'x{n:02d}/n{i}.jpg'
    if not B and not os.path.exists(f): print('sans image',k,n,i,t[:80]); continue
    im=Image.open(f if os.path.exists(f) else f'x{n:02d}/n{B[0][0]}.jpg').convert('RGB')
    if B:
        i=B[0][0]; im=Image.open(f'x{n:02d}/n{i}.jpg').convert('RGB'); y0=min(b[2] for b in B if b[0]==i); y1=max(b[4] for b in B if b[0]==i); y1=min(y1,y0+260); im=im.crop((0,max(0,y0-60),im.width,y1+60))
    else: im=im.crop((0,0,im.width,20))
    s=W/im.width; im=im.resize((W,int(im.height*s)),Image.LANCZOS); d=ImageDraw.Draw(im)
    if B:
        for b in B:
            if b[0]==i and b[4]<=y1+60: d.line((b[1]*s,(b[4]-max(0,y0-60)+2)*s,b[3]*s,(b[4]-max(0,y0-60)+2)*s),fill='red')
    c=ht.index(min(ht)); cols[c].append((im,f'{k}: t{n} e{e} n{i} {t[:80]}')); ht[c]+=im.height+16
P=Image.new('RGB',(W*C+8,max(ht)),'white'); d=ImageDraw.Draw(P)
for c in range(C):
    y=0
    for im,t in cols[c]: d.text((c*(W+4)+2,y),t,fill='blue',font=ft); P.paste(im,(c*(W+4),y+14)); y+=im.height+16
P.save(sys.argv[1]); print(P.size)
