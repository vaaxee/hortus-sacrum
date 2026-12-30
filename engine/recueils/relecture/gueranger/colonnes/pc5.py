import pickle,sys
sys.argv=['x']
from ref import *
from PIL import Image,ImageDraw
A=pickle.load(open('Q.pkl','rb'));B=[]
H=[('A',k) for k in map(int,'13 25 32 33 37 58 59 62 68 86 87 100 111 117 119 123 129 131 155 161 175 185 210 213 214 219 224 237 241 247 252 256 260 263'.split())]
from plz import ft
W,h,N=270,86,7; P=Image.new('RGB',(W*N,h*((len(H)+N-1)//N)),'white'); d=ImageDraw.Draw(P); SC={}
for j,(s,k) in enumerate(H):
    o=(A if s=='A' else B)[k]; n,i=o[0],o[2]
    if n not in SC: SC[n]=Scan(n)
    x0,_=boite(SC[n],i,o[3],o[4]); y=o[10][2]
    im=Image.open(f"x{n:02d}/n{i}.jpg").convert('RGB').crop((max(0,x0-30),y-2,x0+330,y+95)).resize((W-2,72),Image.LANCZOS)
    a,b=j%N*W,j//N*h; P.paste(im,(a,b)); d.text((a+2,b+73),f"{s}{k}:{o[7][-16:]} {o[11][min(3,o[6])+1:][:1]}",fill='blue',font=ft)
P.save('z2.png')
