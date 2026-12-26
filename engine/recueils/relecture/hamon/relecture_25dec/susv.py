"""susv.py f.json tome out ok.txt : vignettes des mots suspects"""
import json,re,sys,difflib
from PIL import Image,ImageDraw,ImageFont
from v2 import tome,segments
from spellchecker import SpellChecker
f,t,out,ok=sys.argv[1],int(sys.argv[2]),sys.argv[3],set(open(sys.argv[4]).read().split());a=json.load(open(f));E=json.load(open('h0.json'))['entrees'];sp=SpellChecker(language='fr')
T=tome(t,'b')[0];S={x['p']:x for x in segments(T)};Z=[]
for k,s in a.items():
    i,ch=k.split('|');e=E[int(i)]
    if e['tome']!=t: continue
    W=[(m.group(),m.start(),m.end()) for m in re.finditer(r"[^\W\d_]+",s)]
    I=[n for n,w in enumerate(W) if len(w[0])>1 and w[0].lower() not in sp and w[0].lower() not in ok and not (w[0][0].isupper())]
    if not I: continue
    g=S[e['page_pdf']];r=(g['s0'],g['sm'] or g['s0']+260) if ch=='sommaire' else (g['m0'] or g['s0'],g['fin'])
    X=[x for x in T[r[0]:r[1]] if x[0][0].isalpha()];m={}
    for tag,i1,i2,b1,b2 in difflib.SequenceMatcher(None,[w[0].lower() for w in W],[x[0].lower() for x in X],autojunk=False).get_opcodes():
        for q in range(i1,i2): m[q]=X[min(b1+q-i1,len(X)-1)]
    for n in I:
        x=m[n];Z.append(dict(n=len(Z),k=k,cle=e['cle'],p=W[n][1],q=W[n][2],w=W[n][0],page=x[1],box=x[2],B=x[0],av=s[max(0,W[n][1]-20):W[n][1]],ap=s[W[n][2]:W[n][2]+14]))
json.dump(Z,open(out+'.json','w'),ensure_ascii=False)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14);H=60
for q in range(0,len(Z),84):
    L=Z[q:q+84];im=Image.new('L',(1560,H*((len(L)+2)//3)),255);d=ImageDraw.Draw(im)
    for c,z in enumerate(L):
        x0,y0=c%3*520,c//3*H;b=z['box'];g=Image.open(f"img/{t}-{z['page']}.png").convert('L');y=b[1]+b[3]/2;xl=int(max(0,b[0]+b[2]/2-300))
        im.paste(g.crop((xl,int(y-22),xl+600,int(y+24))).resize((514,40)),(x0,y0+17));d.text((x0+2,y0),(str(z['n'])+' '+z['av'][-14:]+'['+z['w']+']'+z['ap'][:9]+' B:'+z['B']).replace('\n','¶'),font=F,fill=0)
    im.save(f'{out}-{q//84}.png')
print(len(Z))
