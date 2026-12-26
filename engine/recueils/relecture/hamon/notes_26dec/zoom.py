import sys
from PIL import Image
# zoom.py k:y0:y1:x0:x1 (fractions en % de la découpe)
L=[]
for a in sys.argv[1:]:
    k,y0,y1,x0,x1=a.split(':');im=Image.open(f'crop/{k}.png').convert('L');w,h=im.size
    L.append(im.crop((int(w*float(x0)/100),int(h*float(y0)/100),int(w*float(x1)/100),int(h*float(y1)/100))))
W=max(i.width for i in L);s=Image.new('L',(W,sum(i.height+12 for i in L)),128);y=0
for i in L: s.paste(i,(0,y));y+=i.height+12
s.save('f/z.png');print(s.size)
