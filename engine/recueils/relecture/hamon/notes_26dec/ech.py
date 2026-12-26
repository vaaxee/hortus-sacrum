import sys;sys.path.insert(0,'py')
import json,random,textwrap
from PIL import Image,ImageDraw,ImageFont
f=json.load(open('final.json'));seed=int(sys.argv[1]);n=int(sys.argv[2])
R=random.Random(seed);ks=R.sample(sorted(k for k in f if f[k]),n)
print(sum(len(f[k]) for k in ks),'notes',n,'pages')
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',19)
T=[]
for k in ks:
    try: i=Image.open(f'crop/{k}.png').convert('L')
    except Exception: print('pas de decoupe',k);continue
    i=i.resize((960,int(i.height*960/i.width)),Image.LANCZOS)
    L=[]
    for j,t in enumerate(f[k]): L+=textwrap.wrap(f'{j+1}. {t}',82)
    h=max(i.height,len(L)*24+6);z=Image.new('L',(1900,h+22),255);d=ImageDraw.Draw(z);d.rectangle((0,0,1900,18),fill=60);d.text((4,0),k,fill=255,font=F)
    z.paste(i,(0,22));[d.text((975,24+24*q),l,fill=0,font=F) for q,l in enumerate(L)];T.append(z)
p=0;y=0;P=[]
for z in T:
    if P and y+z.height>1750:
        o=Image.new('L',(1900,y),255);u=0
        for q in P: o.paste(q,(0,u));u+=q.height
        o.save(f'f/e{p}.png');p+=1;P=[];y=0
    P.append(z);y+=z.height
o=Image.new('L',(1900,y),255);u=0
for q in P: o.paste(q,(0,u));u+=q.height
o.save(f'f/e{p}.png');print(p+1,'planches')
