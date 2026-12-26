"""sheet2.py <tome> : p2 → q2-<t>.json (auto et à voir) + planches s2<t>-NN.png"""
import json,sys,re,collections
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",14)
from ops_util import voc,connu
t=sys.argv[1]; R=json.load(open(f'p2-{t}.json')); vus=set()
if len(sys.argv)>2:
    P=json.load(open(f'q2-{t[:-1]}.json'))
    vus={(r['cle'],r['ch'],r['k'][:4],str(r['a']),str(r['b']),r['ctx'][30:46]) for r in P['voir']}
    R=[r for r in R if (r['cle'],r['ch'],r['k'][:4],str(r['a']),str(r['b']),r['ctx'][30:46]) not in vus]
VAL=re.compile(r"[.,;:!?]?[»)]?[.,;:]?(-)?[«(]?$|\.\.\.$|°$|[!?]\.\.\.$")
auto=[];voir=[]
for r in R:
    w,a,b,k=r['w'],r['a'],r['b'],r['k']; r['prop']=None
    if k=='chiffre':
        if w=='1' and {a,b}<={'1','4',None} and '°' in r['ctx'][40:46]: continue
        if a is None and b is None and '(' in r['ctx'][20:40]: pass
        if w==b and a is not None and w!='4': continue
        r['prop']=b if b and b[0]!='~' else ''
        ap=r['ctx'][min(40,r['pos'])+len(w):]
        if w=='0' and re.match(r" ?[A-Za-zà-ÿ]",ap): r['prop']='O'; auto.append(r); continue
        if (a is None or a[0]=='~' or a in '1345') and (b is None or b[0]=='~' or b in '1345') and len(w)==1 and not re.match(r' ?°|\.? ?[)]',ap) and not re.search(r'[.(] ?$|, ?$',r['ctx'][:min(40,r['pos'])]) : r['prop']=''; auto.append(r); continue
    elif k=='mot2':
        if w in('A','O','E') or voc[w.lower()]>=8*max(1,voc[b.lower()]) and w[0].isupper()==b[0].isupper(): continue
        r['prop']=b
    elif k=='mot1' or k=='mot': 
        r['prop']=w if w in(a,b) else (b or w)
    elif k=='seul':
        if w in 'çÇ': continue
        r['prop']=b if b and b[0]!='~' else ''
    elif k=='absent':
        r['prop']=''
        if w.isupper() and len(w)>1: auto.append(r); continue
    elif k=='cœur':
        x=b if (b or '')[:1].lower()=='c' and 'œ' in b else a
        r['prop']=x; (auto if x==b and (a==b or len(x)==len(re.sub('coe|Coe','cœ',w).replace('cour','cœur').replace('Cour','Cœur'))) else voir).append(r); continue
    elif k=='court':
        r['prop']=b; rw=re.findall(r'[^\W\d_]+',w); inc=[x for x in rw if not(connu(x) or x.lower() in 'lcdjmnstàyaôoç') or len(x)==1 and x.lower() not in 'lcdjmnstàyaôoç']
        J=''.join(rw).lower()==re.sub(r'\W','',b).lower()
        if J and (not inc or len(b.split())==1 and not connu(b)): continue
        if J and len(b.split())==1 and connu(b): auto.append(r); continue
        if not inc and not a: continue
    elif k=='manque':
        r['prop']=(' ' if not w else '')+b
    elif k=='ponct':
        n=r['ctx'][len(r['ctx'])-30:].lstrip('¶# ')
        if w.replace(' ','').replace('—','-')==b.replace('--','-'): continue
        if not w and b!=',' and (len(b)>1 or not n[:1].isupper()): continue
        if not w and b==',' : 
            if len(voir)<0: continue
        r['prop']=b
        if '-' in b and b.replace('-','')==w.replace('—','').replace(' ',''): continue
    elif k=='ponctX':
        if a==b and VAL.match(b or 'x') : r['prop']=b; auto.append(r); continue
        r['prop']=b
    p=r['prop']; ap=r['ctx'][min(40,r['pos'])+len(w):]
    if k=='chiffre':
        if re.fullmatch('[2-6]0',w) and not ap.startswith('°'): p=w[0]+'°'
        elif ap[:2].strip()[:1]=='°' and len(w)==1: p=w
    if k=='mot2' and (w in('ô','le','la','ne','et','les') or b.translate(str.maketrans('âêîôû','aeiou'))==w.translate(str.maketrans('âêîôû','aeiou')) and re.search('[âêîôû]',w) and not re.search('[âêîôû]',b)): p=w
    if k=='mot1' and not connu(w) :
        o=[x for x in(a,b) if x and x[0]!='~' and connu(x)]
        if o: p=o[0]
    if k in('ponct','ponctX'):
        q=(b or '').replace('-','')
        if w=='.' and q in(',','..'): p='.'
        elif w in('. —',): p=w
        elif w and not b: p='' if k=='ponct' and w!='-' else w
        else: p=re.sub(r'(?<=[.!?:,;])-+$',' —',b or '')
    r['prop']=p
    voir.append(r)
json.dump(dict(auto=auto,voir=voir),open(f'q2-{t}.json','w'),ensure_ascii=False)
print(len(auto),len(voir),collections.Counter(r['k'] for r in voir))
C,L,W,H=3,24,470,60; cache={}
for q in range(0,len(voir),C*L):
    lot=voir[q:q+C*L]; im=Image.new('L',(W*C,H*((len(lot)+C-1)//C)),255); d=ImageDraw.Draw(im)
    for n,r in enumerate(lot):
        x0,y0=(n%C)*W,(n//C)*H
        cx=r['ctx'].replace('\n','¶'); d.text((x0+2,y0),f"{q+n} {r['w'][:16]}→{(r['prop'] or '∅')[:20]} |{r['a'] or '∅'}"[:62],font=F,fill=0)
        if not r['B']: d.text((x0+2,y0+22),cx[:60],font=F,fill=90); continue
        p,m=r['B']; f=f"img/{t[0]}-{p}.png"
        if f not in cache:
            if len(cache)>5: cache.clear()
            cache[f]=Image.open(f).convert('L')
        mid=m[0]+m[2]/2+(m[2]/2 if r['k'].startswith('ponct') else 0); y=m[1]+m[3]/2; xl=int(max(0,mid-270))
        im.paste(cache[f].crop((xl,int(y-22),xl+540,int(y+24))).resize((W-6,40)),(x0,y0+17)); d.line((x0,y0+H-1,x0+W,y0+H-1),fill=170)
    im.save(f'planches/s2{t}-{q//(C*L):02d}.png')
