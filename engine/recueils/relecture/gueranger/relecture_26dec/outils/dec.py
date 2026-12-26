from cl import *
import os
ACC='éèêëàâîïôûùçÉÈÊËÀÂÎÏÔÛÙÇ'
def lev(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
def lat_ctx(o):
    A=o['A'];n=f=0
    for t in A[max(0,o['s']-5):o['s']]+A[o['t']:o['t']+5]:
        for z in re.findall(r"[A-Za-zÀ-ÿœæ]+",norm(t)):
            if len(z)<2: continue
            l=lat(z) or lat(re.sub('[áàíóúýé]',lambda m:unicodedata.normalize('NFD',m.group())[0],z)); fr=z in FR or z.lower() in FR
            n+= l and not fr; f+= fr and not l
    return n>f
VIEUX={'alleluia','alléluia','israel','israël','noe','noë','noé'}
def copies(t):
    s=set()
    for n in t: s.add('cf' if n=='cf' else 'tess' if n=='tess' else 'gg')
    return s
def norml(x): return re.sub('œ|æ|ae|oe','e',x.lower()).replace('j','i').replace('y','i').replace('ch','c').replace('nq','mq').replace('nd','md').replace('exs','ex').replace('iohan','ioan')
def juge(o,ocr):
    """rend (accepté, classe, motif)"""
    c=classe(o);a,b=o['o'],o['top'];lt=lat_ctx(o)
    k=o['k'];cp=copies(o['tem'])
    nm=ocr and not all(known(z) for z in a.split()) and bool(a)
    if nm and len(set(o['tem']))>=2 and lev(a.lower(),b.lower())<=max(2,.4*len(a)) and known(b): cp=cp|{'gg2'}
    if len(cp)<2: return False,c,'une seule copie'
    if o['okw'] and not (k>=3 or not known(a)): return False,c,'un témoin avec nous'
    if o['okw'] and k<2*len(o['okw']): return False,c,'partagé'
    if re.search(r"[\^_|~<>\\{}=*■•�]|(?<=\w)[!?;:.,»«](?=\w)",b): return False,c,'témoin sale'
    if lt and any(x in b for x in ACC) : return False,c,'accent en latin'
    if nm and k>=2 and cp&{'tess','cf'} and re.fullmatch(r"[A-Za-zÀ-ÿœæÆŒ' -]+",b) and lev(a.lower(),b.lower())<=max(2,.4*len(a)) and len(b)>=4 and not re.search(r'[a-zà-ÿ][A-ZÀ-Ý]|[bcdfglmnprtuvœ]se$|jj|[óáíú]| [b-df-xz]( |$)',b) and not re.search(r'æ',a) and abs(len(b.split())-len(a.split()))<=1 and (known(b) or (k>=3 or 'æ' in b) and not re.search('ie$|[üï]',b)):
        return True,('sur' if known(b) else 'hors_lexique'),''
    toks=[z for w in b.split() for q in re.split(r"['’]",w) for z in re.findall(r"[A-Za-zÀ-ÿœŒæÆ]+",q)]
    big=[z for z in toks if len(z)>1]
    if set(z.lower() for z in toks)&{'hune','tune','nune'}: return False,c,'latin'
    if lt and any(not lat(z) for z in big): return False,c,'mot non latin'
    if not lt and any(not(z in FR or z.lower() in FR or z.lower() in EL or z[0].isupper()) for z in big): return False,c,'mot non français'
    if plain_acc(a)==plain_acc(b) and c not in('espace_sur','espace_douteux'):
        if noacc_maj(a).lower()!=a.lower() and False: pass
        if sum(x.isupper() for x in a)!=sum(x.isupper() for x in b) and not re.search('[a-zà-ÿ][A-ZÀ-Ý]',a): return False,c,'casse'
        if a.isupper(): return False,c,'capitales'
        if re.sub('é','è',a)==re.sub('é','è',b) and known(a): return False,c,'graphie'
        if any(x in b for x in 'àù') and b.lower() not in FR and not all(z.lower() in FR or z.lower() in EL for z in toks): return False,c,'accent douteux'
    if not ocr and plain_acc(a)==plain_acc(b) and re.search('[îûêôâÎÛÊÔÂ]',a) and not re.search('[îûêôâÎÛÊÔÂéè]',b): return False,c,'retrait'
    if not ocr and a.lower() in FR and plain_acc(a)==plain_acc(b) and a.count('é')+a.count('è')>b.count('é')+b.count('è') and not lt: return False,c,'retrait'
    if not ocr and lt and re.sub('œ|æ|ae|oe','e',a.lower())==re.sub('œ|æ|ae|oe','e',b.lower()): return False,c,'graphie'
    if not ocr and lt and a.lower().replace('j','i')==b.lower().replace('j','i'): return False,c,'graphie'
    if not ocr and lt and re.search('[áíóúéý]',a): return False,c,'accent liturgique'
    if ocr and plain_acc(a)==plain_acc(b) and a.replace(' ','')!=b.replace(' ','') and c not in('ligature','casse'):
        nt=[n for n in o['tem'] if n!='tess']
        if len(nt)<(2 if known(a) else 1) and not (lt and known(b)): return False,c,'accent sur Tesseract'
        if not lt and re.search('[îûêôâÎÛÊÔÂ]',a) and not re.search('[îûêôâÎÛÊÔÂ]',b) and (known(a) or 'v' in a): return False,c,'retrait'
        if re.search('[óáíú]',b): return False,c,'retrait'
    if ocr and re.search('[óáíú]',b): return False,c,'témoin sale'
    if ocr:
        for x,y in (zip(a.split(),b.split()) if len(a.split())==len(b.split()) else [(a,b)]):
            if re.search('æ|ae',x.lower()) and not re.search('æ|ae',y.lower()) and lev(x.lower().replace('ae','æ'),y.lower())<=1: return False,c,'æ perdu'
        if len(re.findall(r'(?<!\S)\d+(?!\S)',a))>len(re.findall(r'\d+',b)): return False,c,'nombre perdu'
        if len(b.split())>len(a.split()) and known(a) and a.isalpha() and (k<3 or min(map(len,b.split()))<2) : return False,c,'mot coupé'
        pv=o['A'][o['s']-1] if o['s'] else '.'
        if b[:1].isupper() and b[1:].islower() and not re.search('[A-ZÀ-Ý]',a) and b.lower() in FR and not re.search(r'[.!?:»«]\W*$',pv): return False,c,'casse'
    if b in('Y','X') or a in('f','y') : return False,c,'verset'
    if len(b)>1 and b[0]=='-' or re.search(r' -|\.-',b): return False,c,'témoin sale'
    seg=' '.join(o['A'][o['s']:o['t']])
    if re.search(r"(^|\s)[VR]\.?/|/\.|\[|\]",seg) and o['s']!=o['t']: return False,c,'verset ou appel'
    if re.search(r"\b(qu|jusqu|lorsqu|puisqu|l|d|s|n|m|t|j|c)\b(?!['’])",b) : return False,c,'apostrophe perdue'
    if a.lower() in ('moïse','saraï') and not lt: return False,c,'graphie'
    if not ocr and lt and norml(a)==norml(b): return False,c,'graphie latine'
    if not ocr and a.replace('-','')==b.replace('-','') and '-' in b and '-' not in a: return False,c,'trait'
    if not ocr and re.sub('[éèê]','e',a.lower())==re.sub('[éèê]','e',b.lower()) and a[0] in 'ÉÈÊ': return False,c,'graphie'
    if any(z in VIEUX for z in re.findall(r"[a-zà-ÿ]+",(a+' '+b).lower())): return False,c,'graphie'
    d=lev(a.lower(),b.lower());L=max(len(a),len(b))
    if c in('accent_maj','faux_T'): return False,c,'graphie'
    if c=='casse':
        ok=bool(re.search(r"[a-zà-ÿ][A-ZÀ-Ý]",a)) and not re.search(r"[a-zà-ÿ][A-ZÀ-Ý]",b)
        return ok,c,''
    if c=='ligature':
        ok=(not lt) and 'œ' in b and 'oe' in a.lower() and known(b)
        return ok,c,''
    if c in('sur','espace_sur'):
        if len(a.split())!=len(b.split()) and d>max(3,.4*L): return False,c,'à voir'
        if c=='sur' and d>max(2,.6*L) and not re.search(r"[^\wà-ÿ'’ -]|\d",a) and L>3: return False,c,'à voir'
        return True,c,''
    if c=='espace_douteux':
        if not known(b) : return False,c,'témoin inconnu'
        if a.replace('-','')==b.replace('-','').replace(' ','') and '-' in a: return False,c,'trait'
        if a.replace('-',' ')==b.replace('-',' '): return ('tess' in cp and ocr),c,'trait'
        return True,c,''
    if ocr and c in('vrai_mot','casse') and a.isalpha()|("'" in a) and ' ' not in a and a.lower().endswith(b.lower()) and len(b)<len(a): return False,c,'lettrine ou article perdu'
    if c=='vrai_mot':
        if len(a.split())!=len(b.split()): return (d<=2 and k>=2 and (not ocr or 'tess' in cp)),c,'à voir'
        if d>2 or d>=L: return False,c,'à voir'
        if ocr and 'tess' not in cp and not(plain_acc(a)==plain_acc(b)): return False,c,'sans même exemplaire'
        return True,c,''
    if c=='romain':
        return (not all(ROM.match(x) for x in a.split()) and not known(a) and d<=3),c,''
    if c=='chiffre':
        if re.fullmatch(r'\d{3,4}',b) and len(a)==len(b): return True,c,''
        if not re.search(r'\d',b) and known(b) and d<=max(2,.5*L) and re.search(r'[A-Za-z]{2}',a): return True,c,''
        return False,c,'à voir'
    if c=='temoin_inconnu':
        return (not known(a) and ((k>=3 and d<=max(2,.4*L)) or (b[:1].isupper() and b.isalpha() and len(b)>3 and b[0] not in 'TPJ' and d<=2))),c,'à voir'
    if c=='insertion':
        w=b.split();A=o['A'];kb=[key(x) for x in w];n=len(kb)
        cx=[key(x) for x in A[max(0,o['s']-n-8):o['s']+n+8]]
        if any(cx[i:i+n]==kb for i in range(len(cx)-n+1)) and not(n==1 and len(kb[0])<4 and kb[0] not in (key(A[o['s']-1]),key(A[o['s']]) if o['s']<len(A) else '')): return False,c,'répétition'
        if re.search(r'\d',b) or not known(b) or (n==1 and len(b)<2 and b not in 'aàyôO'): return False,c,'à voir'
        if n==1 and len(kb[0])<7 and ((o['s'] and key(A[o['s']-1])!=kb[0] and key(A[o['s']-1]).endswith(kb[0])) or (o['s']<len(A) and kb[0] in key(A[o['s']]))): return False,c,'fin du mot voisin'
        ok=(not o['okw']) and n<=4
        if ocr and 'tess' not in cp: ok=False
        return ok,c,'à voir'
    if c=='supp':
        ok=bool(re.fullmatch(r"[^\w]*|[a-z]{1,2}(?<!et)(?<!au)(?<!de)(?<!la)(?<!le)(?<!en)(?<!un)(?<!à)|\d{1,2}|[\W\d]+",a)) and a not in('V','R','A','y','O','ô')
        return ok and ocr,c,'à voir'
    return False,c,''
def plain_acc(s): return re.sub(r'[^a-z]','',''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('œ','oe').replace('æ','ae')) if unicodedata.category(c)!='Mn'))
def decisions(v):
    """ops acceptées sans chevauchement"""
    out=[];rej=[];occ=defaultdict(set)
    for o in ops(v):
        if o['okw'] and o['k']<2: continue
        ok,c,m=juge(o,not o['src'])
        o['c']=c;o['m']=m
        if ok and not (set(range(o['s'],o['t']))&occ[o['ei']]) and not (o['s']==o['t'] and (o['s'] in occ[o['ei']] and o['s']-1 in occ[o['ei']])):
            occ[o['ei']]|=set(range(o['s'],o['t'])); out.append(o)
        elif not ok: rej.append(o)
    return out,rej
def rendre(o,corps):
    """texte de remplacement et bornes dans le corps"""
    A,pos,s,t=o['A'],o['pos'],o['s'],o['t']
    raw=[re.sub(r'\s+',' ',x).replace('’',"'") for x in o['raw'] if x] or [o['top']]
    if s==t:
        r=raw[0].strip('*«»"^• ');p=pos[s-1][1]; return p,p,' '+r
    a,b=pos[s][0],pos[t-1][1];av=corps[a:b]
    if o['c']=='supp':
        return a,b,''
    m=re.match(r"^[^\wÀ-ÿ]*",av).group(); f=re.search(r"[^\wÀ-ÿ]*$",av).group()
    f=re.sub(r"^['\-_^]+",'',f) if not f.startswith("'") or True else f
    T=o['top'].split()
    if o['t']-o['s']==len(T)>1:
        out=[]
        for x,y in zip(A[s:t],T):
            m1=re.match(r"^[^\wÀ-ÿ]*",x).group(); f1=re.search(r"[^\wÀ-ÿ]*$",x).group(); out.append(x if norm(x)==y else m1+y+f1)
        return a,b,' '.join(out)
    if re.fullmatch(r"[\wÀ-ÿ'’-]+[,;:.!?][\wÀ-ÿ'’-]+",av.strip(PUNC)) and plain(re.sub(r'[,;:.!?]','',av.strip(PUNC)))==plain(o['top']) and len(T)==2:
        q=re.search(r'[,;:.!?]',av.strip(PUNC)).group(); q=q if any(q in x.strip(PUNC) for x in raw) else ''; return a,b,m+T[0]+q+' '+T[1]+f
    mid=raw[0]
    mid=re.sub(r"^[^\wÀ-ÿ]*|[^\wÀ-ÿ]*$",'',mid)
    if len(T)==1 or norm(mid)!=mid or re.search(r"[\^_|~<>\\{}=*■•�\[\]]",mid): mid=o['top']
    return a,b,m+mid+f
if __name__=='__main__':
    import random
    VS=[int(x) for x in sys.argv[1].split(',')]
    for v in VS: ATT.update(attest(v))
    al=[];rj=[]
    for v in VS:
        a,r=decisions(v); print(v,len(a),dict(Counter(o['c'] for o in a))); al+=[(v,o) for o in a]; rj+=[(v,o) for o in r if o['k']>=2]
    random.seed(int(sys.argv[4]) if len(sys.argv)>4 else 5)
    P=al if sys.argv[2]=='a' else rj
    if len(sys.argv)>5: P=[x for x in P if x[1]['c']==sys.argv[5]]
    print(len(P))
    for v,o in random.sample(P,min(len(P),int(sys.argv[3]))): print(v,o['cle'],o['c'][:9],o['m'],'|',o['o'],'→',o['top'],'|',' '.join(o['A'][max(0,o['s']-3):o['s']]),'[]',' '.join(o['A'][o['t']:o['t']+3]),'+'.join(o['tem']))
