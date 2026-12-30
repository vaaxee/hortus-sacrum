"""décisions prises sur l'image + mise au net de la suite de mots"""
import json,os,re
from fus import lex,lig,cl,kk,rat,D
def charge():
    DEC={}
    for t in 'ABC':
        X=json.load(open(f'{D}/cas_{t}.json')); vu={}
        for f in (f'{D}/dec_{t}.txt',):
            if os.path.exists(f):
                for l in open(f):
                    if l.strip(): q,v=l.rstrip('\n').split(' ',1); vu[int(q)]='' if v=='-' else v
        for q,(k,c,d) in enumerate(X):
            if t=='C' and q not in vu: continue
            DEC[tuple(k)]=(vu.get(q,d),q in vu,c[2],c[3])
    return DEC
def chargeR():
    R={}
    if os.path.exists(D+'/cas_R.json'):
        X=json.load(open(D+'/cas_R.json'))
        for l in open(D+'/dec_R.txt'):
            if l.strip(): q,v=l.rstrip('\n').split(' ',1); k,c=X[int(q)]; R[tuple(k)+(c[0],)]='' if v=='-' else v
    return R
DEC=charge(); DECR=chargeR()
import pickle
from lang import norm
DOL,DOF=pickle.load(open(D+'/do.pkl','rb'))
def bon(x,la): return lex(x,la) or all(norm(y) in (DOL if la else DOF) for y in re.findall(r'[^\W\d_]+',x))
def connu(w,la):
    w=w.strip('«»()[]"* '); return not cl(w) or not re.search(r'[a-zé][A-Z]|[^\W\d_][^\w\s\'’.,;:!?)»-]+[^\W\d_]|\d[^\W\d_]|[^\W\d_]\d',w) and all(bon(x,la) for x in re.findall(r"[^\W\d_]+(?:['’][^\W\d_]+)?",w)) 
LIGS=[('œ','æ'),('as','æ'),('se','æ'),('je','æ'),('ie','æ'),('a?','æ'),('a;','æ'),('a:','æ'),('aî','æ'),('aï','æ'),('îe','æ'),('ne','æ'),('re','æ'),('x','æ'),('iE','Æ'),('yE','Æ'),('^','Æ'),('cc','cœ'),('ce','œ'),('fc','fœ'),('ra','m')]
JOUR=[]
def ligature(w,la):
    if not la: return None
    C=set()
    for a,b in LIGS:
        for m in re.finditer(re.escape(a),w):
            x=w[:m.start()]+b+w[m.end():]
            if len(cl(x))>3 and connu(x,True): C.add(x)
        if a=='œ' and w.count('œ')>1:
            x=w.replace('œ','æ')
            if connu(x,True): C.add(x)
    return C.pop() if len(C)==1 else None
def net(M,la):
    """M : liste de [mot, sép, par, classe, place]"""
    i=0
    while i<len(M):
        k=i
        while k<len(M) and len(cl(M[k][0]))<=2 and M[k][0].strip('.,;:') and M[k][0].isalpha() and len(M[k][0])<=2: k+=1
        for z in (k+1,k):
            if z-i>=4 and z<=len(M) and sum(len(M[q][0])==1 for q in range(i,z))>=3:
                x=''.join(M[q][0] for q in range(i,z))
                if len(cl(x))>3 and connu(x,la): JOUR.append((x,'lettres espacées')); M[i:z]=[[x]+M[i][1:3]+['sûr',M[i][4]]]; break
        i+=1
    i=0
    while i<len(M):
        if M[i][3]!='sûr' and not connu(M[i][0],la):
            x=ligature(M[i][0],la)
            if x: JOUR.append((M[i][0],x)); M[i][0]=x; M[i][3]='lig'
        w=M[i][0]; n=M[i+1][0] if i+1<len(M) else ''; p=M[i-1][0] if i else ''
        c=cl(w); drop=False
        if len(c)==1 and c.isalpha() and n and w.strip('.,').isupper() and len(cl(n))>2 and cl(n)[0]==c and n[:2].isupper(): drop=True
        if len(c)==1 and w.isupper() and n[:1].isupper() and len(cl(n))>2 and cl(n)[0]==c: drop=True
        if re.search(r'[^\W\d_]-$',w) and len(w)>2 and n and cl(n).startswith(c) and len(cl(n))>len(c): drop=True
        if not la and re.fullmatch(r"([dljmnstc]|qu)['’]?",w,re.I) and re.match(re.escape(w[0])+r"[^ ]{0,1}['’]",n,re.I): drop=True
        if M[i][3]=='reste' and not connu(w,la) and any(0<=j<len(M) and M[j][3]=='ajout' for j in range(i-3,i+4)): drop=True
        if M[i][3]=='ajout' and (cl(w)==cl(p) or cl(w)==cl(n)) and len(c)>1: drop=True
        if len(c)==1 and M[i][3] in('reste','ajout') and not (c in 'aeoyà' or c.isdigit()): drop=True
        if drop: M[i+1:i+2]=[M[i+1][:2]+[M[i][2] or M[i+1][2]]+M[i+1][3:]] if i+1<len(M) else []; del M[i]; i=max(0,i-1); continue
        if not la and re.fullmatch(r"([dljmnstcDLJMNSTC1]|[Qq]u)",w) and re.match('[aeiouyéèêàâîôûœh]',n,re.I) and len(cl(n))>1:
            M[i]=[("l" if w=='1' else w)+"'"+n]+M[i][1:]; del M[i+1]; continue
        if la and 'z' in w and not lex(w,la) and lex(lig(w),la): M[i][0]=lig(w)
        i+=1
    return M
