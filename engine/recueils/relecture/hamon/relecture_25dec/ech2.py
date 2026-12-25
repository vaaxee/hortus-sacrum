"""échantillon du texte final : lignes tirées au sort, image au-dessus, texte livré au-dessous"""
import json,random,re,sys
from loc import boites,F
from PIL import Image,ImageDraw
a=json.load(open('tout3.json'));E=json.load(open('h0.json'))['entrees'];random.seed(1225)
ks=[k for k in a if k.endswith('corps')];w=[len(a[k]) for k in ks];req=[]
for k in random.choices(ks,w,k=150):
    s=a[k];p=random.randrange(0,max(1,len(s)-80));m=re.search(r'\W(?=\w)',s[p:]);p+=m.end() if m else 0;req.append((k,p,p+1))
B=boites(req,a,E);H=88
for q in range(0,150,50):
    im=Image.new('L',(1640,H*25),255);d=ImageDraw.Draw(im)
    for n,(k,p,_) in enumerate(req[q:q+50]):
        t,pg,b=B[k,p];g=Image.open(f'img/{t}-{pg}.png').convert('L');y=b[1]+b[3]/2;x0,y0=n%2*820,n//2*H
        c=g.crop((0,int(y-24),g.width,int(y+24)));im.paste(c.resize((812,int(812*c.height/c.width))),(x0,y0+36))
        s=a[k].replace('\n','¶');d.text((x0,y0),f'{q+n} '+s[max(0,p-85):p+5],font=F,fill=0);d.text((x0,y0+17),'   '+s[p+5:p+95],font=F,fill=0)
    im.save(f'ech2-{q//50}.png')
