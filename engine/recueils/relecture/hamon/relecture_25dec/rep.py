"""rep.py <fichier.json> <tome> <nom> [vus.json] : anomalies restantes → fenêtre relue dans B, proposée avec l'image → r-<nom>.json, planches/r-<nom>-NN.png"""
import json,re,sys,collections,difflib,os
from PIL import Image,ImageDraw,ImageFont
import comparer as c, assembler as A
from v2 import tome,segments
from ops_util import connu as _c
f,t,nom=sys.argv[1],int(sys.argv[2]),sys.argv[3]; a=json.load(open(f)); E=json.load(open('h0.json'))['entrees']
vus=set(map(tuple,json.load(open(sys.argv[4])))) if len(sys.argv)>4 else set()
D={v:tome(t,v) for v in 'ab'}; S={v:segments(D[v][0]) for v in 'ab'}
V={v:collections.Counter(x[0].lower() for x in D[v][0]) for v in 'ab'}
connu=lambda w:_c(w) or min(V['a'][w.lower()],V['b'][w.lower()])>=2
P=[('sig',r"[>|*<}{®©•&$%=+_~^@\\\"“”\[\]]|(?<!#)#(?!#)"),('ponct',r"[,;:.!?] ?[,;:.!?]+|[,;:] ?»|»[^ .,;:!?\n)]"),('min',r"(?<!\.)\. [a-zà-ÿ]|\n[a-zà-ÿ.,;:!?]"),('tiret',r"\w ?-+ \w|\w -\w|\w-\n| - |-—|\w—|—\w|- "),('chif',r"(?<!\d)\d+(?!\d)(?!°)"),('q4',r"4°"),('deg',r"(?<!\d)°|° ?°|[0-9]{2}°"),
('seul',r"(?<![\w'’])[b-xzB-NP-Z](?![\w'’])(?!-t|-il)"),('ligat',r"\b[Cc]oeurs?\b|\boe|\b(?:nos|mon|notre|votre|vos|les|le|son|leur|leurs) cours?\b"),('apos',r"\w' | '|'[ ,.;:!?]|'\n"),('non',r"[^\x20-\x7eÀ-ÿœŒ«»—…’°\nŸ]"),('maj',r"\b[A-ZÉÈÊ]{2,}\b"),('esp',r"[a-zé][A-ZÉ]"),('t',r"-[a-su-xz](?![\w])|\w-(?!t-)\w{1,3}-(?=\w{1,2}\b)")]
def rendre(X):
    s=''
    for k,x in enumerate(X):
        if k:
            same=X[k-1][2]==x[2] and X[k-1][1]==x[1]
            if x[3] and x[4].get('par') and s[-1:] in '.!?»:…' and s: s+='\n\n'
            elif same: pass
            elif x[0] in ('.',',',')','°') or s[-1:] in "(": pass
            else: s+=' '
        s+=x[0]
    s=re.sub(r"[*\"®%$&•·>|#]",'',s)
    return s
R=[]
SUS=set(open(f'sus-{t}.txt').read().split()) if os.path.exists(f'sus-{t}.txt') else set()
for key,txt in a.items():
    i,ch=key.split('|'); i=int(i); e=E[i]; corps=txt
    H=[]
    for q,p in P:
        for m in re.finditer(p,txt): H.append((m.start(),m.end(),q))
    for m in re.finditer(r"[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+",txt):
        if len(m.group())>1 and not connu(m.group()): H.append((m.start(),m.end(),'mot'))
    if not H: continue
    T0=[[c.norm(m.group()),m.start(),m.end()] for m in c.TOK.finditer(txt)]
    hh=[(m.start(),m.end()) for m in re.finditer(r'^#.*$',txt,re.M)]
    T0=[x for x in T0 if not any(p<=x[1]<q for p,q in hh)]
    H=[h for h in H if not any(p<=h[0]<q for p,q in hh)]
    M={}
    for v in 'ba':
        s=[x for x in S[v] if x['p']==e['page_pdf']][0]
        r=(s['s0'],s['sm'] or s['s0']+260) if ch=='sommaire' else (s['m0'] or s['s0'],s['fin'])
        TT=D[v][0][r[0]:r[1]]; m={}
        for g,b,n in difflib.SequenceMatcher(None,[x[0].lower() for x in T0],[x[0].lower() for x in TT],autojunk=False).get_matching_blocks():
            for q in range(n): m[g+q]=b+q
        M[v]=(TT,m)
    al=lambda k:T0[k][0][0].isalpha() and len(T0[k][0])>1
    W=[]
    for p,q,z in sorted(H):
        k0=max([k for k in range(len(T0)) if T0[k][2]<=p and al(k)] or [-1]); k1=min([k for k in range(len(T0)) if T0[k][1]>=q and al(k)] or [len(T0)])
        W.append([k0,k1,{z},[(p,q)]])
    for v in 'ba':
        for w in W:
            m=M[v][1]
            while w[0]>=0 and not(al(w[0]) and w[0] in M['b'][1]): w[0]-=1
            while w[1]<len(T0) and not(al(w[1]) and w[1] in M['b'][1]): w[1]+=1
    G=[]
    for w in sorted(W,key=lambda w:w[0]):
        if G and w[0]<G[-1][1]: G[-1][1]=max(G[-1][1],w[1]); G[-1][2]|=w[2]; G[-1][3]+=w[3]
        else: G.append(w)
    for k0,k1,z,hits in G:
        TT,m=M['b']; b0=m[k0] if k0>=0 else -1; b1=m[k1] if k1<len(T0) else len(TT)
        p=T0[k0][1] if k0>=0 else 0; q=T0[k1][2] if k1<len(T0) else len(txt)
        cur=txt[p:q]
        X=TT[max(b0,0):b1+1] if b1<len(TT) else TT[max(b0,0):]
        if not X or b1<b0: new=None
        else: new=A.typo(rendre(X))
        Ta,ma=M['a']; na=None
        if (k0<0 or k0 in ma) and (k1>=len(T0) or k1 in ma):
            aa=ma[k0] if k0>=0 else 0; ab=ma[k1] if k1<len(T0) else len(Ta)-1
            na=A.typo(rendre(Ta[aa:ab+1])) if ab>=aa else None
        nz=lambda s:re.sub(r'\s+',' ',s or '').replace('—','-')
        grave=z&{'sig','non','deg','ligat','apos','tiret','ponct','min','esp'} 
        def net(s):
            if s is None: return None
            s=s.replace('…','...')
            s=re.sub(r'([^\W\d_]+) ?- ([^\W\d_]+)',lambda m:m[1]+m[2] if connu(m[1]+m[2]) else m[0],s)
            s=re.sub(r' -([a-z])',r'-\1',s); return s
        mauvais=lambda s:s is None or re.search(r"[^\x20-\x7eÀ-ÿœŒ«»—°\n]|(?<![A-ZÉ,.] )(?<!\d)\b\d+\b(?!°)|[_=~\\\[\]]|(?<![\w'’])[b-xzB-NP-Z](?![\w'’])(?!-t)|- |[,;:] ?[.,;:]|\w\. [a-zà-ÿ]",s) or not all(connu(x) or len(x)==1 for x in re.findall(r'[^\W\d_]+',s))
        cur0=cur; new=net(new); na=net(na); cn=net(cur)
        if '##' in cur: 
            h=re.search(r'\s*## [^\n]*\s*',cur); 
            prop=None if h is None or cur.count('##')>1 or new is None or '\n\n' not in new or mauvais(new) else re.sub(r'\n\n',lambda m:h[0],new,count=1)
            if prop is None: prop=cur
        elif re.search(r'(DIMANCHE|DÉCEMBRE|JANVIER|SELON)',cur): 
            if re.search(r'dessus\.\s+[^\n]*(DIMANCHE|DE L|DU |FÊTE|LUNDI|SEMAINE|NOËL|\d)|ÉVANGILE SELON SAINT [A-Z]+, [IVXL]+, \d+\.\s',cur): continue
            prop=new
        else: prop=new if not mauvais(new) else cn if not mauvais(cn) else na if not mauvais(na) else None
        fo=any(x.lower() in SUS for x in re.findall(r'[^\W\d_]+',cur)) or z&{'q4','min','ponct','apos','chif'} or re.search(r'(?<!\d)°',cur)
        if not fo and prop is not None and prop==cur and cur.count('##')<2: 
            if not (z&{'sig','non','deg','ligat','apos','tiret','esp','chif','seul'}) or new==cur or na==cur: continue
        if not fo and new is not None and nz(new)==nz(cur) and (nz(na)==nz(cur) or not grave and i not in(14,15,19,31)): continue
        kk=(e['cle'],ch,cur[:60]); 
        if kk in vus: continue
        box=[(x[1],x[2]) for x in (X or [])][:60]
        R.append(dict(i=i,cle=e['cle'],ch=ch,p=p,q=q,w=cur0,prop=prop,new=new,a=na,z=sorted(z),box=box,av=txt[max(0,p-25):p],ap=txt[q:q+15]))
json.dump(R,open(f'r-{nom}.json','w'),ensure_ascii=False); print(len(R),collections.Counter(z for r in R for z in r['z']))
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
C,L,WW,HH=2,26,780,64; cache={}
def img(p):
    g=f'img/{t}-{p}.png'
    if g not in cache:
        if len(cache)>6: cache.clear()
        cache[g]=Image.open(g).convert('L')
    return cache[g]
for q in range(0,len(R),C*L):
    lot=R[q:q+C*L]; im=Image.new('L',(WW*C,HH*((len(lot)+C-1)//C)),255); d=ImageDraw.Draw(im)
    for n,r in enumerate(lot):
        x0,y0=(n%C)*WW,(n//C)*HH; S_=lambda s:(s or '∅').replace('\n','¶')
        d.text((x0+2,y0),f"{q+n} {S_(r['w'])[-60:]} → {S_(r['prop'] if r['prop'] is not None else '??'+(r['new'] or ''))[-62:]}",font=F,fill=0); r['t']=t
        if r['box']:
            (p0,b0),(p1,b1)=r['box'][0],r['box'][-1]
            if p0==p1 and abs(b0[1]+b0[3]/2-b1[1]-b1[3]/2)<22:
                mid=(b0[0]+b1[0]+b1[2])/2; xl=int(max(0,mid-440)); y=b0[1]+b0[3]/2
                im.paste(img(p0).crop((xl,int(y-24),xl+880,int(y+26))).resize((WW-6,44)),(x0,y0+18))
            else:
                y=b0[1]+b0[3]/2; xl=int(max(0,b0[0]-10)); im.paste(img(p0).crop((xl,int(y-24),xl+440,int(y+26))).resize((387,44)),(x0,y0+18))
                y=b1[1]+b1[3]/2; xl=int(max(0,b1[0]+b1[2]-430)); im.paste(img(p1).crop((xl,int(y-24),xl+430,int(y+26))).resize((380,44)),(x0+392,y0+18))
        d.line((x0,y0+HH-1,x0+WW,y0+HH-1),fill=150)
    im.save(f'planches/r-{nom}-{q//(C*L):02d}.png')
