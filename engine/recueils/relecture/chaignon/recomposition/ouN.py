# ouN.py lot t préfixe n... : planches des drapeaux, 2 colonnes, numérotées
import json,re,sys
from asm import *
from PIL import Image,ImageDraw
W=json.load(open(sys.argv[1]+'.json'));t=sys.argv[2];pf=sys.argv[3];S=set(sys.argv[4:]);C=[];LL={}
def L(p):
    if p not in LL: LL[p]=[(st.median(q[1] for q in l),' '.join(q[4] for q in l)) for l in lignesT(f't/{t}-{p:03d}.tsv')]
    return LL[p]
for w in W:
    for i,(p,s,*_) in enumerate(w['P']):
        for m in re.finditer(r'⟦(\d+):([^⟧]*)⟧',s):
            if m[1] in S:
                cl=lambda z:re.sub(r'⟦\d+:([^¦]*)[^⟧]*⟧',r'\1',z)
                x=cl(s[:m.start()])[-28:]+' '+m[2].split('¦')[1]+cl(s[m.end():])[:8];best=(0,)
                for pp in range(p,min(p+6,600)):
                    q=L(pp)
                    for k,(y,l) in enumerate(q):
                        z=l+' '+(q[k+1][1] if k+1<len(q) else '')
                        r=sum(b.size for b in difflib.SequenceMatcher(None,x,z,autojunk=False).get_matching_blocks() if b.size>2)/len(x)
                        if r>best[0]+.02: best=(r,pp,int(y))
                if len(best)>1:
                    im=Image.open(f'pg/{t}-{best[1]:03d}.png').convert('L');c=im.crop((0,max(0,best[2]-14),im.width-20,best[2]+96));C.append((m[1],c.resize((740,int(c.height*740/c.width)))))
k=0
for a in range(0,len(C),32):
    D=C[a:a+32];h=max(c.height for _,c in D)+3;O=Image.new('L',(1500,h*((len(D)+1)//2)),255);d=ImageDraw.Draw(O)
    for i,(n,c) in enumerate(D):
        x,y=(i%2)*752,(i//2)*h;O.paste(c,(x,y));d.rectangle((x,y,x+26,y+12),fill=255);d.text((x+2,y+1),n,fill=0)
    O.save(f'mt/{pf}{k}.png');k+=1
print(len(C),k)
