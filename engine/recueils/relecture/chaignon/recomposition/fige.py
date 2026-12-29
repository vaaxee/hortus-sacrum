# fige un lot : corps avec drapeaux numérotés + notes ; images des titres/sommaires et des notes
from med import *
from PIL import Image,ImageDraw
import json,sys
t,a,b,nom=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
SUR=[(r'^[àóôÔ6ò]$','ô')]
W=[];n=0;AUTO=[]
def cl(x):
    x=x.strip()
    x=re.sub(r'^[üùû]un ','un ',x)
    x=re.sub(r'(?:(?<=^)|(?<= ))(?:1|V|Y|h) (?=[a-zàéèâêîôû]{3})','l’',x);x=re.sub(r'(?:(?<=^)|(?<= ))1 (?=[A-ZÉ][a-z]{3})','l’',x);x=re.sub(r'\bn (?=[aéeêoiuh][a-zé]{2})','n’',x)
    x=re.sub(r'\b(Us|Ïls|\] ls|lls)\b','Ils',x);x=re.sub(r'^\] ls','Ils',x);x=re.sub(r'\bZn\b|^/ n\b','In',x);x=re.sub(r'\bIl[eé]\b','IIe',x)
    x=re.sub(r'(?<=\w) ?[<>{}\[\]€#•^*°"’]$','',x);x=re.sub(r'(?<=[\w.!?;,]) (?:[lhbUKLJjgtp5x]|\d)$','',x);x=re.sub(r'(?<=[a-zé])[1-9](?=[,.]?$)','',x)
    x=re.sub(r'^[<>{}\[\]€#•^*°"-] ?(?=\w)','',x);x=re.sub(r'\.\.+|[.,] ?\.\.+|\.,,|\.,\.','...',x)
    x=re.sub(r'(?<=\w)(?=[.,;:!?])',' ',x);x=re.sub(r'  +',' ',x)
    x=re.sub('ü','û',x);x=re.sub(r'(ù)(?=\w)','û',x);x=re.sub('ïi','i',x)
    return x.strip()
def vot(alt):
    if '' in [a.strip() for a in alt]: return None
    c=[cl(a) for a in alt];w=lambda x:re.findall(r"[\w’-]+",x)
    if any(not w(x) for x in c): return None
    r=vot0(c,w)
    return None if r and re.search(r"(?<![\w’-])[^\W\daàyôOAÀYÔ](?![\w’-])|\w -|- \w",r) else r
def vot0(c,w):
    n=collections.Counter(c).most_common(1)[0]
    if n[1]>=2 and ok(w(n[0])) and not re.search(r'\d',n[0]) and frq(w(n[0]))>3: 
        o=[x for x in c if x!=n[0]]
        if not o or not ok(w(o[0])) or frq(w(o[0]))<4 or [q.lower() for q in w(o[0])]==[q.lower() for q in w(n[0])]: return n[0]
    g=[x for x in dict.fromkeys(c) if ok(w(x)) and frq(w(x))>30 and not re.search(r'\d',x)]
    if len(g)==1 and sum(difflib.SequenceMatcher(None,g[0].lower(),x.lower()).ratio()>.7 for x in c)==3:
        # ponctuation majoritaire
        pu=collections.Counter(re.sub(r"[\w’ -]",'',x) for x in c).most_common(1)[0]
        if re.sub(r"[\w’ -]",'',g[0])==pu[0] or pu[1]<2 and False: return g[0]
    tk=[x.split() for x in c]
    if len({len(t) for t in tk})==1:
        r=[]
        for a,b,d in zip(*tk):
            if a==b==d: r.append(a);continue
            m,k=collections.Counter((a,b,d)).most_common(1)[0]
            if not re.search(r'[^\W\d_]',a+b+d):
                if k<2: return None
                r.append(m);continue
            if re.search(r'\d',a+b+d): return None
            z=[q for q in dict.fromkeys((a,b,d)) if ok([q]) and frq([q])>2]
            if k>=2 and m in z and (len(z)==1 or max(frq([q]) for q in z if q!=m)<4*frq([m]) and {sac(q).lower() for q in z}=={sac(m).lower()}): r.append(m);continue
            if len(z)==1 and sum(difflib.SequenceMatcher(None,sac(z[0]).lower(),sac(q).lower()).ratio()>.6 for q in (a,b,d))==3: r.append(z[0]);continue
            if len(z)>1 and len({sac(q).lower() for q in (a,b,d)})==1:
                z.sort(key=lambda q:-frq([q]))
                if frq([z[0]])>8*frq([z[1]]): r.append(z[0]);continue
            return None
        return ' '.join(r)
    return None
def num(s):
    global n
    def f(m):
        global n
        p=m[1].split('¦');r,alt=p[0],p[1:]
        if len(alt)>=2 and all(re.fullmatch(r'[àáóôÔ6òO]',x.strip()) for x in alt) and any(x.strip() in 'ôÔó' for x in alt): return 'ô'
        x=[re.sub(r'\W','',q) for q in alt]
        if len(alt)==3 and all(re.sub(r'[\s.,…]','',q)=='' for q in alt) and sum('...' in q for q in alt)>=2: return '...'
        l=[re.sub(r'[^\w]','',x).lower() for x in alt]
        if len(alt)==3 and p[0].strip() in('',) and all(len(q)<2 for q in l): return ''
        if len(alt)==3 and re.sub(r'[\s!?]','',alt[0])==re.sub(r'[\s!?]','',alt[1])=='.' and len(alt[2].strip())<3 and re.sub(r'[\s.]','',alt[2]) and '!' not in alt[2] and '?' not in alt[2]: return '.'
        w=[re.sub(r'\W','',x) for x in alt]
        if len(alt)==3:
            A,B,C=alt
            if A==B and re.fullmatch(r'[!?,.;:«»—-]{0,3}',A.strip()) and re.fullmatch(r'\W*[A-Zb-zìíîï•^]?\W*',C) and C.strip() not in('y','ô'): return A
            if A==B and w[2]=='1'+re.sub(r'^l','',w[0]): return A
            if A==B and w[0] and w[2] and A.count(' ')==C.count(' '):
                f0,f2=frq(A.split()),frq(C.split());sa,sc=sac(w[0]).lower(),sac(w[2]).lower()
                if A[0]=='P' and C[0]=='l' and A[1:]==C[2:]: return C
                if re.match(r'[l1I]’',A) and C[0]=='T' and A[2:]==C[1:]: return A
                if sa==sc and re.sub('[éè]ge','ége',A)==re.sub('[éè]ge','ége',C): return A
                if sa==sc: 
                    if f0>8*f2: return A
                    if f2>8*f0: return C
                    if w[0]==w[2] and A.lower()!=C.lower(): pass
                    if A=='à' and C=='a': p[0]=C
                    elif f2>f0: p[0]=C
                    elif A[0]=='À' or A[0]=='É': p[0]=C
                    else: p[0]=A
                else:
                    if ok(C.split()) and f2>400 and not ok(A.split()): return C
                    p[0]=C if f2>f0/3 else A
        if len(alt)==3:
            v=vot(alt)
            if v: 
                AUTO.append((alt,v));return v
        n+=1;return f'⟦{n}:'+'¦'.join(p)+'⟧'
    return re.sub(r'[⟦⟨]([^⟧⟩]*)[⟧⟩]',f,s)
MM=[m for m in meds(t,a,b+(1 if t==3 else 0)) if m['p']<=b]
for m in MM:
    ti,P,N=rend(m)
    W.append(dict(tete=m['tete'],p=m['p'],titre=ti,P=[[p,num(s)]+([1] if pe else []) for p,s,pe in P],N=[[p,s] for p,s in N]))
json.dump(W,open(nom+'.json','w'),ensure_ascii=False,indent=1)
print(len(W),'méditations',n,'drapeaux',sum(len(w['N']) for w in W),'notes')
# bandes de titres
os.makedirs('mt',exist_ok=True)
def coupe(p,y0,y1): 
    im=Image.open(f'pg/{t}-{p:03d}.png').convert('L');return im.crop((0,max(0,y0),im.width-20,min(im.height,y1)))
def planche(L,f,larg=960,haut=1500):
    k=0;cur=[];h=0
    def sort():
        nonlocal k,cur,h
        if not cur: return
        im=Image.new('L',(larg,h),255);y=0;d=ImageDraw.Draw(im)
        for lab,c in cur:
            d.text((4,y+2),lab,fill=0);im.paste(c,(0,y+14));y+=c.height+16
        im.save(f'mt/{f}-{k}.png');k+=1;cur=[];h=0
    for lab,c in L:
        c=c.resize((larg,int(c.height*larg/c.width)))
        if h+c.height+16>haut: sort()
        cur.append((lab,c));h+=c.height+16
    sort();return k
T=[]
for m in MM:
    A=lignesT(f't/{t}-{m["p"]:03d}.tsv');y=[st.median(x[1] for x in w) for w in A if TIT.search(' '.join(x[4] for x in w))]
    y0=int(y[-1] if len(y)>1 and len(m['tete'])<0 else [yy for yy,w in ((st.median(x[1] for x in w),w) for w in A) if ' '.join(x[4] for x in w)==m['tete']][0]);T.append((f'{t}-{m["p"]} {m["tete"]}',coupe(m['p'],y0-15,y0+470)))
    if y0+470>1560: T.append((f'{t}-{m["p"]+1} suite',coupe(m['p']+1,60,460)))
print('titres',planche(T,nom+'t',720,1560))
Q=[]
for p in range(a,b+2):
    c,nn,al=tri(lignesT(f't/{t}-{p:03d}.tsv'),1,f'{t}-{p}')
    if nn: Q.append((f'{t}-{p}',coupe(p,int(nn[0][1])-14,int(nn[-1][1])+44)))
print('notes',planche(Q,nom+'n',860,1560))

open(nom+'.auto','w').write('\n'.join(' / '.join(a)+'  ->  '+v for a,v in AUTO))
