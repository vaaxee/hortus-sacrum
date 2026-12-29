# loc.py tome "p0|texte" … : bande d'image (3 lignes) autour du texte cherché, dans les 10 pages qui suivent p0
import sys,re,difflib,statistics as st
from rb import lignesT
from PIL import Image,ImageDraw
t=int(sys.argv[1]);R=[]
nb=lambda s:re.sub(r'\W','',s.lower())
for q in sys.argv[2:]:
    p0,x=q.split('|');p0=int(p0);x=nb(x);best=(0,)
    for p in range(p0,p0+11):
        L=sorted(lignesT(f't/{t}-{p:03d}.tsv'),key=lambda w:st.median(a[1] for a in w))
        for i,w in enumerate(L):
            s=nb(' '.join(a[4] for a in w)+(' '.join(a[4] for a in L[i+1]) if i+1<len(L) else ''))
            m=difflib.SequenceMatcher(None,s,x,autojunk=False);r=sum(b.size for b in m.get_matching_blocks() if b.size>2)/len(x)
            if r>best[0]: best=(r,p,int(st.median(a[1] for a in w)))
    r,p,y=best;im=Image.open(f'pg/{t}-{p:03d}.png').convert('L');c=im.crop((0,max(0,y-22),im.width-20,min(im.height,y+100)))
    R.append((f'{t}-{p} {q}',c.resize((820,int(c.height*820/c.width)))))
H=sum(c.height+14 for _,c in R);O=Image.new('L',(820,H),255);d=ImageDraw.Draw(O);y=0
for lab,c in R: d.text((2,y),lab.encode('latin1','replace').decode('latin1'),fill=0);O.paste(c,(0,y+13));y+=c.height+14
O.save('mt/locP.png');print(O.size)
