import pickle,glob,re,sys
from PIL import Image,ImageDraw
from plz import ft
O=[];fin=0
for f in sorted(glob.glob('blocs_*.pkl')):
    for n,e,i,b,c,lg,M in pickle.load(open(f,'rb')):
        X=[m[1] for m in M if m[1]]
        if not X: continue
        bx=(min(x[1] for x in X),max(x[3] for x in X))
        for q,m in enumerate(M):
            if re.search(r'\w[-~]$',m[0]) and m[1]:
                if q>=len(M)-1: fin+=1; continue
                if re.match(r"(Jésus|Saint|Sainte|Notre|Esprit|l'Esprit|ci|Christ)-$",m[0]): continue
                O.append((n,e,i,b,c,q,m[0],m[1],bx,[y[0] for y in M[max(0,q-2):q+7]]))
print(len(O),'fins de bloc',fin); pickle.dump(O,open('TI.pkl','wb'))
W,H,N=620,112,3; I={}
g=int(sys.argv[1]); O=O[g*57:g*57+57]
P=Image.new('RGB',(W*N,H*((len(O)+N-1)//N)),'white'); d=ImageDraw.Draw(P)
for k,o in enumerate(O):
    a,b=k%N*W,k//N*H; im=Image.open(f"x{o[0]:02d}/n{o[2]}.jpg").convert('RGB').crop((int(o[8][0])-15,int(o[7][2])-5,int(o[8][1])+20,int(o[7][2])+108)); s=min((W-4)/im.width,94/im.height); im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS); P.paste(im,(a+1,b)); d.rectangle((a,b,a+W-1,b+H-1),outline='gray'); d.text((a+2,b+96),f"{g*57+k} t{o[0]} e{o[1]} n{o[2]}: {' '.join(o[9])}"[:100],fill='blue',font=ft)
P.save(f'ti{g}.png')
