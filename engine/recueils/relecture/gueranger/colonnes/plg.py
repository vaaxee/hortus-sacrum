from PIL import Image,ImageDraw,ImageFont
ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
def planche(L,out,W=380,H=58,N=5,av=60,ap=80):
    """L = [(n,(i,x0,y0,x1,y1),étiquette)]"""
    P=Image.new('RGB',(W*N,H*((len(L)+N-1)//N)),'white'); d=ImageDraw.Draw(P); I={}
    for k,(n,o,t) in enumerate(L):
        a,b=k%N*W,k//N*H; f=f"x{n:02d}/n{o[0]}.jpg"
        if f not in I: I.clear(); I[f]=Image.open(f).convert('RGB')
        im=I[f].crop((max(0,o[1]-av),o[2]-7,o[3]+ap,min(o[4],o[2]+75)+7)); s=min((W-4)/im.width,40/im.height); im=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.LANCZOS)
        P.paste(im,(a+2,b+1)); r=a+2+(min(av,o[1])*s); d.line((r,b+42,r+(o[3]-o[1])*s,b+42),fill='red'); d.rectangle((a,b,a+W-1,b+H-1),outline='gray'); d.text((a+2,b+43),t[:56],fill='blue',font=ft)
    P.save(out)
