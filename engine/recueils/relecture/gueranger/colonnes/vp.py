"""vp.py sortie tome:page ... : pages entières côte à côte"""
import sys
from PIL import Image,ImageDraw
from plz import ft
L=[]
import subprocess; subprocess.run(['sh','dlp.sh',*[':'.join(a.split(':')[:2]) for a in sys.argv[2:]]])
for a in sys.argv[2:]:
    p=a.split(':'); im=Image.open(f'x{int(p[0]):02d}/n{p[1]}.jpg').convert('RGB'); f=(0,1) if len(p)<3 else tuple(float(x) for x in p[2].split('-'))
    im=im.crop((0,int(f[0]*im.height),im.width,int(f[1]*im.height))); im=im.resize((655,int(im.height*655/im.width)),Image.LANCZOS); L.append((a,im))
W=3; cols=[[] for _ in range(W)]; H=[0]*W
for a,im in L:
    c=H.index(min(H)); cols[c].append((a,im)); H[c]+=im.height+14
P=Image.new('RGB',(W*660,max(H)),'white'); d=ImageDraw.Draw(P)
for c in range(W):
    y=0
    for a,im in cols[c]: d.text((c*660,y),a,fill='blue',font=ft); P.paste(im,(c*660,y+13)); y+=im.height+14
P.save(sys.argv[1]); print(P.size)
