import json,sys
from PIL import Image,ImageDraw,ImageFont
from dec import *
X=json.load(open('cas_R.json')); F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13); T={k:v for k,v in tous().items()}
ids=[int(x) for x in open('W.txt').read().split()]; n=54
for g in map(int,sys.argv[1:]):
    W,H=626,104; Y=ids[g*n:g*n+n]; P=Image.new('RGB',(W*3,H*((len(Y)+2)//3)),'white'); d=ImageDraw.Draw(P)
    for q,i in enumerate(Y):
        k,c=X[i]; x0,y0,x1,y1=k[3:]; x,y=q%3*W,q//3*H; im=Image.open(f'x{k[0]:02d}/n{k[2]}.jpg').convert('RGB')
        cx=(x0+x1)//2; z=im.crop((max(0,cx-330),y0-14,cx+330,y1+62)); a=max(0,cx-330); ImageDraw.Draw(z).line((x0-a,y1-y0+16,x1-a,y1-y0+16),fill='red',width=2)
        s=min((W-4)/z.width,(H-20)/z.height); P.paste(z.resize((int(z.width*s),int(z.height*s))),(x+2,y+18))
        t=c[2] if isinstance(c[2],str) else ' '.join(map(str,c[2])); d.text((x+3,y+1),f'{i}: {c[0]}  | {t}'[:88],fill='blue',font=F); d.rectangle((x,y,x+W-1,y+H-1),outline='gray')
    P.save(f'w{g}.png')
