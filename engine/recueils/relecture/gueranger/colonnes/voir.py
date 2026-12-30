"""grande vue : trois lignes, toute la colonne, avec le texte assemblé autour"""
import json,sys
from PIL import Image,ImageDraw,ImageFont
t=sys.argv[1]; ids=[int(x) for x in sys.argv[3:]]; X=json.load(open(f'cas_{t}.json'))
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15); W,H=640,190
P=Image.new('RGB',(W*3,H*((len(ids)+2)//3)),'white'); d=ImageDraw.Draw(P)
for q,i in enumerate(ids):
    k,c,_=X[i]; x0,y0,x1,y1=k[3:]; im=Image.open(f'x{k[0]:02d}/n{k[2]}.jpg').convert('RGB'); cx=(x0+x1)//2
    im2=im.crop((cx-330,y0-55,cx+330,y1+60)); ImageDraw.Draw(im2).line((x0-cx+330,y1-y0+58,x1-cx+330,y1-y0+58),fill='red',width=3)
    s=min((W-6)/im2.width,(H-46)/im2.height); x,y=q%3*W,q//3*H
    P.paste(im2.resize((int(im2.width*s),int(im2.height*s))),(x+2,y+42)); d.text((x+4,y+2),f'{i}: {c[2]} | {c[3]}',fill='blue',font=F); d.text((x+4,y+21),c[5][:78],fill='black',font=F); d.rectangle((x,y,x+W-1,y+H-1),outline='gray')
P.save(sys.argv[2])
