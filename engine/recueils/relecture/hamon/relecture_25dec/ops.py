"""ops.py <json> <tome> <sortie> [--partiel] : écarts O / (A,B), avec segment"""
import json,sys,re,difflib,collections
from v2 import tome,segments
import comparer as c
from spellchecker import SpellChecker
sp=SpellChecker(language='fr')
d=json.load(open(sys.argv[1])); t=int(sys.argv[2])
voc=collections.Counter(w.lower() for e in d['entrees'] for w in re.findall(r"[A-Za-zÀ-ÿœŒæÆ]+",e['corps'].split('### Notes')[0]+e['sommaire']))
SIG=set('|*#©®•"\'°%`~_^=+<>[]{}\\/€$£§¢¬¦·¤»«.,-—:;!?£¥™±')
def connu(w): w=w.lower(); return w in sp or voc[w]>=6
def ops(O,T): return [x for x in difflib.SequenceMatcher(None,[o[0] for o in O],[x[0] for x in T],autojunk=False).get_opcodes()]
_tout=' '.join(e['corps']+e['sommaire'] for e in d['entrees'])
_v=collections.Counter(w.lower() for w in re.findall(r"[A-Za-zÀ-ÿœŒæÆ]+-[A-Za-zÀ-ÿœŒæÆ]+",_tout)); _m=collections.Counter(w.lower() for w in re.findall(r"[A-Za-zÀ-ÿœŒæÆ]+",_tout))
c.COMP|={w for w,n in _v.items() if n>=2 and n>_m[w.replace('-','')]}
D={v:tome(t,v) for v in 'ab'}; S={v:segments(D[v][0]) for v in 'ab'}
E=[(i,e) for i,e in enumerate(d['entrees']) if e['tome']==t]
res=[];plan=[];st=collections.Counter()
for i,e in E:
    seg={}
    for v in 'ab':
        x=[s for s in S[v] if s['p']==e['page_pdf']]
        if x: seg[v]=x[0]
    if len(seg)<2: st['sans segment']+=1; continue
    corps=e['corps'].partition('### Notes')[0]
    for ch,txt in (('sommaire',e['sommaire'].replace('º','°')),('corps',corps.replace('º','°'))):
        # titres ajoutés par le projet
        O=[[c.norm(m.group()),m.start(),m.end()] for m in c.TOK.finditer(txt)]
        if ch=='corps':
            m=re.match(r"## Méditation pour le matin\s*",txt); k=m.end() if m else 0
            ex=[(m.start(),m.end()) for m in re.finditer(r'## ?(?:Premier|Second|Troisième|Quatrième)? ?(?:point)?',txt)]
            O=[o for o in O if o[1]>=k and not any(x<=o[1]<y for x,y in ex)]
        L={};TT={}
        for v in 'ab':
            s=seg[v]; T=D[v][0]
            a,b=(s['s0'],s['sm'] or s['s0']+260) if ch=='sommaire' else (s['m0'] or s['s0'],s['fin'])
            TT[v]=T[a:b]; L[v]=ops(O,TT[v])
        # alignement B de référence : pour chaque écart O/B, lecture A sur le même empan
        def lecture(v,i1,i2):
            """tokens de v face à O[i1:i2]"""
            j1=j2=None
            for tag,a1,a2,b1,b2 in L[v]:
                if a1<=i1<=a2 and j1 is None and not (a2==i1 and a2>a1 and i1<len(O) and i1!=i2):
                    j1=b1+(i1-a1 if tag=='equal' else 0)
                if a1<=i2<=a2 and (i2>a1 or i1==i2 or a1==a2): j2=b1+(i2-a1) if tag=='equal' else b2
            return j1,j2
        plan.append(dict(i=i,cle=e['cle'],t=t,ch=ch,O=O,B=[(x[0],x[5],x[1],x[4].get('tit') if ('deb',True) in x else None,('deb',True) in x and x[4]['par'],x[2]) for x in TT['b']],L=L['b'],n0=len(res)))
        for tag,i1,i2,b1,b2 in L['b']:
            if tag=='equal': continue
            ja=lecture('a',i1,i2)
            ta=[x[0] for x in TT['a'][ja[0]:ja[1]]] if None not in ja else None
            tb=[x[0] for x in TT['b'][b1:b2]]
            s=O[i1][1] if i1<len(O) else len(txt); f=O[i2-1][2] if i2>i1 else s
            o=[x[0] for x in O[i1:i2]]
            bx=[(x[1],x[2]) for x in TT['b'][max(0,b1-1):b2+1]]; raw=[x[5] for x in TT['b'][b1:b2]]
            rec=dict(cp=[next((y for y in x if isinstance(y,tuple) and y[0]=='coupe'),[None]*3)[1:3] for x in TT['b'][b1:b2]],raw=raw,i=i,cle=e['cle'],t=t,ch=ch,s=s,e=f,o=o,ot=txt[s:f],a=ta,b=tb,box=bx,av=txt[max(0,s-60):s],ap=txt[f:f+60],nb=sum(x[5] in '' for x in []))
            rec['c']='AB' if ta==tb else ('O' if ta==o else 'div')
            st[rec['c']]+=1; res.append(rec)
import unicodedata
sa=lambda w:''.join(x for x in unicodedata.normalize('NFD',w.lower().replace('œ','oe').replace('æ','ae')) if unicodedata.category(x)!='Mn')
MARQ=set("*'\"®%$&©@#°?!5")|set('0123456789')|{'%','•','·','£','}','{','|','+','=','^','~'}
JUNK=set('>|•·®@&$%{}*"+<=^~#[]►\\/«»-:.,\'°')
def mots(x): return [w for w in x if w[0].isalpha()]
def rendre(b,o):
    b=['1' if (w=='4' and '1' in o) else w for w in b]
    return b
def classe(r):
    o,a,b=r['o'],r['a'],r['b']; b=rendre(b,o); a=rendre(a,o) if a is not None else None
    r['b2']=b
    if len(o)>12 or len(b)>12: return 'bloc'
    while len(b)>1 and mots(b) and b[-1] in('*','®','"',"'",'%','•','&','$'): b=b[:-1]
    if len(b)>1 and mots(b) and b[0] in('*','®','"','%','•','$'): b=b[1:]
    r['b2']=b
    if o and b and o[-1]=='1' and b[-1] in('1','4') and not mots(o) and not mots(b): b=o; r['b2']=o
    if re.fullmatch(r'[^\w]*[A-ZÈÉÊI ]{4,10} ?PO[IÎ]N?NT\W*',r['ot']): r['b2']=[] if not mots(b) else b; return 'suppr'
    if ''.join(o) in('aa','àà','åà','àa','aà') and b in(['a'],['à']): return 'nonmot'
    if len(o)==1 and len(b)==1 and o[0][0]=='E' and b[0]=='É'+o[0][1:]: return 'accent'
    if len(o)==1 and len(b)==1 and a==b and b[0]!=o[0]:
        z=lambda w:w.translate(str.maketrans('âêîôû','aeiou'))
        if z(b[0])==z(o[0]): 
            if len(b[0])>2: return 'accent' if sum(ch in 'âêîôû' for ch in b[0])>sum(ch in 'âêîôû' for ch in o[0]) else 'garder'
    if ' ' in r['ot'] or '\n' in r['ot']:
        lw=mots(o)
        if len(lw)==2 and len(b)==1 and lw[0]+lw[1]==b[0] and len(o)==2:
            cp=r['cp'][0] if r['cp'] else None
            if cp and cp[0]==lw[0]:
                if connu(b[0]) or not(connu(lw[0]) and connu(lw[1])): return 'espace'
                r['b2']=[lw[0]+'-'+lw[1]]; return 'image'
            if connu(lw[0]) and connu(lw[1]): return 'garder'
    if b==o or a==o and all(connu(w) for w in mots(o)): return 'garder'
    J=lambda x:''.join(x)
    if o in(['A'],['E']) and b and sa(J(b))==J(o).lower() and b!=['É']: return 'garder'
    lo=mots(o); jo=J(lo)
    if len(lo)>=2 and len(jo)>4 and connu(jo) and J(mots(b))==jo and len(mots(b))==1 and len(o)-len(lo)<=1: r['b2']=[jo]; return 'espace'
    if o==['.'] and b==['°'] and re.search(r'\d ?$',r['av']) : return 'degre'
    if len(o)>=1 and not mots(o) and (len(o)==1 and o[0]=='.' ) and re.search(r'(^|[^\w.])[1-9]$',r['av']) and re.match(r' (de|d\'|la|le|l\'|que|sa|ses|son|les|à|au|en|un|une|nous|par|dans)\b',r['ap']) : r['b2']=['°']; return 'degre'
    if len(o)==1 and o[0] in('0','O','O','Ô','ô') :
        if b and b[0] in('6','à','ô') and len(b)==1: r['b2']=['ô']; return 'garder' if o==['ô'] else 'oh'
        if b==['O']: return 'oh'
        if b==['Ô'] and o==['O']: return 'garder'
        if b==['Ô'] and o==['0']: r['b2']=['O']; return 'oh'
    if a==b and not o and b==['-']: return 'trait' if len(r['raw'][0])>1 else 'tiret'
    if a==b and not o and b==['°'] and re.search(r'\d ?$',r['av']): return 'degre'
    if a==b and len(o)==1 and len(b)==1 and re.fullmatch(r'œuvres?',b[0]) and o[0].endswith(b[0][2:]): return 'œ'
    # purement marques de note / parasites
    if not mots(o) and not mots(b):
        so,sb=J(o),J(b)
        if not o and all(w in MARQ|{'-','|','.',"'",','} for w in b):
            if a==b and b in(['?'],['!'],[','],['-'],['°']): return 'image'
            return 'garder'
        if o and not b and a==b and all(w in JUNK or w.isdigit() for w in o): return 'suppr'
        if len(o)==1 and o[0] in MARQ|{'•'} and not re.search(r'[.;:,]',sb) and sb and sb not in('?','!') and (o[0] in '•&$@®%"*>|') : return 'marque'
        if a==b: return 'ponct'
        return 'ponct2' if any(w in JUNK-set('.,:-') for w in o) else 'garder'
    if a==b:
        if not b: return 'suppr-mots'
        jo,jb=J(o).replace('-',''),J(b).replace('-','')
        if jo==jb and len(jo)<60:
            if '-' in b and '-' not in o or ' ' in r['ot'] or '\n' in r['ot'] or True:
                if o==b or all(connu(w) for w in mots(o)) and len(mots(b))>len(mots(o)): return 'garder'
                if all(connu(w) for w in mots(b)): return 'espace'
                return 'image'
        if len(mots(b))>len(mots(o)) and all(connu(w) for w in mots(o)) and not all(connu(w) for w in mots(b)): return 'garder'
        cj=lambda w:re.sub('oe','ou',re.sub('^coeur','cour',sa(w)))
        if 'œ' in jb.lower() and len(mots(o))==len(mots(b)) and (sa(jo)==sa(jb) or sa(jo).replace('cour','coeur').replace('ouvr','oeuvr').replace('ceil','oeil').replace('ceuvr','oeuvr').replace('voeu','voeu')==sa(jb)): return 'œ'
        if all(connu(w) for w in mots(b)) and not all(connu(w) for w in mots(o)):
            return 'accent' if sa(jo)==sa(jb) else 'nonmot'
        if sa(jo)==sa(jb): return 'accent-img'
        if all(connu(w) for w in mots(o)) and not all(connu(w) for w in mots(b)): return 'garder'
        if all(w in JUNK or w.isdigit() for w in o) and mots(b): return 'manquant'
        return 'image'
    if all(connu(w) for w in mots(o)) and not any(w in set('>|•®@&${}*+<=^~[]►') for w in o): return 'garder'
    return 'image'
for r in res: r['k']=classe(r)
print(collections.Counter(r['k'] for r in res))
json.dump(plan,open('plan-'+sys.argv[3],'w'),ensure_ascii=False)
json.dump(res,open(sys.argv[3],'w'),ensure_ascii=False); print(st,len(res))
