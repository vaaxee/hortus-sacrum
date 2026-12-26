"""petites.py v : planches serrées (4 colonnes, 104 cas) avec une proposition numérotée ; prop_<v>.tsv = n, k, avant, proposition"""
import ast; from sheet import *; import pickle
v=int(sys.argv[1]);C={r[0]:r for r in pickle.load(open(D+f'c{v:02d}.pkl','rb'))}
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
P=[]
def f_(s): return re.sub(r'pra\?','præ',s)
for l in open(D+f'r2o_{v}.txt'):
    m=re.match(r'(\S+:\S+) (\{.*?\}) \|',l)
    if not m or l.count(':')<2: continue
    d=ast.literal_eval(m.group(2)); a=next(iter(d)).split(' → ')[0]
    if not d: continue
    c=sorted(d.items(),key=lambda x:-x[1].count('+')); P.append((m.group(1),a,f_(c[0][0].split(' → ')[1]),[x[0].split(' → ')[1] for x in c[1:]]))
T=[]
for n,(k,a,b,au) in enumerate(P):
    _,ei,s=map(int,k.split(':')); A=C[ei][3]; q=situe(v,A,s,s+1); im=Image.new('RGB',(500,66),'white');d=ImageDraw.Draw(im)
    if q:
        G=page(v,q[0]);z=300/72;x=(q[1]+q[3])/2*z;y=(q[2]+q[4])/2*z;x0=int(max(0,min(x-250,G.width-500)))
        im.paste(G.crop((x0,int(y-22),x0+500,int(y+24))),(0,19)); d.line([(x-x0,60),(x-x0,66)],fill='red',width=3)
    d.text((2,1),f'{n} [{A[s]}] {b}'[:62]+('' if q else ' ???'),fill='blue',font=F); T.append(im)
open(D+f'prop_{v}.tsv','w').write(''.join(f'{n}\t{k}\t{a}\t{b}\t{"/".join(au)}\n' for n,(k,a,b,au) in enumerate(P)))
for n in range(0,len(T),104):
    X=T[n:n+104];S=Image.new('RGB',(2020,((len(X)+3)//4)*69),'white')
    for i,im in enumerate(X): S.paste(im,((i%4)*505,(i//4)*69))
    S.save(D+f'pl_{v}_{n//104}.png')
print(len(P))
