"""fin de mot agrandie + mot suivant"""
from PIL import Image,ImageDraw,ImageFont
ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
def fins(L,out,W=190,H=62,N=10,g=70,dr=75):
    P=Image.new('RGB',(W*N,H*((len(L)+N-1)//N)),'white'); d=ImageDraw.Draw(P); I={}
    for k,(n,o,t) in enumerate(L):
        a,b=k%N*W,k//N*H; f=f"x{n:02d}/n{o[0]}.jpg"
        if f not in I: I.clear(); I[f]=Image.open(f).convert('RGB')
        yb=min(o[4],o[2]+60)
        im=I[f].crop((o[3]-g,yb-34,o[3]+dr,yb+14)).resize((W-4,48),Image.LANCZOS); P.paste(im,(a+1,b)); d.rectangle((a,b,a+W-1,b+H-1),outline='gray'); d.text((a+2,b+48),t[:32],fill='blue',font=ft)
    P.save(out)
