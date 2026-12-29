# pts.py N tome : tous les alinéas numérotés, vignettes du début de ligne, sur 2 colonnes
import sys,re,json,difflib,statistics as st
from rb import lignesT
from PIL import Image,ImageDraw
lot,t=int(sys.argv[1]),int(sys.argv[2]);r=json.load(open(f'r{lot}.json'));nb=lambda s:re.sub(r'\W','',s.lower());R=[]
K=list(map(int,r));
for i,p0 in enumerate(K):
    p1=K[i+1] if i+1<len(K) else p0+12
    bl=r[str(p0)]['corps'].split('### Notes')[0].split('\n\n')
    L=[(p,w) for p in range(p0,min(p1+1,546)) for w in sorted(lignesT(f't/{t}-{p:03d}.tsv'),key=lambda w:st.median(a[1] for a in w))]
    # candidats de la page : ligne commençant par un chiffre
    for b in bl:
        m=re.match(r'(\d)° (.{25,60})',b)
        if not m: continue
        x=nb(m[2])[:26]
        best=max(((sum(c.size for c in difflib.SequenceMatcher(None,nb(' '.join(a[4] for a in w))[:32],x,autojunk=False).get_matching_blocks() if c.size>1),j) for j,(p,w) in enumerate(L)))
        p,w=L[best[1]];y=int(st.median(a[1] for a in w));im=Image.open(f'pg/{t}-{p:03d}.png').convert('L')
        x0=min(a[0] for a in w);R.append((f'{p0}/{p} [{m[1]}]',im.crop((max(0,x0-60),max(0,y-14),max(0,x0-60)+420,y+44))))
    seen={}
n=(len(R)+1)//2;O=Image.new('L',(1000,n*62),255);d=ImageDraw.Draw(O)
for k,(l,c) in enumerate(R):
    X=0 if k<n else 500;Y=(k%n)*62;d.text((X+2,Y+20),l,fill=0);O.paste(c,(X+80,Y))
O.save(f'mt/pt{lot}.png');print(len(R),O.size)
