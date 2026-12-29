from vote import *
def lat(w): return False
def ok(x):
    """tous les mots attestés ?"""
    for w in x:
        if re.search(r'[^\W\d_]',w):
            v=w.split('’')[-1] if '’' in w and not LX[w] else w
            pre=w.split('’')[:-1]
            if not v: continue
            if max(LX[v],LX[v.lower()],LX[v.capitalize()] if v.islower() else 0)<(40 if len(v)<4 else 2): return False
            if any(q.lower() not in('l','d','qu','n','s','j','m','c','t','jusqu','lorsqu','puisqu','quoiqu','aujourd','entr','quelqu','presqu') for q in pre): return False
    return True
def frq(x): return min([max(LX[w.split('’')[-1]],LX[w.split('’')[-1].lower()]) for w in x if re.search(r'[^\W\d_]',w)] or [0])
J=('¬','­')
def sac(s): 
    import unicodedata
    return ''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c))
def choix(a,b,c):
    a,b,c=map(tuple,(a,b,c))
    # rangs : majorité, puis mots attestés
    if a==b or a==c: m=a
    elif b==c: m=b
    else: m=None
    if m is not None:
        autres=[x for x in (a,b,c) if x!=m]
        L=lambda x:re.sub(r'\W','',sac(' '.join(x))).lower()
        if m==a==b==() and ok(c) and L(c): return c,'d'
        if m==a==b and c and ok(c) and L(c)!=L(m) and L(c) and not (ok(m) and frq(m)>30*frq(c)): return m,'d'
        if m==a==b and c and ok(c) and ok(m) and L(c)==L(m) and re.sub(r'\W','',' '.join(c)).lower()!=re.sub(r'\W','',' '.join(m)).lower() and frq(m)<8*frq(c): return m,'d'
        if ok(m) or not autres or not ok(autres[0]): return m,('' if ok(m) else 'n')
        return autres[0],'x'
    g=[x for x in (a,c,b) if x and ok(x)]
    ws=lambda x:[w for w in x if re.search(r'\w',w)]
    if len(g)==1: return g[0],'d'
    if g: return max(g,key=frq),'d'
    return a,'f'
def sur(r,f,a,b,c):
    """désaccord sans danger : un seul des trois est attesté, et fréquent ; ou simple accent de B"""
    if f not in('d','x'): return False
    if a==b and ok(a): return False
    R=' '.join(r);O=[' '.join(x) for x in (a,b,c) if tuple(x)!=tuple(r)]
    wr=[w for w in r if re.search(r'[^\W\d_]',w)]
    if not wr: return False
    if re.search(r'\d',R): return False
    pu=lambda x:re.sub(r"[\w’\- ]",'',x)
    if frq(wr)<8: return False
    for o in O:
        if not o: return False
        if pu(o)!=pu(R) and not all(ch in "'*•■{}|\\°^" for ch in pu(o)): return False
        if ok(tuple(o.split())) and frq(o.split())*15>frq(wr) and sac(o)!=sac(R): return False
        if ok(tuple(o.split())) and sac(o)==sac(R) and frq(o.split())*4>frq(wr): return False
        if difflib.SequenceMatcher(None,o,R).ratio()<0.55 and len(R)>4: return False
    return True
CAL=re.compile(r"^[\d!?*$°®'’\"\\s•^\[\]{}<>§&%~+/=lt©#.,;:]{0,5}$")
def appel(a,b,c):
    """le segment n'est-il qu'un appel de note ? (chiffre ou signe en exposant lu par une des trois lectures)"""
    x=[''.join(q) for q in (a,b,c)]
    return all(CAL.match(q) for q in x) and re.search(r'[\d*®°$©#]',''.join(x))
def reste(a,b,c):
    """ponctuation qui accompagne l'appel : celle que deux lectures partagent"""
    x=[re.sub(r"[\d*®°$'’\"\\s•^{}<>§&%~+/=lt©#!?]",'',''.join(q)) for q in (a,b,c)]
    n=collections.Counter(q for q in x if q).most_common(1)
    return (n[0][0],) if n and n[0][1]>=2 else ()
def sep(x):
    """détache un appel collé en queue de segment"""
    x=list(x);q=[]
    while x and re.fullmatch(r"\d|[!?*®°$’]",x[-1]): q.insert(0,x.pop())
    return tuple(x),tuple(q)
def texte(t,p):
    lig,fa,ta,tb,tc=page(t,p)
    out=[[] for _ in lig];deb=set();v=-1
    for i,(x,li) in enumerate(fa):
        if li!=v: deb.add(i);v=li
    seg={s[0]:s for s in fus(ta,tb,tc)}
    i=0
    while i<=len(ta):
        if i in seg:
            i1,i2,a,b,c=seg[i]
            li=fa[i1][1] if i1<len(ta) else (fa[-1][1] if fa else 0)
            note=out and lig[li]['k']=='n';num=out and i1 in deb and lig[li]['r']>12
            f='';av=ta[max(0,i1-14):i1];av=av[len(av)-av[::-1].index('('):] if '(' in av else None;dp=av is not None and ')' not in av
            if num and any(''.join(q) in('O','Ô') for q in (a,b,c)): r=('O',)
            elif i1>0 and not num and not note and not dp and appel(a,b,c):
                r=reste(a,b,c);nx=ta[i2] if i2<len(ta) else ''
                g=[q for q in (''.join(a),''.join(b)) if re.search('[!?]',q)]
                if not r and len(g)==2 and (not nx or nx[0].isupper()): r,f=(g[0][0],),'d'
            elif num and re.search(r'[\d]',''.join(a+b+c)) and all(len(''.join(q))<5 for q in (a,b,c)): r=('#°',) if not note else ('#',)
            else:
                r,f=choix(a,b,c)
                if f and not note and not dp:
                    # appel collé au mot
                    q=[sep(x) for x in (a,b,c)]
                    if any(re.search(r'[\d*®°$]',''.join(x[1])) for x in q):
                        r2,f2=choix(*[x[0] for x in q])
                        if r2 and (not f2 or sur(r2,f2,*[x[0] for x in q])): r,f=r2,f2 if not f2 else ''
                if f and sur(r,f,a,b,c): f=''
            if out:
                s=' '.join(r)
                alt=[x for x in map(' '.join,(a,b,c))]
                if f in('d','f','x'): s=f'⟦{s}¦'+'¦'.join(alt)+'⟧'
                elif f=='n': s=f'⟨{s}¦{" ".join([x for x in alt if x!=" ".join(r)] or [""])}⟩'
                if s: out[li].append(s)
            if i2==i1:
                if i<len(ta): out[fa[i][1]].append(ta[i])
                i+=1
            else: i=i2
            continue
        if i<len(ta): out[fa[i][1]].append(ta[i])
        i+=1
    for l,o in zip(lig,out): l['t']=' '.join(o)
    return lig
def ponct(s):
    s=re.sub(r' ([,.)\]])',r'\1',s);s=re.sub(r'([(\[]) ',r'\1',s)
    s=re.sub(r' ?([;:!?»])',r' \1',s);s=re.sub(r'« ?','« ',s);s=re.sub(r'’ ','’',s)
    s=re.sub(r' ?[!?] ?([.,;:])(?! ?\.)',r'\1',s);s=re.sub(r'\.\.+','...',s);s=re.sub(r'([!?,;:]) ?\.\.\.',r'\1..',s)
    s=re.sub(r'(?<=[ (.])[1L]\. ?(?=(?:[1-9IVX]+)\.? c\.)','l. ',s)
    s=re.sub(r" ’(?=\w)",' ',s);s=re.sub(r' ?’(?=[.,;:!?])','',s);s=re.sub(r' ?[*•■"](?=[\s.,;:!?])|(?<= )[*•■"] ?','',s);s=re.sub(r'(\d) ?° ?',r'\1° ',s);s=re.sub(r'\bsitu\b','si tu',s)
    return re.sub(r'  +',' ',s).strip()
if __name__=='__main__':
    t,a,b=map(int,sys.argv[1:4]);N=M=0
    for p in range(a,b+1):
        print(f'@@ {t}-{p}')
        for l in texte(t,p):
            N+=l['t'].count('⟦')*(l['k']=='c'); M+=(l['t'].count('⟦')+l['t'].count('⟨'))*(l['k']=='n'); print(('N ' if l['k']=='n' else '')+('¶ ' if l['r']>17 else '')+('~' if l['h']<23.5 else '')+ponct(l['t']))
    print('DRAPEAUX',N,M)
