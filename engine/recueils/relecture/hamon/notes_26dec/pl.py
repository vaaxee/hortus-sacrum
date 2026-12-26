import sys;sys.path.insert(0,'py')
import json,textwrap
from PIL import Image,ImageDraw,ImageFont
f=json.load(open('final.json'));F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',19)
T=[]
for k in sys.argv[1:]:
    i=Image.open(f'crop/{k}.png').convert('L');i=i.resize((960,int(i.height*960/i.width)),Image.LANCZOS)
    L=[]
    for j,t in enumerate(f[k]): L+=textwrap.wrap(f'{j+1}. {t}',82)
    h=max(i.height,len(L)*24+6);z=Image.new('L',(1900,h+22),255);d=ImageDraw.Draw(z);d.rectangle((0,0,1900,18),fill=60);d.text((4,0),k,fill=255,font=F)
    z.paste(i,(0,22));[d.text((975,24+24*q),l,fill=0,font=F) for q,l in enumerate(L)];T.append(z)
o=Image.new('L',(1900,sum(z.height for z in T)),255);u=0
for q in T: o.paste(q,(0,u));u+=q.height
o.save('f/z.png');print(o.size)
