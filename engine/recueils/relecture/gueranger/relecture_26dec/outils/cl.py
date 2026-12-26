from ops import *
FR,LATs,CL=pickle.load(open(D+'lex.pkl','rb'))
ROM=re.compile(r'^[ivxlcdmIVXLCDM]+$')
def subs(w): return [x for x in re.findall(r"[A-Za-zÀ-ÿœŒæÆ]+|\d+|[^\w\s'’.,;:!?«»()\-]+",w)]
def lat(w):
    w=w.lower().replace('j','i').replace('œ','oe').replace('æ','ae'); return w in LATs
EL={'l','d','j','qu','n','s','c','m','t','jusqu','lorsqu','puisqu','quoiqu','aujourd','hui','entr','presqu','quelqu'}
def kn(x,ap=False):
    if x.isdigit(): return True
    if ap and x.lower() in EL: return True
    if len(x)==1: return x in 'aàyôÔAÀYOo'
    if ROM.match(x): return True
    return x in FR or x.lower() in FR or lat(x) or x in CL
ATT=Counter()
def known(w):
    if not w: return False
    for tok in w.split():
        t=norm(tok); p=re.split(r"(['’])",t)
        for i,q in enumerate(p):
            if q in "'’" : continue
            ap=i+1<len(p)
            for z in subs(q):
                if not kn(z,ap):
                    if ATT.get(z,0)<2: return False
        # apostrophe : seulement élisions connues devant voyelle
    return True
def noacc_maj(s): return re.sub(r'\b[ÉÈÊËÀÂÎÏÔÛÙ]',lambda m:unicodedata.normalize('NFD',m.group())[0],s).replace('\xad','').replace('\u2011','-')
def plain(s): return re.sub(r"[\s'’\-.]",'',s).lower().replace('œ','oe').replace('æ','ae')
def classe(o):
    a,b=o['o'],o['top']
    if a=='': return 'insertion'
    if b=='' : return 'supp'
    if a.lower()==b.lower() and not re.search('[a-z]È',a): return 'casse'
    if a.lower().replace('œ','oe').replace('æ','ae')==b.lower().replace('œ','oe').replace('æ','ae'): return 'ligature'
    if noacc_maj(a)==noacc_maj(b): return 'accent_maj'
    if re.match(r"^[lLjJfF]['’]",a) and key(b)[1:]==key(a)[1:] and "'" not in b: return 'faux_T'
    if re.search(r"\b[TPJ]['A-Za-zé]",b) and re.search(r"\b[lLfFjJ]['’]",a) and key(a)[1:]==key(b)[1:]: return 'faux_T'
    ka,kb=known(a),known(b)
    if plain(a)==plain(b):
        return ('espace_sur' if (not ka and kb) else 'espace_douteux')
    if re.search(r'\d',a+b): return 'chiffre'
    if all(ROM.match(x) for x in b.split()): return 'romain'
    if not kb: return 'temoin_inconnu'
    if not ka: return 'sur'
    return 'vrai_mot'
def attest(v):
    c=Counter()
    for ei,cle,src,A,pos,R,RAW in pickle.load(open(D+f'c{v:02d}.pkl','rb')):
        for (s,t),r in R.items():
            vals=Counter(r.values()); w,k=vals.most_common(1)[0]
            if k>=2 and t-s<=1 and w and w[0].isupper(): 
                for z in subs(w): c[z]+=1
    return c
