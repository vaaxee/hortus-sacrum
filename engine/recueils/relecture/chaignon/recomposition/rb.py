# recomposition : trois lectures (A = 300 dpi psm 6, B = 420 dpi psm 4, C = ABBYY d'archive.org), vote mot à mot
import re,csv,json,sys,difflib,collections,statistics as st,html,os,pickle
R='/home/user/hortus-sacrum/'
def nz(s): return s.replace("'",'’').replace('‘','’').replace('`','’').replace('´','’').replace('“','«').replace('”','»').replace('…','...').replace('–','—').replace('ﬁ','fi').replace('ﬂ','fl').replace('ﬀ','ff')
LX=collections.Counter()
def lex():
    if os.path.exists('lx.pkl'): return pickle.load(open('lx.pkl','rb'))
    c=collections.Counter()
    import glob
    for f in glob.glob(R+'data/recueils/*.json')+[R+'data/prieres/sources.json']:
        if 'illustr' in f: continue
        s=nz(open(f).read())
        c.update(re.findall(r"[A-Za-zÀ-ÿœŒæÆ]+(?:-[A-Za-zÀ-ÿœŒæÆ]+)*",s))
    pickle.dump(c,open('lx.pkl','wb'));return c
LX=lex()
def lignesT(f):
    L={}
    if not os.path.exists(f): return []
    for r in csv.reader(open(f),delimiter='\t',quoting=3):
        if r[0]=='5' and r[11].strip(): L.setdefault(tuple(map(int,r[2:5])),[]).append((int(r[6]),int(r[7]),int(r[6])+int(r[8]),int(r[7])+int(r[9]),nz(r[11])))
    return list(L.values())
XC={}
def lignesC(t,p):
    if t not in XC: XC[t]=open(f'x{t}.xml',errors='replace').read().split('<OBJECT')[1:]
    out=[]
    for l in re.findall(r'<LINE>(.*?)</LINE>',XC[t][p-1],re.S):
        w=[]
        for c,s in re.findall(r'<WORD coords="([\d,]+)"[^>]*>(.*?)</WORD>',l,re.S):
            a=list(map(int,c.split(',')));f=300/650
            w.append((int(a[0]*f),int(a[3]*f),int(a[2]*f),int(a[1]*f),nz(html.unescape(s)).strip()))
        if w: out.append(w)
    return out
OV={'3-465':8,'3-495':0,'2-475':0,'2-482':1,'2-506':2,'3-253':1,'2-519':1,'3-185':1,'3-443':1,'2-491':6,'2-572':0,'2-573':0,'2-574':0,'3-131':6,'3-235':5,'3-237':6,'3-262':0,'3-309':3,'3-349':0,'3-362':0,'3-363':0,'3-425':5,'3-437':0,'3-515':0,'3-125':1,'3-191':1,'3-211':1,'3-227':0,'3-269':0,'3-279':0,'3-335':0,'3-391':4}
def tri(L,k=1.0,cle=None):
    """en-tête, corps, notes : par la hauteur médiane des mots"""
    inf=[]
    for w in L:
        g=[x for x in w if len(re.findall(r'\w',x[4]))>=3] or w
        inf.append([min(x[0] for x in g),st.median(x[1] for x in g),max(x[2] for x in g),st.median(x[3]-x[1] for x in g),' '.join(x[4] for x in w),w])
    inf.sort(key=lambda x:x[1])
    big=[x[3] for x in inf if len(x[4])>25]
    if not big: return [],[],inf
    H=st.quantiles(big,n=10)[6] if len(big)>3 else max(big)
    while inf and (len(re.sub(r'\W','',inf[0][4]))<6 and inf[0][1]<170*k): inf.pop(0)
    while inf and (len(re.findall(r'[^\W\d_]',inf[-1][4]))<4 and not re.search(r'\d.*\d|[A-Z][a-zé]+\W+\d',inf[-1][4])): inf.pop()
    while inf and re.match(r'^\W*[IVXJl1]{1,4}\s*[.,]\s*\w{0,2}\W*$',inf[-1][4]): inf.pop()
    y=[x[1] for x in inf]
    d=[b-a for a,b in zip(y,y[1:])]
    P=st.median([v for v in d if 44<v<62] or [53])
    best=len(inf);n=len(inf)
    for j in range(n-1,max(0,n-24),-1):
        inn=d[j:]
        if inn and (st.median(inn)>0.8*P or sum(v>0.86*P for v in inn)>len(inn)//6+(len(inn)>2 and max(inn)<1.0*P)): 
            if len(inn)>2 and st.median(inn)>0.9*P: break
            continue
        if inn and max(inn)>1.15*P: break
        g=inf[j:]
        petit=st.median(x[3] for x in g)<0.9*H
        appel=re.match(r"^\W*[\d!?*'’$s°\"tl+®]\s*\W*[\w]",g[0][4]) and not re.match(r'^\W*[IVX]+[.,]',g[0][4])
        if d[j-1]>(1.08 if inn else 1.2)*P and (inn or petit or appel): best=j
        elif appel and petit and inn and best==n: best=j
    if cle in OV: best=n-OV[cle]
    cp,nt=inf[:best],inf[best:]
    return cp,[n for n in nt if len(re.sub(r'\W','',n[4]))>2],inf
TK=re.compile(r"\d+|[^\W\d_]+(?:[’-][^\W\d_]+)*[’]?|\.\.+|[^\w\s]",re.U)
def toks(txt):
    return ['...' if re.fullmatch(r'\.\.+',x) else x for x in TK.findall(txt)]
def colle(a,b):
    """coupure en fin de ligne : mot soudé ou trait d'union gardé"""
    m=re.match(r"([^\W_]+(?:[’-][^\W_]+)*)(.*)$",b)
    if not m: return a+'-'+b
    pre=re.search(r"([^\W_]+(?:-[^\W_]+)*)$",a)
    if not pre: return a+b
    u=pre[1].split('’')[-1];v=m[1].split('’')[0]
    s,h=LX[u+v],LX[u+'-'+v]
    s+=LX[(u+v).lower()];h+=LX[(u+'-'+v).lower()]
    if v.lower() in('vous','je','tu','il','elle','ils','elles','nous','on','moi','toi','le','la','les','lui','même','mêmes','ce') and LX[u]>3 and s<LX[u]/50+1: return a+'-'+b
    if s+h==0 and v.lower() in('vous','je','tu','il','elle','ils','elles','nous','on','moi','toi','lui') and u[-1:] in 'zstedNni': return a+'-'+b
    return a+b if s>=h and (s or not h) else a+'-'+b
def suite(lignes):
    """texte d'une suite de lignes, coupures recollées ; ¶ aux retraits"""
    out='';
    for s in lignes:
        s=s.strip()
        if out.endswith(('-','­','¬')) and s and not s.startswith('¶'):
            out=colle(out[:-1].rstrip(),s)
        else: out=(out+' '+s) if out else s
    return out
