"""loc.py <liste.tsv: indice|champ, motif regex> <out.png> : planche de vignettes à un endroit du texte"""
import json,re,sys,difflib
from PIL import Image,ImageDraw,ImageFont
from v2 import tome,segments
def charge(f='tout2.json'):
    return json.load(open(f)),json.load(open('h0.json'))['entrees']
def boites(req,a,E):
    """req: [(k,p,q)] -> [(page,box)]"""
    R={};T={};S={}
    for t in(1,2,3): T[t]=tome(t,'b')[0];S[t]={x['p']:x for x in segments(T[t])}
    par={}
    for k,p,q in req: par.setdefault(k,[]).append((p,q))
    for k,L in par.items():
        i,ch=k.split('|');e=E[int(i)];t=e['tome'];g=S[t][e['page_pdf']];s=a[k]
        r=(g['s0'],g['sm'] or g['s0']+260) if ch=='sommaire' else (g['m0'] or g['s0'],g['fin'])
        W=[(m.group().lower(),m.start(),m.end()) for m in re.finditer(r"[^\W\d_]+",s)]
        X=[x for x in T[t][r[0]:r[1]] if x[0][:1].isalpha() or re.search(r'[^\W\d_]',x[0])];m={}
        for tag,i1,i2,b1,b2 in difflib.SequenceMatcher(None,[w[0] for w in W],[re.sub(r'\W','',x[0]).lower() for x in X],autojunk=False).get_opcodes():
            for z in range(i1,i2): m[z]=X[min(b1+z-i1,len(X)-1)]
        for p,q in L:
            n=min((n for n,w in enumerate(W) if w[2]>p),default=len(W)-1);R[k,p]=(t,m[n][1],m[n][2])
    return R
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
def planche(req,a,E,out,C=3,larg=520,H=64,cap=84):
    B=boites(req,a,E);c={}
    for q in range(0,len(req),cap):
        L=req[q:q+cap];im=Image.new('L',(larg*C,H*((len(L)+C-1)//C)),255);d=ImageDraw.Draw(im)
        for n,(k,p,z) in enumerate(L):
            t,pg,b=B[k,p];x0,y0=n%C*larg,n//C*H;f=f'img/{t}-{pg}.png'
            if f not in c:
                if len(c)>8:c.clear()
                c[f]=Image.open(f).convert('L')
            y=b[1]+b[3]/2;xl=int(max(0,b[0]+b[2]/2-240));im.paste(c[f].crop((xl,int(y-22),xl+480,int(y+24))).resize((larg-6,46)),(x0,y0+17))
            s=a[k];d.text((x0+2,y0),(str(q+n)+' '+s[max(0,p-20):p]+'['+s[p:z]+']'+s[z:z+14]).replace('\n','¶'),font=F,fill=0)
        im.save(f'{out}-{q//cap}.png')
if __name__=='__main__':
    a,E=charge();req=[]
    for l in open(sys.argv[1]):
        r=l.rstrip('\n')
        for k,s in a.items():
            for m in re.finditer(r,s): req.append((k,m.start(),m.end()))
    print(len(req));json.dump(req,open(sys.argv[2]+'.json','w'));planche(req,a,E,sys.argv[2])
