"""planches des mots restants : python3 plm.py fige ; python3 plm.py 0 1 …  Décisions : dec_M.txt"""
import pickle,sys,json,re
from PIL import Image,ImageDraw,ImageFont
if sys.argv[1]=='fige':
    A=pickle.load(open('auto.pkl','rb')); R=pickle.load(open('reste.pkl','rb')); X=[];S=[]
    from fus import cl
    for k in ('lig','ponct'):
        for x,p in A[k]:
            (S if len(cl(x[6]))>4 or 'cc' in x[6] else X).append((x,[p]))
    X+=[(x,[p]) for x,p in A['coupe']]+R; X.sort(key=lambda z:(z[0][0],z[0][2],z[0][3],z[0][4],(z[0][8] or (0,0,0))[2]))
    pickle.dump((S,X),open('cas_M.pkl','wb')); print(len(S),len(X)); sys.exit()
S,X=pickle.load(open('cas_M.pkl','rb')); ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12); W,H=470,66; I={}
for g in map(int,sys.argv[1:]):
    P=Image.new('RGB',(W*4,H*35),'white'); d=ImageDraw.Draw(P)
    for q in range(g*140,min(len(X),g*140+140)):
        x,p=X[q]; k=q-g*140; a,b=k%4*W,k//4*H; B=[z for z in x[10] if z]
        d.rectangle((a,b,a+W-1,b+H-1),outline='gray')
        if B:
            o=B[0]; f=f"x{x[0]:02d}/n{o[0]}.jpg"
            if f not in I: I.clear(); I[f]=Image.open(f).convert('RGB')
            L=[z for z in B if abs(z[2]-o[2])<25]; x0=min(z[1] for z in L);x1=max(z[3] for z in L);y0=min(z[2] for z in L);y1=max(z[4] for z in L)
            if y1-y0<25: y0-=12;y1+=12
            im=I[f].crop((max(0,x0-150),y0-5,x1+150,min(y1,y0+70)+7)); s=min((W-4)/im.width,34/im.height); im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS); P.paste(im,(a+2,b+1)); r=(a+2+(min(150,x0))*s,a+2+(min(150,x0)+x1-x0)*s); d.line((r[0],b+36,r[1],b+36),fill='red',width=2)
        c=x[7]; w=x[6]; d.text((a+2,b+38),f"{q}: {w}"+(f"  → {p[0]}" if p else ''),fill='blue',font=ft); d.text((a+2,b+52),c[:72],fill='black',font=ft)
    P.save(f'm{g}.png')
