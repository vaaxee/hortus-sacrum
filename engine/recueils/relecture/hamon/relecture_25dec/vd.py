"""vd.py <dif.json> <sortie.png> ids… : extraits"""
import json,sys
from PIL import Image,ImageDraw,ImageFont
Z={z['n']:z for z in json.load(open(sys.argv[1]))}; E=json.load(open('h0.json'))['entrees']
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14); I=[int(x) for x in sys.argv[3:]]
W,H=520,62; im=Image.new('L',(W*3,H*((len(I)+2)//3)),255); d=ImageDraw.Draw(im)
for n,i in enumerate(I):
    z=Z[i]; x0,y0=n%3*W,n//3*H; b=z['box']; t=E[int(z['k'].split('|')[0])]['tome']; g=Image.open(f"img/{t}-{z['page']}.png").convert('L')
    y=b[1]+b[3]/2; xl=int(max(0,b[0]+b[2]/2-170)); im.paste(g.crop((xl,int(y-24),xl+340,int(y+26))).resize((W-6,76)).crop((0,16,W-6,60)),(x0,y0+18)); d.text((x0+2,y0),f"{i} {z['av'][-14:]}[{z['w']}]→{z['B']}".replace('\n','¶'),font=F,fill=0)
im.save(sys.argv[2])
