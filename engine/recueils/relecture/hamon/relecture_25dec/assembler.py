import json,re,sys,collections
P='/tmp/claude-0/s/751796777212/scratchpad/hamon/'
def glu(t): return re.sub(r'\s*⁀\s*','',t)
def verdicts(f):
    return dict((x.split('=',1)[0],x.split('=',1)[1].replace('¶','\n')) for x in re.split(r';(?=\d+=)|\n',open(f).read()) if '=' in x)
def typo(t):
    t=glu(t); t=re.sub(r'\bct\b','et',t)
    t=t.replace('’',"'").replace('º','°')
    t=re.sub(r'(\d) ?° ?(?=\S)',r'\1° ',t); t=re.sub(r'(\d)° ([.,;:)])',r'\1°\2',t)
    t=re.sub(r'[  ]*([;:!?»])',r' \1',t); t=re.sub(r'« *','« ',t)
    t=re.sub(r' +([,.)…])',r'\1',t); t=re.sub(r'\( +','(',t)
    t=re.sub(r'([;:,»!?])(?=[^\W\d_])',r'\1 ',t)
    t=re.sub(r"(?<=\w)' (?=\w)","'",t)
    t=re.sub(r'([a-zà-ÿœ]{2}[.])(?=[A-ZÀ-Ý])',r'\1 ',t)
    t=re.sub(r' +',' ',t); t=re.sub(r' *\n *','\n',t); t=re.sub(r'\n{3,}','\n\n',t)
    t=re.sub(r'([!?;:]) \)',r'\1)',t)
    t=re.sub(r'[>|*$•®}{©~^=<]+','',t)
    t=re.sub(r"([.!?;:,»)°])\s*(?:[-–—]+\s*)+(?=[A-ZÀ-Ý«0-9Œ])",r'\1 — ',t); t=re.sub(r'([!?])\s*(?:[-–—]+\s*)+(?=[a-z])',r'\1 — ',t)
    t=t.replace('–','—').replace('--','—')
    t=re.sub(r', —(?= [A-ZÀ-Ý0-9])','. —',t) if False else t
    t=re.sub(r'## (?:Premier|Second|Troisième)?\s*(?:point)?\s*(?=## (?:Premier|Second|Troisième) point)','',t); t=re.sub(r'(## (?:Premier|Second|Troisième) point)\s*point\b',r'\1',t)
    t=re.sub(r' +',' ',t); t=re.sub(r' *\n *','\n',t); t=re.sub(r' +([,.])',r'\1',t)
    return t.strip()
def colle(prev,cur,rawsame):
    if rawsame: return ''
    if cur in ('.',',',')','°',"'",'…') : return ''
    if prev in ('(',"'"): return ''
    return ' '
def rendreT(B,b2,b1):
    """texte des jetons B[b1:…] avec b2 pour valeurs"""
    s='';
    for k,v in enumerate(b2):
        x=B[b1+k]
        if k: 
            same=B[b1+k-1][1]==x[1] and B[b1+k-1][5]==x[5]
            if x[3]: s+=f'\n\n## {x[3]} point\n\n'
            elif x[4] and s[-1:] in '.!?»:…': s+='\n\n'
            else: s+=colle(b2[k-1],v,same or b2[k-1]=='-' and len(B[b1+k-1][1])>1)
        if v=='-' and x[1] in('-','—','–','--','—-'): v='—'
        s+=v
    return s
def assembler(E,plans,ops,verdict):
    """verdict : id global -> 'O' | 'T' | texte ; renvoie {(i,ch):texte}, trace"""
    out={};trace=[]
    k0={}
    for pl in plans:
        e=E[pl['i']]; txt=(e['sommaire'] if pl['ch']=='sommaire' else e['corps'].partition('### Notes')[0]).replace('º','°')
        O=pl['O'];B=pl['B'];s='';n=pl['n0'];lastO=None
        if pl['ch']=='corps': s='## Méditation pour le matin\n\n'
        def gap(oi,bj):
            """séparateur avant le jeton O[oi] et/ou B[bj]"""
            nonlocal s
            if s.endswith('\n\n'):
                if bj is not None and B[bj][3] and '## Méd' not in s[-32:] : return f'## {B[bj][3]} point\n\n'
                return ''
            if not s: return ''
            g=txt[O[lastO][2]:O[oi][1]] if oi is not None and lastO is not None and lastO==oi-1 else None
            if bj is not None and bj>0:
                if B[bj][3]: return f'\n\n## {B[bj][3]} point\n\n'
                if g and '## ' in g: return g
                if B[bj][4] and s[-1:] in '.!?»:…*' and pl['ch']=='corps': return '\n\n'
                if g is not None: return re.sub(r'\s*\n\s*',' ',g)
                return None
            return g
        for tag,i1,i2,b1,b2 in pl['L']:
            if tag=='equal':
                for q in range(i2-i1):
                    g=gap(i1+q,b1+q)
                    if g is None: g=colle(s[-1:],O[i1+q][0],False)
                    s+=g+txt[O[i1+q][1]:O[i1+q][2]]; lastO=i1+q
                continue
            r=ops[n]; idn=n; n+=1
            k=r['k']; v=verdict.get(str(idn))
            if v is None:
                if k=='garder': v='O'
                elif k=='marque': v=''
                elif k in('image','accent-img','ponct','ponct2','suppr-mots','manquant'): v=propose(r)
                else: v='T'
            if v=='T': new=rendreT(B,r['b2'],b1)
            elif v=='O': new=None
            else: new=v
            if new is None:
                for q in range(i1,i2):
                    bj=b1 if q==i1 and b1<b2 else (b2 if q==i1 and b1==b2 and b2<len(B) and False else None)
                    g=gap(q,bj)
                    if g is None: g=colle(s[-1:],O[q][0],False)
                    s+=g+txt[O[q][1]:O[q][2]]; lastO=q
            else:
                if new:
                    g=gap(i1 if i1<i2 else None,b1 if b1<b2 else None)
                    if g is None: 
                        g='' if re.match(r"[-.,)°']",new) and not new.startswith('- ') else ' ' 
                        if s[-1:] in "'(" or (s[-1:]=='-' and s[-2:-1].isalpha()): g=''
                    s+=g+new
                trace.append((idn,r['cle'],pl['ch'],r['t'],r['box'][0][0] if r['box'] else '',r['ot'].replace('\n','¶'),new.replace('\n','¶'),k))
                if i2>i1: lastO=i2-1 if new else (None if not new else i2-1)
                if s.endswith('-') and new.endswith('-') and 'trait'==k: pass
        s=re.sub(r"(?<=[a-zà-ÿœA-Z])-[  ]+(?=[A-Za-zà-ÿ])",'-',s)
        out[(pl['i'],pl['ch'])]=typo(s)
    return out,trace
import ops_util
from ops_util import connu,mots,voc
def propose(r):
    o,a,b=r['o'],r['a'],r['b2']; ab=r['c']=='AB'
    J=''.join
    lo=[w for w in o if w.isalpha()]; jo=J(lo)
    MK=set("*'\"®%$&•·")
    if b and not mots(b):
        bb=[w for w in b if w not in MK]
        if len(bb)<len(b): return ' '.join(bb)
        if not o and b==[':']: return ''
    if r['k'] in('ponct','ponct2'): 
        return 'T' if ab else 'O'
    if r['k']=='suppr-mots': return ''
    if len(lo)>=2 and len(jo)>4 and connu(jo) and not all(connu(w) for w in lo) and (len(o)-len(lo))<=2: return jo
    co=all(connu(w) for w in lo) ; cb=all(connu(w) for w in mots(b))
    if len(b)==1 and '-' in b[0] and len(b[0])>1:
        x,y=b[0].lower().split('-',1)
        if re.search(r'(ons|ez|[stde])$',x) and y in('nous','vous','moi','toi','lui','le','la','les','leur','en','y','il','ils','elle','elles','on','je','tu') and x not in('dans','est','et','de','pas','plus','mais','que','tout','comme','sans','avec','nous','vous','ne','les','des','se','me','te','ce','ses','mes','tous','puis','quand','dont','pendant','devant','contre','dès') or y in('même','mêmes','là','ci','dire') or x in('très','tout','bien','dix','vingt','non','lui','notre','jésus','au','ci','saint') and y not in('le','la','de'): return b[0]
        return 'O'
    if len(lo)==1 and J(o)!=lo[0] and connu(lo[0]) and J(mots(b))==lo[0]: return lo[0]
    if r['k']=='accent-img':
        return 'T' if ab and b[0] not in('dé','dés') and cb else 'O'
    if co and not cb: return 'O'
    if co and cb and len(o)==1 and len(b)==1 and len(o[0])==len(b[0]) and voc[o[0].lower()]>=6: return 'O'
    if cb and not co: return 'T'
    if J(mots(b))==jo: return 'O'
    return 'T' if ab else 'O'
