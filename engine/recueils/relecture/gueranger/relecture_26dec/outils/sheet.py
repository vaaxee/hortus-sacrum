from lib import *
import subprocess,os,pickle
from PIL import Image,ImageDraw,ImageFont
_B={}
def boxes(v):
    if v in _B: return _B[v]
    f=D+f'bb{v:02d}.pkl'
    if not os.path.exists(f):
        s=subprocess.run(['pdftotext','-bbox',D+f'gup/{v:02d}/v.pdf','-'],capture_output=True,text=True).stdout
        W_=[];p=0
        for l in s.split('\n'):
            if '<page ' in l: p+=1
            m=re.search(r'xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*)</word>',l)
            if m and key(html.unescape(m[5])): W_.append((p,*[float(m[i]) for i in range(1,5)],html.unescape(m[5])))
        ix=defaultdict(list)
        K=[key(w[5]) for w in W_]
        for i in range(len(K)-1): ix[(K[i],K[i+1])].append(i)
        pickle.dump((W_,ix),open(f,'wb'))
    _B[v]=pickle.load(open(f,'rb')); return _B[v]
def situe(v,A,s,t):
    """page et boîte du mot A[s:t], par vote des bigrammes voisins (à ±12 mots)"""
    W_,ix=boxes(v); K=[key(x) for x in A]; c=Counter()
    for i in range(max(0,s-14),min(len(K)-1,t+14)):
        for j in ix.get((K[i],K[i+1]),()): c[j-i]+=1
    if not c: return None
    # regrouper diagonales voisines
    best=max(c,key=lambda d:sum(c.get(d+e,0) for e in range(-3,4)))
    if sum(c.get(best+e,0) for e in range(-3,4))<5: return None
    # ancre la plus proche
    cand=[]
    for i in range(max(0,s-14),min(len(K)-1,t+14)):
        for j in ix.get((K[i],K[i+1]),()):
            if abs(j-i-best)<=4: cand.append((min(abs(i+1-s),abs(i-t)),i,j))
    _,i,j=min(cand)
    jj=j+1+(s-i-1) if i<s else j-(i-t)-1
    jj=max(0,min(len(W_)-1,jj)); return W_[jj]
_P={}
def page(v,p,dpi=300):
    k=(v,p)
    if k not in _P:
        if len(_P)>8: _P.clear()
        o=D+f'pg_{v}_{p}'
        subprocess.run(['pdftoppm','-r',str(dpi),'-f',str(p),'-l',str(p),'-png','-singlefile',D+f'gup/{v:02d}/v.pdf',o]); _P[k]=Image.open(o+'.png').convert('RGB'); os.remove(o+'.png')
    return _P[k]
def planche(items,nom,cols=2,haut=32,H0=126):
    """items : (num, v, A, s, t, légende)"""
    F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
    T=[]
    for num,v,A,s,t,leg in items:
        b=situe(v,A,s,t)
        im=Image.new('RGB',(960,H0+24),'white');d=ImageDraw.Draw(im)
        if b:
            P=page(v,b[0]);z=300/72
            y=(b[2]+b[4])/2*z;x=(b[1]+b[3])/2*z
            c=P.crop((int(0),int(y-26),P.width,int(y+haut)));
            c=c.resize((960,int(c.height*960/c.width)));im.paste(c,(0,26)); d.line([(x*960/P.width,26+c.height),(x*960/P.width,26+c.height+8)],fill='red',width=4)
        d.text((3,2),f'{num} {leg}'[:105]+(f' p{b[0]}' if b else ' ???'),fill='blue',font=F); T.append(im)
    H=max(1,(len(T)+cols-1)//cols); S=Image.new('RGB',(cols*970,H*(H0+4)),'white')
    for i,im in enumerate(T): S.paste(im.crop((0,0,960,H0)),((i%cols)*970,(i//cols)*(H0+4)))
    S.save(D+nom)
