# bati.py lot tome : applique dN.txt (titres, sommaires, drapeaux, retouches) et nN.txt (notes)
import json,re,sys
from rb import colle,LX
lot,t=sys.argv[1],sys.argv[2]
W=json.load(open(f'b{lot}.json'))
S={};F={};X=[];cur=None;Z={}
for l in open(f'd{lot}.txt'):
    l=l.rstrip('\n')
    if not l.strip() or l.startswith('//'): continue
    if l.startswith('@'): cur=int(l[1:].split()[0]);S[cur]=[];continue
    if l.startswith('=='): X.append(l[2:].split('\t'));continue
    m=re.match(r'^(\d+)=(.*)$',l)
    if m and cur is None or m and l[0].isdigit(): F[int(m[1])]=m[2];continue
    m=re.match(r'^(\d+)-(\d+)x$',l)
    S[cur].append(l)
N={}
for l in open(f'n{lot}.txt'):
    l=l.strip()
    if l.startswith('@'): k=l[1:];N[k]=[]
    elif l: N[k].append(l)
deb=[w['p'] for w in W];out={};PV=[]
def drap(s):
    def f(m):
        n=int(m[1]);p=m[2].split('¦');r=F.get(n,p[0]) 
        return r
    return re.sub(r'⟦(\d+):([^⟧]*)⟧',f,s)
def tir(m):
    a,z=m[1],m[2]
    if LX[a+z]>1: return a+z
    if LX[a+'-'+z] or z in('même','je','tu','il','elle','ils','elles','nous','vous','on','le','la','les','moi','ce','là') : return a+'-'+z
    return a+' - '+z
def join(s):
    s=re.sub(r' - t - ','-t-',s).replace(' - - ',' - ')
    s=re.sub(r'([^\W\d_]+) ?- ?(?=[^\W\d_])([^\W\d_]+)',lambda m:m[0] if ' ' not in m[0] else tir(m),s)
    s=re.sub(r'([.!?»]) -(?= )',r'\1 —',s)
    def f(m): return colle(m[1],m[2])
    s=re.sub(r'(\S+?) ?-⏎ (\S+)',f,s)
    return s
for i,w in enumerate(W):
    ti,*som=S.get(w['p'],['?']);P=[];vu=False;pose=False
    from asm import ponct
    Q=[[join(drap(s)),bool(pe),None] for p,s,*pe in w['P']]
    i00=next((i for i,q in enumerate(Q) if re.match('Ier|Premier',q[0])),0)
    k=1
    while k<len(Q) and k<14:
        if (k<i00 and not re.search(r'[.!?:;»…)]\W*$',Q[k-1][0]) and len(Q[k][0])<160 and re.match(r'^(## |1 ?°|2 ?°|3 ?°|I)',Q[k-1][0])) or Q[k-1][0].startswith('## ') and (Q[k][1] and Q[k-1][1] or not re.search(r'[.!?]\W*$',Q[k-1][0]) and len(Q[k][0])<120) and not Q[k][0].startswith(('## ','I')): Q[k-1][0]+=' '+Q.pop(k)[0]
        else: k+=1
    if som:
        import difflib
        nb=lambda x:re.findall(r'\w+',x.lower())
        i0=next((i for i,q in enumerate(Q) if q[0].startswith('Ier')),6)
        first=None;tete=[x for x in ti.split('. — ')]+som
        for x in tete:
            wx=nb(re.sub(r'^[IVX]+( et [IVX]+)?\. ','',x));best=(0,0,0,0)
            if len(wx)<2: continue
            for qi,q in enumerate(Q[:i0] if x in som else Q[:min(3,i0)]):
                T=[m for m in re.finditer(r'\S+',q[0])]
                for a in range(len(T)):
                    if a and not re.search(r'[.!?,:;»\d]$|^\W*[IVXLHl1]+\W*$|^\W+$|^\w$',T[a-1][0]) and a>3: continue
                    for n in range(max(1,len(wx)-2),len(wx)+6):
                        if a+n>len(T): break
                        s0=nb(q[0][T[a].start():T[a+n-1].end()])
                        if s0[-1:]!=wx[-1:] and s0[-2:-1]!=wx[-2:-1] : continue
                        r=difflib.SequenceMatcher(None,''.join(s0),''.join(wx)).ratio()
                        if r>best[0]: best=(r,qi,T[a].start(),T[a+n-1].end())
            if best[0]>(.72 if x in som else .85):
                r,qi,s0,e0=best;av=re.sub(r'(^|[\s.,;#])[^\w.!?»]*[\dIVXLHJZTla-e]{0,4}\W*$',r'\1',Q[qi][0][:s0]) if x in som else Q[qi][0][:s0]
                Q[qi][0]=av+' '+Q[qi][0][e0:].lstrip(' .;,') ;Q[qi][2]=1
                if x in som: first=qi if first is None else min(first,qi)
            elif x in som: print('!! sommaire non trouvé',w['p'],x[:60])
        if first is None: first=0;print('!! pas de zone',w['p'])
        for qi,q in enumerate(Q):
            if qi==first: P+=[f'## {x}' for x in som]
            z=q[0].strip()
            if (q[1] or q[2]) and len(re.findall(r'[^\W\d_]',z))<(25 if q[2] else 4): 
                if len(re.findall(r'[^\W\d_]',z))>3: print('   ôté',w['p'],z)
                continue
            if z: P.append(z)
            if (q[2] or q[1]) and not z.startswith(('Premier pr','Deuxième pr','Troisième pr')): print('   gardé',w['p'],z[:110])
    else: P=[q[0] for q in Q]
    tx='\n\n'.join(P)
    tx='\n\n'.join(ponct(re.sub(r'  +',' ',q)).strip() for q in tx.split('\n\n'))
    tx=re.sub(r'(?<![\w’])Ô(?= (mon|moment|Jésus|Dieu|mes|ma|vous|doux|bon|Marie|Père))','ô',tx)
    def pt(m):
        l=tx.rfind('(',0,m.start())
        if l>=0 and ')' not in tx[l:m.start()] or len(m[1])<2 and m[1] not in 'aàyôé' or m[1] in('Ann','Imit','liv','chap','etc','Ibid','Ep','Matth','Joan','Luc','cap'): return m[0]
        print('   point ôté',w['p'],tx[max(0,m.start()-15):m.end()+15].replace('\n','¶'));return m[1]+' '
    tx=re.sub(r"(?<![\w])([^\W\d_]+)\. (?=[a-zà-ÿ])",pt,tx)
    def sd(m):
        a,z=m[1],m[2]
        if LX[z]<1 and LX[a+z]>1: print('   soudé',a,z);return a+z
        return m[0]
    tx=re.sub(r"(?<![\w’-])([^\W\d_]{2,}) (?=([^\W\d_]{2,})(?![\w’-]))",lambda m:m[1] if LX[m[2]]<1 and LX[m[2].lower()]<1 and LX[m[1]+m[2]]>1 else m[0],tx)
    tx=re.sub(r'\b(\w+[ea])t-(elle|il|on)\b',lambda m:m[0] if LX[m[1]+'t']>1 else m[1]+'-t-'+m[2],tx)
    tx=re.sub(r'(?<=[.!?»,]) ?[.,]? ?((?:Deuxi|Troisi)ème prélude)\.?(\n\n\.?)? ?',r'\n\n\1. ',tx)
    tx=re.sub(r'(?<=[.!?»]) (I+[el]e?|Ier) P\. ',r'\n\n\1 P. ',tx);k=0;RM=['Ier','IIe','IIIe','IVe','Ve','VIe']
    def num(m):
        global K
        if m[2]: r=f'{RM[K]} et {RM[K+1]} P.';K+=2
        else: r=f'{RM[K]} P.';K+=1
        return r
    K=0;tx=re.sub(r'(?m)^(Ier|I[IVl]*e)( et I+e)? P\.',num,tx)
    tx=re.sub(r'(?m)^(\d) \1°','\\1°',tx);tx=re.sub(r'(?m)^([1-9])\.? (?=[A-ZÉÈ«])','\\1° ',tx);tx=re.sub(r'([!?]) ?\1','\\1',tx)
    tx=re.sub(r'((?:Premier|Deuxième|Troisième) prélude\. )(?:\1)+',r'\1',tx)
    tx=re.sub(r'\n\n\W*[IVXLC]{2,8}\W*(?=\n|$)','',tx)
    nn=[]
    for p in range(w['p'],(deb[i+1] if i+1<len(W) else w['p']+20)+1):
        k=f'{t}-{p}'
        c=[k+'b'] if p==w['p'] else [k+'a'] if i+1<len(W) and p==deb[i+1] else [k]
        for q in c:
            if q in N: nn+=N.pop(q)
    if nn: tx+='\n\n### Notes\n\n'+'\n\n'.join(f'{j+1}. {x}' for j,x in enumerate(nn))
    out[w['p']]=dict(num=w['tete'],titre=ti,corps=tx)
for a,b in [(x[0].replace('¶','\n'),x[1].replace('¶','\n')) for x in X]:
    k=[p for p in out if a in out[p]['corps']]
    c=sum(o['corps'].count(a) for o in out.values())
    if c!=1: print('!! retouche',c,a);continue
    out[k[0]]['corps']=out[k[0]]['corps'].replace(a,b)
def usure(c):
    c=re.sub(r'\b(y|[Qq]u’il|[Qq]u’elle|[Qq]u’on) à\b',r'\1 a',c)
    c=re.sub(r'\b(nous|lui|vous|en) à (?=(?:pas|point|été|recommandée|indiquées|procuré|donné|promis|fait)\b)',r'\1 a ',c)
    c=c.replace(',,..',',..').replace(',,',',').replace(' de là terre',' de la terre')
    return c
for p,o in out.items():
    o['corps']=usure(o['corps'])
    tx=re.sub(r'(?m)^([1-9])\.? (?=[A-ZÉÈ«])','\\1° ',o['corps'].split('### Notes')[0]);reste=o['corps'][len(o['corps'].split('### Notes')[0]):]
    # numéros de points : un numéro qui ne croît pas suit le précédent ; un trou est signalé
    pv=0;ou=[]
    for bl in tx.split('\n\n'):
        if re.match(r'(?:I{1,3}|IV|V)(?:e|er)? P\.|(?:II et III)e? P|### ',bl): pv=0
        mm=re.match(r'(\d)° ?(?:° )?',bl)
        if mm:
            v=int(mm[1])
            if v<=pv: v=pv+1
            if v!=pv+1: print('   point à voir',p,pv,'→',v,bl[:60])
            bl=f'{v}° '+bl[mm.end():];pv=v
        ou.append(bl)
    tx='\n\n'.join(ou)
    o['corps']=tx+reste
if N: print('!! notes non placées',list(N))
json.dump(out,open(f'r{lot}.json','w'),ensure_ascii=False,indent=1)
print({p:len(o['corps']) for p,o in out.items()})
