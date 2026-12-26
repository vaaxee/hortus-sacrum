import re,json,unicodedata,sys,glob,html
from collections import defaultdict,Counter
import os
W=os.environ.get('GUERANGER','data/recueils/gueranger')+'/'
D=os.environ['GUE_TRAVAIL']+'/'   # PDF, textes des témoins, lectures Tesseract
GG={2:['03churgoog'],5:['02gugoog'],6:['04churgoog'],7:['02churgoog'],1:['00gugoog','01gugoog','04gugoog'],3:['00churgoog','06churgoog'],4:['05churgoog'],8:['01fromgoog'],9:['03gugoog'],10:['02fromgoog'],11:['00fromgoog'],13:['01churgoog','07churgoog'],14:['05gugoog'],15:['00unkngoog']}
PUNC=".,;:!?«»\"'’‘“”()[]*•■—–-_'^°|\\/<>{}~=+§&#%$£©®™`´¨…·»«„,"
def norm(t):
    t=t.replace('’',"'").replace('‘',"'").replace('ﬁ','fi').replace('ﬂ','fl')
    return t.strip(PUNC)
def key(t):  # clé d'alignement sans accents
    t=norm(t).lower().replace('œ','oe').replace('æ','ae')
    t=unicodedata.normalize('NFD',t); return re.sub(r'[^a-z0-9]','',t)
def lis_words(s):
    s=s.replace('\x0c','\n').replace('\xad','-').replace('¬','-')
    # recoller les coupures de fin de ligne, en notant le trait
    s=re.sub(r"(\w)-[ \t]*\n\s*(?=[a-zà-ÿœæ])",r"\1",s)
    return [w for w in s.split() if key(w)]
def lis_tsv(v):
    out=[]
    n=0
    ps=sorted(glob.glob(D+f'te/{v}/*.tsv'),key=lambda p:int(re.findall(r'(\d+)\.tsv',p)[0]))
    for p in ps:
        last=None;buf=[]
        for l in open(p).read().split('\n')[1:]:
            c=l.split('\t')
            if len(c)<12 or not c[11].strip(): continue
            k=tuple(c[1:5])
            if last is not None and k!=last: buf.append('\n')
            last=k; buf.append(c[11])
        out.append(' '.join(buf).replace(' \n ','\n').replace('\n ','\n'))
    return '\n'.join(out)
def temoins(v):
    r=[]
    if True: r.append(('cf',lis_words(open(D+f'cf/{v}/t.txt',errors='replace').read())))
    for g in GG.get(v,[]): r.append((g,lis_words(open(D+f'ia/lanneliturgique{g}/t.txt',errors='replace').read())))
    if glob.glob(D+f'te/{v}/*.tsv'): r.append(('tess',lis_words(lis_tsv(v))))
    return r
def aligner(A,B,idx):
    """map i->j : ancres = 4-grammes de A présents dans B ; prolongées ; cohérence locale."""
    KA=[key(x) for x in A]; m={}
    n=len(KA)
    cand=defaultdict(list)
    for i in range(n-2):
        g=(KA[i],KA[i+1],KA[i+2]); js=idx.get(g)
        if js and len(js)<=6:
            for j in js: cand[i].append(j)
    if not cand: return m
    # fenêtre : la zone la plus votée (l'entrée)
    votes=Counter()
    for i,js in cand.items():
        for j in js: votes[(j-i)//400]+=1
    # garder j avec un voisinage cohérent (autres ancres proches, diagonale proche)
    diag=sorted((i,j) for i,js in cand.items() for j in js)
    sup=Counter()
    b=defaultdict(int)
    for i,j in diag: b[(i//25,j//25)]+=1
    for i,j in diag:
        s=sum(b.get((i//25+di,j//25+dj),0) for di in(-1,0,1) for dj in(-1,0,1))
        sup[(i,j)]=s
    best={}
    for (i,j),s in sup.items():
        if s>=4 and (i not in best or s>sup[(i,best[i])]): best[i]=j
    for i,j in best.items():
        for d in range(3): m.setdefault(i+d,j+d)
    return m
def index(B):
    KB=[key(x) for x in B]; idx=defaultdict(list)
    for j in range(len(KB)-2): idx[(KB[j],KB[j+1],KB[j+2])].append(j)
    return idx
def lectures(A,B,m):
    """pour chaque plage de A non alignée entre deux ancres, la lecture de B."""
    KA=[key(x) for x in A];KB=[key(x) for x in B]
    out={}; n=len(A); i=0
    while i<n:
        if i in m: i+=1; continue
        s=i
        while i<n and i not in m: i+=1
        if s==0 or i>=n: continue
        a,b=m[s-1]+1,m[i]
        if 0<=b-a<=(i-s)+4 and i-s<=8: out[(s,i)]=(a,b)
    return out
