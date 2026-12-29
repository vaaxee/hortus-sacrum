# img.py nom t-p:y0-y1 ... : bandes à 300 dpi
import sys
from PIL import Image,ImageDraw
L=[]
for a in sys.argv[2:]:
    q,y=a.split(':');t,p=q.split('-');y0,y1=map(int,y.split('-'))
    im=Image.open(f'pg/{t}-{int(p):03d}.png').convert('L');c=im.crop((0,y0,im.width,min(y1,im.height)));c=c.resize((860,int(c.height*860/c.width)));L.append((q,c))
H=sum(c.height+14 for _,c in L);im=Image.new('L',(860,H),255);d=ImageDraw.Draw(im);y=0
for q,c in L: d.text((3,y+1),q,fill=0);im.paste(c,(0,y+13));y+=c.height+14
im.save(f'mt/{sys.argv[1]}.png')
