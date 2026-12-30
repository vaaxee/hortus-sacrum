import json,sys
from PIL import Image,ImageDraw,ImageFont
P_=sys.argv[1]; X=json.load(open(f'cas_O{P_}.json')); ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); W,H=450,80; I={}
for g in map(int,sys.argv[2:]):
    P=Image.new('RGB',(W*4,H*30),'white'); d=ImageDraw.Draw(P)
    for q in range(g*120,min(len(X),g*120+120)):
        n,e,i,b,c,lg,av,_,ws,ap=X[q]; k=q-g*120; a,y=k%4*W,k//4*H; f=f'x{n:02d}/n{i}.jpg'
        if f not in I: I.clear(); I[f]=Image.open(f).convert('RGB')
        B=ws[0][4]; im=I[f].crop((B[1]-330,B[2]-42,B[1]+420,B[2]+66)); im=im.resize((420,60),Image.LANCZOS); P.paste(im,(a+2,y+1)); s=.56
        d.rectangle((a+2+330*s,y+1+40*s,a+2+(330+B[3]-B[1])*s,y+1+(42+B[4]-B[2])*s),outline='red')
        d.text((a+2,y+62),f"{q}: {' '.join(av)[-30:]} << {' '.join(w[0] for w in ws)[:26]} >> {' '.join(ap)[:26]}",fill='blue',font=ft); d.rectangle((a,y,a+W-1,y+H-1),outline='gray')
    P.save(f'o{g}.png')
