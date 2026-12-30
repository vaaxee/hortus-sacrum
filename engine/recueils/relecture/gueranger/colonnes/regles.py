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
    for t in 'RS':
        if not os.path.exists(f'{D}/cas_{t}.json'): continue
        X=json.load(open(f'{D}/cas_{t}.json'))
        dit={}; vus=set()
        for l in open(f'{D}/dec_{t}.txt'):
            if l.startswith('= '):      # planche regardée : ce qui n'est pas corrigé est conforme à l'image
                x,y=l[2:].split('-'); vus|=set(range(int(x),int(y)+1))
            elif l.strip(): q,v=l.rstrip('\n').split(' ',1); dit[int(q)]='' if v=='-' else v
        for q in vus|set(dit): k,c=X[q]; R[tuple(k)+(c[0],)]=dit.get(q,c[0])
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
SIGNE=re.compile(r"^(?!(Ant|Ps|N|Cap|Ev|S|M|I|II|III|IV|V|X|IX|Am|Es|I)\.)(?!\w/)[^\wa-z]{0,2}[A-ZÀa-z1ÿŸÝ^|'’<>{}\[\]&\\/]{1,3}[^\w]?\.$")
import unicodedata
def sans_accent(w):
    """le latin de l'édition n'a ni aigu, ni grave, ni circonflexe : ils viennent d'une correction française du recueil"""
    return unicodedata.normalize('NFC',re.sub('[\u0300\u0301\u0302\u0327]','',unicodedata.normalize('NFD',w)))
def aesc(w):
    '''l'édition imprime toujours la ligature'''
    if not re.search('ae',w,re.I) or re.search(r'(isra|mich|raph|gabr|nathan|misa|jez|jaz|ism|abd|haza|has|dan)ae|phae?t|gelboe',w,re.I) or re.fullmatch(r'\W*aer(|e|is|em|a|i|ii|ia|iam|ias|io|ios|ium)\W*',w,re.I): return w
    return w.replace('ae','æ').replace('AE','Æ').replace('Ae','Æ')
RUB=('HYMNE','PROSE','ANTIENNE','RÉPONS','ORAISON','SÉQUENCE','CANTIQUE','LITANIE','ÉVANGILE','ÉPITRE','INTROIT','GRADUEL','OFFERTOIRE','SECRÈTE','COMMUNION','POSTCOMMUNION','PSAUME','DÉCORA','CAPITULE')
def rubrique(w):
    w=w.replace('Ï','I').replace('Î','I').replace('!',''); x=re.sub(r'[^A-ZÉÈ]','',w)
    return len(x)>=3 and x not in('EST','PRO','ION','SON','ANT') and x==re.sub(r'[^\w]','',w) and any(r!=x and x in r for r in RUB)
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
    M=[m for m in M if not (m[3] in('ajout','reste','doute') and rubrique(m[0]))]
    if la:
        for m in M: m[0]=aesc(sans_accent(m[0]))
    k=1
    while k<len(M):
        if re.fullmatch(r'[.,;:!?]',M[k][0]) and M[k-1][0].rstrip('») ')[-1:] in tuple('.,;:!?'): del M[k]
        else: k+=1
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
