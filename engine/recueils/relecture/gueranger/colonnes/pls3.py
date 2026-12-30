import json,sys,re
from regles import connu
def sure(r): return bool(re.fullmatch(r'[a-zæœ]*[æœ][a-zæœ]*',r[0])) and r[4].split('|')[0] in('doute','lig') and connu(r[0],r[1])   # æ, œ : 0 faute sur 80 vérifiés
from dec import *; from PIL import Image,ImageDraw,ImageFont
if sys.argv[1]=='fige':
    out=[]
    import glob,pickle
    old=json.load(open('cas_S.json')) if __import__('os').path.exists('cas_S.json') else []; vu={(tuple(a),b[0]) for a,b in old}; out=old
    R={}
    for f in sys.argv[2:]: R.update(pickle.load(open(f'res_{f}.pkl','rb'))[0])
    for k,v in sorted(R.items()):
        for r in v[8]:
            if r[3] and not sure(r) and (tuple(k)+tuple(r[3]),r[0]) not in vu: out.append([list(k)+list(r[3]),[r[0],r[1],r[4]]])
    json.dump(out,open('cas_S.json','w'),ensure_ascii=False); print(len(out)); sys.exit()
X=json.load(open('cas_S.json')); F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
for g in map(int,sys.argv[1:]):
    W,H=376,74; Y=X[g*125:g*125+125]; P=Image.new('RGB',(W*5,H*((len(Y)+4)//5)),'white'); d=ImageDraw.Draw(P); C={}
    for q,(k,c) in enumerate(Y):
        x0,y0,x1,y1=k[3:]; x,y=q%5*W,q//5*H; f=(k[0],k[2]); im=C.get(f) or C.setdefault(f,Image.open(f'x{f[0]:02d}/n{f[1]}.jpg').convert('RGB'))
        cx=(x0+x1)//2; h=max(200,(x1-x0)//2+40); z=im.crop((cx-h,y0-9,cx+h,y1+9)); ImageDraw.Draw(z).line((x0-cx+h,z.height-2,x1-cx+h,z.height-2),fill='red',width=3)
        s=min((W-4)/z.width,(H-20)/z.height); P.paste(z.resize((int(z.width*s),int(z.height*s))),(x+2,y+18)); d.text((x+3,y+1),f'{g*125+q}: {c[0]}',fill='blue',font=F); d.rectangle((x,y,x+W-1,y+H-1),outline='gray')
    P.save(f'r{g}.png')
