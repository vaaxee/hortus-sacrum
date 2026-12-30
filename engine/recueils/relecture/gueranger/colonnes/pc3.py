import pickle,sys
sys.argv=['x']
from ref import *
from PIL import Image,ImageDraw
A,B=pickle.load(open('pctAB.pkl','rb'))
H=[('A',k) for k in (0,2,76,77,86,91,103,105,116,124,155,169,189,205,216,235,361,365,423,146)]+[('B',k) for k in range(len(B))]
from plz import ft
W,h,N=270,86,7; P=Image.new('RGB',(W*N,h*((len(H)+N-1)//N)),'white'); d=ImageDraw.Draw(P); SC={}
for j,(s,k) in enumerate(H):
    o=(A if s=='A' else B)[k]; n,i=o[0],o[2]
    if n not in SC: SC[n]=Scan(n)
    x0,_=boite(SC[n],i,o[3],o[4]); y=o[10][2]
    im=Image.open(f"x{n:02d}/n{i}.jpg").convert('RGB').crop((max(0,x0-30),y-2,x0+330,y+95)).resize((W-2,72),Image.LANCZOS)
    a,b=j%N*W,j//N*h; P.paste(im,(a,b)); d.text((a+2,b+73),f"{s}{k}:{o[7][-16:]} {o[11][min(3,o[6])+1:][:1]}",fill='blue',font=ft)
P.save('z.png')
