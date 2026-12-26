"""vreg.py out f:t:regex … : vignettes par motif"""
import json,re,sys,difflib
from PIL import Image,ImageDraw,ImageFont
from v2 import tome,segments
out=sys.argv[1];E=json.load(open('h0.json'))['entrees'];Z=[]
for arg in sys.argv[2:]:
    f,t,rx=arg.split(':',2);t=int(t);rx=re.compile(open(rx[1:]).read().strip() if rx[0]=='@' else rx);a=json.load(open(f));T=tome(t,'b')[0];S={x['p']:x for x in segments(T)}
    for k,s in a.items():
        i,ch=k.split('|');e=E[int(i)]
        if e['tome']!=t: continue
        M=list(rx.finditer(s))
        if not M: continue
        W=[(m.group(),m.start(),m.end()) for m in re.finditer(r"[^\W\d_]+",s)]
        g=S[e['page_pdf']];r=(g['s0'],g['sm'] or g['s0']+260) if ch=='sommaire' else (g['m0'] or g['s0'],g['fin'])
        X=[x for x in T[r[0]:r[1]] if x[0][0].isalpha()];m={}
        for tag,i1,i2,b1,b2 in difflib.SequenceMatcher(None,[w[0].lower() for w in W],[x[0].lower() for x in X],autojunk=False).get_opcodes():
            for q in range(i1,i2): m[q]=X[min(b1+q-i1,len(X)-1)]
        for h in M:
            n=min(range(len(W)),key=lambda n:abs(W[n][1]-h.start()) if W[n][2]>=h.start() else 9**9)
            x=m[n];Z.append(dict(n=len(Z),k=k,t=t,f=f,cle=e['cle'],p=h.start(),q=h.end(),w=h.group(),page=x[1],box=x[2],av=s[max(0,h.start()-24):h.start()],ap=s[h.end():h.end()+20]))
json.dump(Z,open(out+'.json','w'),ensure_ascii=False)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14);H=60
for q in range(0,len(Z),84):
    L=Z[q:q+84];im=Image.new('L',(1560,H*((len(L)+2)//3)),255);d=ImageDraw.Draw(im)
    for c,z in enumerate(L):
        x0,y0=c%3*520,c//3*H;b=z['box'];g=Image.open(f"img/{z['t']}-{z['page']}.png").convert('L');y=b[1]+b[3]/2;xl=int(max(0,b[0]+b[2]/2-260))
        im.paste(g.crop((xl,int(y-22),xl+600,int(y+24))).resize((514,40)),(x0,y0+17));d.text((x0+2,y0),(str(z['n'])+' '+z['av'][-20:]+'['+z['w']+']'+z['ap'][:14]).replace('\n','¶'),font=F,fill=0)
    im.save(f'{out}-{q//84}.png')
for z in Z: print(z['n'],z['cle'],z['page'],(z['av']+'['+z['w']+']'+z['ap']).replace('\n','¶'))
