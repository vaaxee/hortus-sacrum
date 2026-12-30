"""Texte d'une colonne : l'ordre est celui de la lecture neuve (Tesseract, colonne seule) ; les mots sont ceux du recueil.
Un mot du recueil n'est changé que s'il n'existe pas (lexique) et que la lecture neuve en donne un qui existe. Tout est consigné."""
from cmp import *
from lang import L,F
def kk(w): 
    w=cl(w); return w.replace('ae','e').replace('oe','e').replace('z','e').replace('ii','n').replace('1','i').replace('l','i')
def _vus():
    import glob
    P=D+'/vus.pkl'
    if os.path.exists(P): return pickle.load(open(P,'rb'))
    c=collections.Counter(); fr=set()
    for f in glob.glob(R0+'v*.json'):
        for e in json.load(open(f))['entrees']:
            for w in {norm(x) for x in MOT.findall(e['corps'])}: c[w]+=3 if e.get('source') else 1
    for f in glob.glob('/home/user/hortus-g/data/ecriture/*.json'): fr|={norm(x) for x in MOT.findall(open(f).read().replace('\\n',' '))}
    v=({w for w,n in c.items() if n>=5 and len(w)>1},fr); pickle.dump(v,open(P,'wb')); return v
VUS,ECR=_vus()
def lex(w,la):
    ws=[x for x in re.split(r"[’'\-]",w) if MOT.search(x)]
    if not ws: return False
    for x in ws:
        x=norm(''.join(MOT.findall(x)))
        if la:
            if L.get(x,0)<1 and (x not in VUS or F.get(x,0)>0): return False
        elif F.get(x,0)<2 and x not in VUS and x not in ECR and not (x in ('l','d','s','n','c','j','m','t','qu','y','a')): return False
    return True
def rat(a,b): return difflib.SequenceMatcher(None,a,b,autojunk=False).ratio()
def fusion(J,T0,la):
    """J: [(q,mot)], T: [mot] -> [(sorte, mot, q ou None, mot lu)]"""
    T=[x[0] for x in T0]; j=[kk(w) for _,w in J]; t=[kk(w) for w in T]; S=[None]*len(T); pris=set()
    for m in difflib.SequenceMatcher(None,j,t,autojunk=False).get_matching_blocks():
        for x in range(m.size): S[m.b+x]=m.a+x; pris.add(m.a+x)
    # mots collés d'un côté, séparés de l'autre
    COL={}; TU=set()
    for x in range(len(J)):
        if x in pris or len(j[x])<4: continue
        for y in range(len(T)):
            if S[y] is not None or y in TU: continue
            for k in (2,3,4):
                Y=range(y,y+k)
                if y+k>len(T) or any(S[z] is not None or z in TU for z in Y): break
                c=''.join(t[z] for z in Y)
                if len(c)>len(j[x])*1.2: break
                if rat(c,j[x])>=.88: COL[y]=(x,k); TU|=set(Y); pris.add(x); break
            if x in pris: break
    for y in range(len(T)):
        if S[y] is not None or y in TU or len(t[y])<4: continue
        for x in range(len(J)-1):
            if x in pris: continue
            for k in (2,3,4):
                X=range(x,x+k)
                if x+k>len(J) or any(z in pris or not j[z] for z in X): break
                c=''.join(j[z] for z in X)
                if len(c)>len(t[y])*1.2: break
                if rat(c,t[y])>=.88: COL[y]=(tuple(X),1); TU.add(y); pris|=set(X); break
            if y in TU: break
    # mots déplacés : égaux, puis ressemblants, au plus près
    for seuil in (.999,.8,.62):
        for y in range(len(T)):
            if S[y] is not None or not t[y] or y in TU: continue
            ref=next((S[z] for d in range(1,40) for z in (y-d,y+d) if 0<=z<len(T) and S[z] is not None),0)
            best=(seuil,None)
            for x in range(len(J)):
                if x in pris or not j[x] or abs(len(j[x])-len(t[y]))>max(2,.45*len(t[y])): continue
                if len(t[y])<3 and abs(x-ref)>6: continue
                r=rat(j[x],t[y])-abs(x-ref)*.0008+.0
                if seuil>.99: r=1.0-abs(x-ref)*.000001 if j[x]==t[y] else 0
                if r>=best[0]-(.001 if seuil>.99 else 0) and (best[1] is None or r>best[0]): best=(r,x)
            if best[1] is not None: S[y]=best[1]; pris.add(best[1])
    out=[]
    for y,w in enumerate(T):
        x=S[y]
        if y in COL:
            X,k=COL[y]
            if isinstance(X,tuple):
                v=' '.join(J[z][1] for z in X); g=re.sub(r'- ','',v)
                if all(lex(J[z][1],la) for z in X) or not lex(w,la): out.append(['=',g,J[X[0]][0],w])
                else: out.append(['colle',v,J[X[0]][0],w])
            else:
                W=' '.join(T[y:y+k]); v=J[X][1]; ok=all(lex(z,la) for z in T[y:y+k])
                out.append(['colle' if ok and not lex(v,la) else '=',v,J[X][0],W])
                for z in range(1,k): out.append(['vide','',None,''])
            continue
        if y in TU: continue
        if x is None and out and out[-1][0]!='vide' and out[-1][2] is not None and len(kk(out[-1][1]))>len(kk(out[-1][3])) and kk(out[-1][1]).endswith(kk(out[-1][3])[-3:]+t[y]): out.append(['vide','',None,'']); continue
        if x is None: out.append(['ajout' if lex(w,la) else 'ajout?',w,None,w]); continue
        q,v=J[x]
        if j[x]==t[y] or cl(v)==cl(w): out.append(['=',v,q,w])
        elif lex(v,la): out.append(['deux' if lex(w,la) else '=',v,q,w])
        elif lex(w,la): out.append(['corr',v,q,w])
        else: out.append(['ni',v,q,w])
    O2=iter(T0)
    for o,x in zip(out,T0): o+=[x[1],x[2],x[3],x[4] if len(x)>4 else []]
    # mots du recueil sans lecture neuve : après le mot qui les précède dans la colonne
    pos={S[y]:y for y in range(len(T)) if S[y] is not None}; ins=collections.defaultdict(list)
    for x,(q,v) in enumerate(J):
        if x in pris: continue
        y=next((pos[z] for z in range(x-1,-1,-1) if z in pos),-1)
        ins[y].append(['reste' if lex(v,la) else 'reste?',v,q,'',0,False,None])
    fin=ins.get(-1,[])[:]
    for y,o in enumerate(out): fin.append(o); fin+=ins.get(y,[])
    return fin

PONCT=re.compile(r"^[.,;:!?«»()\[\]—–†-]+$")
def bruit(v): return not cl(v) and not PONCT.match(v)
def ae(w): return re.sub(r'[æœ]|ae|oe|as(?=[a-z])|z|a|o|e','@',cl(w))
def lig(w):
    '''lecture neuve latine : « z » y tient la place de « æ »'''
    return re.sub('z','æ',w)
FL={}
def qualite(M,la):
    M=[w for w in M if len(cl(w))>=3]; return sum(lex(w,la) or la and lex(lig(w),la) for w in M)/max(1,len(M))
def abime(X,la):
    """colonne dont le recueil est trop abîmé : la lecture neuve fait foi"""
    a=qualite([x[1] for x in X if x[1]],la); b=qualite([x[3] for x in X if x[3]],la); return a<.85 and b>=a+.06
def tranche2(o,la):
    k,v,q,w,cf=o[:5]
    if k in ('=','vide'): return v,None
    if k=='colle': return w,'séparé'
    if k.startswith('reste'):
        if PONCT.match(v): return v,None
        return ('','ôté') if k=='reste?' or len(cl(v))<4 else (v,'doute')
    z=lig(w) if la else w
    if v:
        r,c=tranche(o,None,None,la)
        if k in('deux','ni') and cf>=80 and lex(z,la) and not lex(v,la): return z,'corrigé'
        return r,c
    if len(cl(w))<2: return ('',None) if cf<85 or cl(w) not in ('a','à','y','o','ô','e') else (w,'ajouté')
    if lex(z,la): return (z,'ajouté') if cf>=50 else (z,'doute')
    return (z,'doute') if cf>=60 else ('','ôté')
def tranche(o,avant,apres,la):
    """(texte retenu ou '', classe pour le journal ou None)"""
    k,v,q,w,cf=o[:5]
    if k in ('ni','deux','corr') and v and w:
        if la and 'z' in w and not (k=='deux' and re.search('[æœ]',v)):
            z=lig(w)
            if lex(z,la) and rat(kk(v),kk(z))>=.55: return (v,None) if cl(v)==cl(z) else (z,'corrigé')
        if la and re.search('[æœ]',v) and lex(v,la) and ae(v)==ae(w): return v,None
        if kk(v).endswith(kk(w)) and 0<len(kk(v))-len(kk(w))<=1 and lex(v,la) and (w[:1].isupper() or not lex(w,la)): return v,None
        if not lex(w,la) and lex(v,la): return v,None
    if k=='=': return v,None
    if k=='vide': return '',None
    if k=='colle': return w,'séparé'
    if k=='corr': return (w,'corrigé') if rat(kk(v),kk(w))>=.6 or cf>=85 and rat(kk(v),kk(w))>=.45 else (v,'doute')
    if k=='ni': return v,'doute'
    if k=='deux':
        f=(L if la else F); a=min([f.get(norm(x),0) for x in MOT.findall(v)] or [0]); b=min([f.get(norm(x),0) for x in MOT.findall(w)] or [0])
        if cf>=88 and (a<=2 and b>=20 or re.search(r'\d',v) and not re.search(r'\d',w)) and rat(kk(v),kk(w))>=.6: return w,'corrigé'
        return v,('doute' if cf>=80 and len(cl(w))>1 else None)
    if k=='ajout':
        c=cl(w)
        if len(c)<2: return ('',None) if cf<90 or avant and avant[0].startswith('reste') or apres and apres[0].startswith('reste') and cl(apres[1]) or c not in ('a','y','o','e') else (w,'ajouté')
        voisin=[x for x in (avant,apres) if x and x[0].startswith('reste') and cl(x[1])]
        if len(c)<=2 and any(len(cl(x[1]))<=2 for x in voisin): return '','doute'
        if any(kk(w) in kk(x[1]) or kk(x[1]) in kk(w) for x in voisin): return '',None
        return (w,'ajouté') if cf>=75 else ('','doute')
    if k=='ajout?': return '',('doute' if cf>=70 and len(cl(w))>3 and not any(x and x[0].startswith('reste') and cl(x[1]) for x in (avant,apres)) else None)
    if bruit(v): return '','ôté'
    if not cl(v): return v,None
    return v,('doute' if k=='reste?' else None)
