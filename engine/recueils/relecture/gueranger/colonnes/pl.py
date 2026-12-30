"""planche : pl.py sortie fichier.pkl[,...] début fin filtre"""
import pickle,sys
from PIL import Image,ImageDraw,ImageFont
import os
D=os.path.dirname(os.path.abspath(__file__))
def planche(J,o,cols=4):
    W,H=470,96; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15); n=len(J); L=(n+cols-1)//cols
    P=Image.new('RGB',(W*cols,H*L),'white'); d=ImageDraw.Draw(P); C={}
    for q,(idx,n_,v,w,l) in enumerate(J):
        x,y=q%cols*W,q//cols*H
        im=C.get((n_,l[0])) or C.setdefault((n_,l[0]),Image.open(f'{D}/x{n_:02d}/n{l[0]}.jpg').convert('RGB'))
        cx=(l[1]+l[3])//2; hw=max(230,(l[3]-l[1])//2+60); k=im.crop((cx-hw,l[2]-14,cx+hw,l[4]+14)); ImageDraw.Draw(k).line((l[1]-cx+hw,k.height-3,l[3]-cx+hw,k.height-3),fill='red',width=3)
        s=min((W-6)/k.width,66/k.height); P.paste(k.resize((int(k.width*s),int(k.height*s))),(x+2,y+24)); d.text((x+4,y+3),f'{idx}: {v} | {w}',fill='blue',font=F); d.rectangle((x,y,x+W-1,y+H-1),outline='gray')
    P.save(o)
