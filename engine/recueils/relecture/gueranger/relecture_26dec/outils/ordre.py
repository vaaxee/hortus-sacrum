"""struct.py vols [--ecrire] : remet dans l'ordre du livre les entrées OCRisées, d'après la mise en page lue par
Tesseract : titres courants, folios et signatures ôtés (consignés) ; notes de bas de page réunies à la fin ;
colonnes latine et française séparées. Aucun autre mot n'est ôté : contrôle par multiensemble."""
from tl import *
import pickle
FR=set("le la les de des du et est un une que qui dans par pour nous vous il elle son sa ses au aux ne pas en sur avec ce cette mais plus tout votre notre se leur sont je mon ma mes à où été comme".split())
LA=set("et est in ad cum non ut qui quae quæ quod de ex ejus eius deus domine dominus dei deo nos nobis tuum tua te tibi me mihi meum sunt ab per sed omnes omnia christi christe sancti ejus hoc qua quam enim super autem suum sua".split())
def langue(ws):
    f=l=0
    for w in ws:
        k=norm(w).lower()
        if k in FR: f+=1
        if k in LA: l+=1
        if re.search(r"^[dlqnsjc]'",k): f+=1
        if re.search(r"[éèêàç]",k): f+=.5
        if re.search(r"(us|um|is|it|unt|am|em|ae|æ|ibus)$",k) and k not in FR: l+=.4
    return 'la' if l>f else 'fr'
def med(l): l=sorted(l);return l[len(l)//2]
def analyse(v,p):
    """liste ordonnée d'éléments (genre, lignes) : tete, sig, note, plein, G, D"""
    L=[l for l in tlines(v,p) if any(key(w[4]) for w in l['w'])]
    if len(L)<4: return None
    L.sort(key=lambda l:l['y'])
    ws=[w for l in L for w in l['w'] if len(key(w[4]))>1]
    xs=sorted(w[0] for w in ws);xe=sorted(w[0]+w[2] for w in ws)
    X0=xs[len(xs)//60];X1=xe[-1-len(xe)//60];C=(X0+X1)/2; larg=X1-X0
    # couper les lignes qui traversent la gouttière
    M=[]
    for l in L:
        w=sorted(l['w']);cut=None
        for a,b in zip(w,w[1:]):
            g0,g1=a[0]+a[2],b[0]
            if g1-g0>=16 and g0<C+30 and g1>C-30: cut=(g0,g1,b[0]) if not cut or g1-g0>cut[1]-cut[0] else cut
        l['cut']=cut if l['x0']<C-60 and l['x1']>C+60 else None
        l['cote']='G' if l['x1']<=C+25 else 'D' if l['x0']>=C-25 else 'P'
        M.append(l)
    n=len(M)
    # une ligne coupable est en colonnes si ses voisines le sont aussi (même gouttière)
    def etroite(l): return l['cote'] in 'GD' and l['x1']-l['x0']>larg*.22 and l['h']<=48
    for i,l in enumerate(M):
        if l['cote']=='P' and l['cut']:
            s=0
            for m in M[max(0,i-5):i+6]:
                if m is l or abs(m['y']-l['y'])>170: continue
                if etroite(m): s+=1
                elif m['cote']=='P' and m['cut'] and min(m['cut'][1],l['cut'][1])-max(m['cut'][0],l['cut'][0])>=8: s+=1
                elif m['cote']=='P' and not m['cut'] and m['h']>=30: s-=1
            dy=min([abs(m['y']-l['y']) for m in M[max(0,i-6):i+7] if m is not l and abs(m['y']-l['y'])>24 and m['x0']<C-60 and m['x1']-m['x0']>larg*.2] or [44])
            gw=[w[4] for w in l['w'] if w[0]<l['cut'][2]];dw=[w[4] for w in l['w'] if w[0]>=l['cut'][2]]
            lg,ld=langue(gw),langue(dw)
            l['col']=not(dy>=49 and 38<=l['h']<=43) and dy<=60 and (s>=3 or (s>=1 and dy<=48 and l['h']<=37) or (lg!=ld and l['h']<=37 and len(gw)>1 and len(dw)>1))
    for _ in range(2):
        for i,l in enumerate(M):
            if not l.get('col'): continue
            a=next((m for m in M[:i][::-1] if l['y']-m['y']>24),None);b=next((m for m in M[i+1:] if m['y']-l['y']>24),None)
            bon=lambda m: m is not None and abs(m['y']-l['y'])<130 and (m.get('col') or etroite(m))
            if not bon(a) and not bon(b): l['col']=False
    R=[]
    for l in M:
        if l.get('col'):
            for c,f in (('G',lambda w:w[0]<l['cut'][2]),('D',lambda w:w[0]>=l['cut'][2])):
                w=[x for x in l['w'] if f(x)]
                if w: R.append(dict(l,w=w,x0=min(x[0] for x in w),x1=max(x[0]+x[2] for x in w),cote=c,t=' '.join(x[4] for x in w)))
        else: R.append(l)
    R.sort(key=lambda l:(l['y'],l['x0']))
    # tête : au-dessus du premier vrai blanc
    ys=[l['y'] for l in R]; genre={}
    y0=ys[0]
    for a,b in zip(R[:3],R[1:4]):
        if len(re.sub(r'[^A-Za-zÀ-ÿ]','',a['t']))<4 and b['y']-a['y']>30 and a['y']==y0: genre[id(a)]='tete'; y0=b['y']
        else: break
    corps=[l for l in R if l['y']>y0+55]
    hb=med([l['h'] for l in R])
    if corps:
        y1=corps[0]['y']
        T=[l for l in R if y0<=l['y']<=y0+55]
        if y1-max(l['y'] for l in T)>=60 and sum(len(l['w']) for l in T)<=12 and y0<330 and not re.search(r'^(LE|LES) [IVXL]+ [A-Z]+',T[0]['t']):
            for l in T: genre[id(l)]='tete'
    B=[l for l in R if id(l) not in genre]
    # signature : dernière ligne
    if B:
        l=B[-1]
        if (re.search(r"T\s*[.,]?\s*[IVXl1]+\.?|^\W*\d{1,2}\W*$",l['t']) and (l['x0']>C or l['t'].upper()==l['t']) and l['y']-(B[-2]['y'] if len(B)>1 else 0)>20 and l['y']>1900) or re.search(r'\bT\. ?[IVX]+\b.*\d',l['t']):
            for m in B[-3:]:
                if abs(m['y']-l['y'])<20: genre[id(m)]='sig'
    if B and id(B[-1]) not in genre and len(B)>3:
        l=B[-1]; z=re.sub(r'[^A-Za-zÀ-ÿ]','',l['t'])
        if l['y']-B[-2]['y']>=90 and len(z)>6 and sum(x.isupper() for x in z)>=.7*len(z) and 'T' in z: genre[id(l)]='sig'
    B=[l for l in B if id(l) not in genre]
    # ligne pleine que Tesseract a coupée en deux : interligne et corps du texte courant
    for l in B:
        if l['cote'] in 'GD' and not l.get('col') and 37<=l['h']<=44:
            o=[m for m in B if m is not l and abs(m['y']-l['y'])<=22 and m['cote'] in 'GD' and m['cote']!=l['cote']]
            dy=min([abs(m['y']-l['y']) for m in B if abs(m['y']-l['y'])>24] or [0]); 
            pl=[m for m in B if m['cote']=='P' and not m.get('col') and 45<=abs(m['y']-l['y'])<=170]
            if o and pl and dy>=46: l['pleine']=1; l['ypl']=min([l['y']]+[m['y'] for m in o])
    for l in B:
        if l.get('pleine'): l['y']=l['ypl'];l['cote']='P'
    B.sort(key=lambda l:(l['y'],l['x0'])); R=[l for l in R if genre.get(id(l))=='tete']+B+[l for l in R if genre.get(id(l))=='sig']
    # colonnes : vraies si l'autre côté existe à proximité
    for l in B:
        if l['cote'] in 'GD':
            o='D' if l['cote']=='G' else 'G'
            ok=any(m['cote']==o and abs(m['y']-l['y'])<=70 and m['x1']-m['x0']>larg*.12 for m in B)
            genre[id(l)]=l['cote'] if ok else '?'
        else: genre[id(l)]='plein'
    # '?' : bout d'une colonne qui continue seule, ou ligne courte en pleine page
    for sens in (1,-1):
        S=B if sens==1 else B[::-1]
        for i,l in enumerate(S):
            if genre[id(l)]!='?': continue
            for m in S[max(0,i-6):i][::-1]:
                dy=abs(m['y']-l['y']);g=genre[id(m)]
                if g=='?' or dy<20: continue
                if g=='plein' and dy<=60 and m['x1']-m['x0']>larg*.6: genre[id(l)]='plein';break
                if g==l['cote'] and dy<=80 and l['h']<=48: genre[id(l)]=g;break
    for l in B:
        if genre[id(l)]=='?': genre[id(l)]='plein'
    # notes : du bas, bloc de petites lignes pleines commençant par un chiffre d'appel
    deb=None
    for i in range(len(B)-1,max(-1,len(B)-16),-1):
        l=B[i]
        if re.match(r'^\W*\d?\s*[.,]?\s*A[NU][TC]\b',l['t'],re.I): break
        if genre[id(l)]!='plein' or l['h']>38 : 
            if re.match(r'^\W*[1-9lI]\s*[.,]\s*\S',l['t']) and l['h']<=41 and genre[id(l)]!='P': pass
            else: break
        if re.match(r'^\W*[1-9lI]\s*[.,]?\s*[A-ZÉ]',l['t']) or re.match(r'^\W{1,3}\s*[A-ZÉ][a-z]+\.',l['t']): deb=i
    if deb is not None and min(sum(genre[id(l)]==g for l in B[deb:]) for g in 'GD')>=2: deb=None
    if deb is not None and B[deb]['y']>700 and (deb==0 or B[deb]['y']-B[deb-1]['y']>=48):
        for l in B[deb:]: genre[id(l)]='note'
    if deb is None:
        i=len(B)
        while i>0 and genre[id(B[i-1])]=='plein' and B[i-1]['h']<=36 and len(B)-i<12: i-=1
        if 0<i<len(B) and B[i]['y']-B[i-1]['y']>=60 and B[i]['y']>1500:
            for l in B[i:]: genre[id(l)]='note'
        elif 0<i<len(B) and B[i]['y']>1400 and B[i-1]['h']>=37 and re.search(r'\d',' '.join(l['t'] for l in B[i:])) and len(B)-i>=2:
            for l in B[i:]: genre[id(l)]='note'
    marg={g:med([l['x0'] for l in B if genre[id(l)]==g] or [0]) for g in ('plein','G','D')}
    prev={}
    for l in R:
        l['g']=genre[id(l)]; q=prev.get(l['g'])
        ind=l['x0']-marg.get(l['g'],0)
        lett=lambda x:next((re.sub(r'[^\w]','',w[4]) for w in sorted(x['w']) if re.search(r'[^\W\d_]',w[4])),'')
        cap=lambda x:len(lett(x))>=2 and lett(x).isupper() or bool(re.match(r'^[A-ZÉ]$',lett(x))) and x['h']>50
        if l['g'] not in marg: l['al']=False
        elif q is None: l['al']=26<=ind
        elif cap(q) and l['y']-q['y']<75: l['al']=False
        else: l['al']=l['y']-q['y']>75 or 26<=ind and q['x0']-marg[l['g']]<26 or cap(l) and ind>=20
        if l['g']=='note': l['al']=bool(re.match(r'^\W*[1-9lI]\s*[.,]',l['t']))
        prev[l['g']]=l; l['w'].sort()
    return R
def flux(v,ps):
    """mots de Tesseract dans l'ordre de lecture : (mot, genre, début d'alinéa, page)"""
    out=[];zone=None;notes=[];rebut=[]
    def vide():
        nonlocal zone
        if not zone: return
        S={}
        for (g,ls) in zone: S.setdefault(g,[]).append(ls)
        for g in ('la','fr'):
            for k,ls in enumerate(S.get(g,[])):
                for a,l in enumerate(ls):
                    for b,w in enumerate(l['w']): out.append((w[4],g,(b==0 and (l['al'] or (k==0 and a==0))),l['p']))
        zone=None
    manq=[];sanst=[]
    for p in ps:
        R=analyse(v,p)
        if R is None: manq.append(p); continue
        if not any(l['g']=='tete' for l in R): sanst.append(p)
        i=0;B=[]; notes.append((f'zzznote{p}','note',True,p))
        for l in R:
            if l['g'] in('tete','sig'): rebut+=[(w[4],l['g'],b==0,p) for b,w in enumerate(l['w'])]
            elif l['g']=='note': notes+=[(w[4],'note',b==0 and l['al'],p) for b,w in enumerate(l['w'])]
            else: B.append(l)
        while i<len(B):
            if B[i]['g']=='plein':
                vide(); l=B[i]
                out+=[(w[4],'plein',b==0 and l['al'],p) for b,w in enumerate(l['w'])]; i+=1; continue
            j=i
            while j<len(B) and B[j]['g'] in 'GD': j+=1
            G=[l for l in B[i:j] if l['g']=='G'];Dd=[l for l in B[i:j] if l['g']=='D']
            lg,ld=[langue([w[4] for l in X for w in l['w']]) if X else None for X in (G,Dd)]
            if lg==ld: lg,ld='la','fr'
            zone=(zone or [])+[(lg or 'fr',G),(ld or 'fr',Dd)]
            zone=[z for z in zone if z[1]]
            i=j
    vide()
    th=defaultdict(list)
    for x in rebut:
        if x[1]=='tete': th[x[3]].append(x[0])
    for p in sanst:
        for q in (p-2,p+2,p-4,p+4):
            if q in th: rebut+=[(w,'tete',b==0,p) for b,w in enumerate(th[q]) if not re.search(r'\d',w)]; break
    return out,notes,rebut,manq
OUVR=re.compile(r'^[«(\[„"“—–-]+$|^\(\($')
def unites(c):
    """mots de notre texte, signes isolés rattachés ; [texte, séparateur qui précède]"""
    U=[];att=None
    for m in re.finditer(r'(\s*)(\S+)',c):
        sp,w=m.group(1),m.group(2); sep='\n\n' if sp.count('\n')>=2 else '\n' if '\n' in sp else ' ' if sp else ''
        if key(w):
            if att: U.append([att[0]+' '+w,att[1]]);att=None
            else: U.append([w,sep])
        elif att: att[0]+=' '+w
        elif OUVR.match(w) or not U or sep=='\n\n': att=[w,sep]
        else: U[-1][0]+=' '+w
    if att: U[-1][0]+=' '+att[0]
    return U
def aligner1(A,B,PB):
    """ancres par trigrammes, page attendue tirée des trigrammes uniques, un mot pour un mot"""
    KA=[key(x) for x in A];KB=[key(x) for x in B]; ia=defaultdict(list);ib=defaultdict(list)
    for i in range(len(KA)-2): ia[tuple(KA[i:i+3])].append(i)
    for j in range(len(KB)-2): ib[tuple(KB[j:j+3])].append(j)
    uni=sorted((l[0],PB[ib[g][0]]) for g,l in ia.items() if len(l)==1 and len(ib.get(g,()))==1 and len(''.join(g))>=9)
    if not uni: return {}
    # suite croissante de pages (rejet des écarts)
    ok=[]
    for n,(i,p) in enumerate(uni):
        w=sorted(q for _,q in uni[max(0,n-12):n+13]); md=w[len(w)//2]
        if abs(p-md)<=1: ok.append((i,p))
    import bisect
    I=[i for i,_ in ok]
    def attendu(i):
        k=bisect.bisect(I,i); w=sorted(p for _,p in ok[max(0,k-9):k+9]); return w[len(w)//2]
    C=[]
    for g,l in ia.items():
        for j in ib.get(g,()):
            for i in l:
                if abs(PB[j]-attendu(i))<=1: C.append((i,j))
    S=set(C); b=Counter((i//12,(j-i)//6) for i,j in C)
    sc=lambda i,j: sum(b.get((i//12+a,(j-i)//6+d),0) for a in(-1,0,1) for d in(-1,0,1))
    C.sort(key=lambda x:-sc(*x)); m={};pr=set()
    for i,j in C:
        for d in range(3):
            if i+d not in m and j+d not in pr: m[i+d]=j+d;pr.add(j+d)
    return m
def coeur(u): return ''.join(re.findall(r'\S+',u))
def refaire(v,c,ps):
    coupe=''
    k=re.search(r'\n\nFIN D[UE] (TOME|TEMPS)',c)
    if k: c,coupe=c[:k.start()],c[k.start():]
    U=unites(c); A=[u[0] for u in U]
    fl,notes,rebut,manq=flux(v,ps)
    T=[x for x in fl+notes+rebut if key(x[0])]
    B=[x[0] for x in T]
    # nos mots coupés en fin de ligne correspondent aux deux moitiés de Tesseract : clés telles quelles
    m=aligner1(A,B,[x[3] for x in T]); KA=[key(a) for a in A];KB=[key(b) for b in B]
    # prolonger de proche en proche, avec tolérance
    pris=set(m.values())
    import difflib
    def proche(a,b): return a==b or (len(a)>2 and len(b)>2 and difflib.SequenceMatcher(None,a,b).ratio()>=.6)
    for _ in range(3):
        for i in range(len(A)):
            if i in m: continue
            for d in (-1,1):
                k=i+d
                if k in m and 0<=m[k]-d<len(B) and (m[k]-d) not in pris and proche(KA[i],KB[m[k]-d]): m[i]=m[k]-d;pris.add(m[i]);break
        for i in range(len(A)-1,-1,-1):
            if i in m: continue
            if i+1 in m and m[i+1]-1>=0 and (m[i+1]-1) not in pris and proche(KA[i],KB[m[i+1]-1]): m[i]=m[i+1]-1;pris.add(m[i])
    # têtes : un mot isolé de l'ordre (folio…) attaché par exactitude dans la même plage
    H=defaultdict(list)
    for j in range(len(B)):
        if j>=len(B)-len([x for x in rebut if key(x[0])]): H[(T[j][3],T[j][1])].append(j)
    pg=[None]*len(A)
    for i in m: pg[i]=T[m[i]][3]
    for (p,g),js in H.items():
        cle_=''.join(KB[j] for j in js); lettres=re.sub(r'\d','',cle_)
        if len(lettres)<5: continue
        I=[i for i in range(len(A)) if pg[i]==p and m[i]<len(B)-sum(map(len,H.values()))]
        if len(I)<8: continue
        best=(0,None)
        for a in range(max(0,min(I)-60),min(len(A),max(I)+60)):
            for L in range(max(1,len(js)-2),len(js)+3):
                x=''.join(KA[a:a+L]); 
                if abs(len(x)-len(cle_))>6: continue
                r=difflib.SequenceMatcher(None,re.sub(r'\d','',x),lettres,autojunk=False).ratio()+.002*(L==len(js))
                if r>best[0]+.001: best=(r,(a,L))
        if best[0]>=.72:
            a,L=best[1]
            while a>0 and L<len(js)+5 and '\n\n' not in (U[a][1] or '') and len(KA[a-1])<=3 and (re.search(r'\d',U[a-1][0]) or '\n\n' in (U[a-1][1] or '')): a-=1;L+=1
            for o,i in enumerate(range(a,a+L)):
                if i in m: pris.discard(m[i])
                m[i]=js[min(o,len(js)-1)]
    cov=len(m)/max(1,len(A))
    pos={}
    i=0;n=len(A)
    while i<n:
        if i in m: pos[i]=(m[i],0); i+=1; continue
        s=i
        while i<n and i not in m: i+=1
        g=m.get(s-1);h=m.get(i)
        k=0
        if g is not None:
            j=g+1
            while j<len(B) and j not in pris: k+=1;j+=1
        kh=0
        if h is not None:
            j=h-1
            while j>=0 and j not in pris: kh+=1;j-=1
        q=i-s
        if g is None: a=0
        elif h is None: a=q
        elif h==g+k+1 : a=q
        else: a=min(q,k) if k+kh>=1 else (q if A[s-1][-1:] in '-' or True else 0); a=q-min(q-a,kh) if kh else (a if k>=q else q)
        for t in range(s,i):
            if t-s<a: pos[t]=(g,t-s+1)
            else: pos[t]=(h,-(i-t))
    nf,nn=len([x for x in fl if key(x[0])]),len([x for x in notes if key(x[0])])
    cat=lambda j:'c' if j<nf else 'n' if j<nf+nn else 'r'
    # alinéas de notes que Tesseract a mal lus : références détachées, sans correspondant dans le corps
    j0={T[j][3]:j for j in range(nf,nf+nn) if B[j].startswith('zzznote')}
    q=0
    while q<n:
        r=q+1
        while r<n and '\n\n' not in (U[r][1] or ''): r+=1
        par=' '.join(U[i][0] for i in range(q,r)); mc=sum(1 for i in range(q,r) if i in m and m[i]<nf)
        if r-q<=40 and not re.search(r'\bAnt\b|\bANT\b|A\\T',par) and mc<=.34*(r-q) and all(not(i in m and m[i]>=nf+nn) for i in range(q,r)) and re.search(r"\d|\b[IVXLivxl]{2,}\b",par) and (re.match(r"^\W*[1-9Il]\s?[.,]\s?\W?[A-Z]",par) or re.match(r"^\W*(?:[IVX1-9l]+\.? )?[A-Z][a-zé]{1,11}[.,]",par)):
            p0=next((pg[i] for i in range(q-1,-1,-1) if pg[i]),None)
            if p0 in j0:
                for i in range(q,r):
                    if not(i in m and m[i]>=nf): pos[i]=(j0[p0],1+(i-q)*.001)
        q=r
    # un mot n'est « rebut » que s'il répond au titre courant, ou s'il en est le folio
    gr=defaultdict(list)
    for i in range(n):
        if cat(pos[i][0])=='r': gr[(T[pos[i][0]][3],T[pos[i][0]][1])].append(i)
    fq=defaultdict(str)
    for j in range(nf+nn,len(B)): fq[(T[j][3],T[j][1])]+=KB[j]+' '
    for k,I in gr.items():
        ks=fq[k].split(); tl=len(re.sub(r'[\d ]','',fq[k])) or 1
        # suites de mots contigus : un titre courant commence par une capitale ou un folio et se détache du texte
        suites=[]
        for i in sorted(I):
            if suites and i-suites[-1][-1]==1: suites[-1].append(i)
            else: suites.append([i])
        rejet=set()
        for r in suites:
            while r and re.match(r'\W*[a-zà-ÿ]{2,}',U[r[0]][0]) : rejet.add(r.pop(0))
            if not r: continue
            t=' '.join(U[i][0] for i in r); f=len(re.sub(r'\d','',''.join(KA[i] for i in r)))/tl
            dét='\n\n' in (U[r[0]][1] or '') or r[0]==0 or r[-1]+1>=n or '\n\n' in (U[r[-1]+1][1] or '')
            court=all(len(KA[i])<=5 for i in r) and re.search(r'\d',t)
            intr=lambda i: re.match(r'\W*[a-zà-ÿ]{3,}',U[i][0]) and not any(proche(KA[i],z) for z in ks)
            while r and intr(r[-1]): rejet.add(r.pop())
            if not r: continue
            t=' '.join(U[i][0] for i in r); f=len(re.sub(r'\d','',''.join(KA[i] for i in r)))/tl
            intrus=any(intr(i) for i in r); m1=[z for z in ks if not z.isdigit()][:1]
            if not re.search(r'\d',t) and m1 and not intrus:
                w=[KA[i] for i in r if len(KA[i])>2][:1]
                if w and not proche(w[0],m1[0]) and not any(proche(w[0],z) and len(z)<5 for z in ks[:2]) and f<.9: rejet|=set(r); continue
            if not re.search(r'\d',t) and t[-1]!='.' and r[-1]+1<n and '\n\n' not in (U[r[-1]+1][1] or ''): rejet|=set(r); continue
            f=f if (dét or re.search(r'\d',t) or t[-1]=='.') and not (intrus and not re.search(r'\d',t)) else 0
            for i in r[1:]:
                if re.fullmatch(r'(TIERCE|SEXTE|NONE|MESSE|V[EÊ]PRES|LAUDES|MATINES|COMPLIES)\W*',U[i][0]): rejet|={i,i-1}|({i-2} if U[i-1][0]=='LA' else set())
            if re.match(r"A (LA MESSE|TIERCE|SEXTE|NONE|LAUDES|MATINES|V[EÊ]PRES)\.?$",t): rejet|=set(r); continue
            if not (f>=.75 or dét and f>=.35 and not intrus or court or dét and len(r)<=2 and all(len(KA[i])<=3 for i in r)): rejet|=set(r)
        for i in I:
            bon=i in m and (any(proche(KA[i],z) for z in ks) or len(KA[i])<=4 or difflib.SequenceMatcher(None,KA[i],KB[m[i]]).ratio()>=.45) or len(KA[i])<=5 and re.search(r'\d',U[i][0])
            if not bon or i in rejet:
                a=i-1
                while a>=0 and cat(pos[a][0])!='c': a-=1
                b=i+1
                while b<n and not(b in m and cat(m[b])=='c'): b+=1
                if a>=0 and (i-a<=b-i or b>=n) : pos[i]=(pos[a][0],pos[a][1]+(i-a)*.01)
                elif b<n: pos[i]=(m[b],-(b-i))
    ordre=sorted(range(n),key=lambda i:pos[i])
    corps=[i for i in ordre if cat(pos[i][0])=='c'];nots=[i for i in ordre if cat(pos[i][0])=='n'];reb=[i for i in ordre if cat(pos[i][0])=='r']
    return U,T,m,pos,corps,nots,reb,cov,manq,coupe
def ecrit(U,T,pos,L):
    s=''
    pr=None
    for i in L:
        u,sep=U[i]; j,d=pos[i]
        al=T[j][2] and d==0
        if pr is None: s=u; pr=i; continue
        jp,dp=pos[pr]
        x=re.sub(r'[^\w]','',U[pr][0])
        if i==pr+1 and x.isupper() and len(x)<=9 and not re.search(r'[.,:;!?»)]',U[pr][0]) and re.search(r'(^|\n\n)\S+$',s) and re.match(r"\W*[a-zà-ÿA-ZÉ]",u): s+=' '+u;pr=i;continue
        fin=re.search(r'[.!?:;»)]\W*$',U[pr][0])
        chg=T[jp][1]!=T[j][1]
        if i==pr+1:
            if sep=='\n\n' and not chg and not al and (not fin or re.match(r'\W*[a-zà-ÿ]',u)): sep=' '
            elif chg: sep='\n\n'
        else: sep='\n\n' if chg or al else ' '
        if T[j][1]=='note' and '\n\n' in (U[i][1] or ''): sep='\n\n'
        s+=(sep or ' ')+u; pr=i
    return s
if __name__=='__main__':
    PG=json.load(open(D+'pages.json'))
    for v in [int(x) for x in sys.argv[1].split(',')]:
        J=json.load(open(W+f'v{v:02d}.json')); J_=[]
        ocr=[e for e in J['entrees'] if not e.get('source')]
        out=open(D+f'struct_{v}.txt','w')
        pg={}
        for x in PG[str(v)][0]: pg.setdefault(x[0],[]).append(x)
        for e in ocr:
            x=pg[e['cle']].pop(0); ps=list(range(x[1]-1,x[2]+2))
            U,T,m,pos,corps,nots,reb,cov,manq,coupe=refaire(v,e['corps'],ps)
            inv=sum(1 for a,b in zip(corps,corps[1:]) if b!=a+1)
            new=ecrit(U,T,pos,corps); nt=ecrit(U,T,pos,nots)
            if nt: new+='\n\n### Notes\n\n'+nt
            R=ecrit(U,T,pos,reb)+coupe
            def ote(z):
                global R_; R_+=' '+z.group(1); return ' '
            R_=''
            new=re.sub(r"(?<=[\w,;'-])\s+((?:\S{0,3}\d\S{0,2} )?(?:Le|LE|I\.e|Lc) Temps (?:Pascal|après la Pentecôte)\.?(?: \S{0,2}\d\S{0,3})?)\s+(?=[a-zà-ÿ])",ote,new); R+=R_
            a=Counter(e['corps'].split());b=Counter(new.split())+Counter(R.split());b['###']-=bool(nt);b['Notes']-=bool(nt)
            assert not (a-b) and not (+b-a),(a-b,b-a)
            print(v,e['cle'],e['titre'][:30],'mots',len(U),'alignés %.3f'%cov,'sauts',inv,'notes',len(nots),'rebut',len(reb),'pages sans',manq)
            if '--ecrire' in sys.argv:
                e['corps']=new; J_.append((v,e['cle'],e['titre'][:40],R.replace('\n',' ')))
            out.write(f"\n\n######## {e['cle']} {e['titre']}\n{new}\n\n[[REBUT]] {R}\n")
        if '--ecrire' in sys.argv:
            json.dump(J,open(W+f'v{v:02d}.json','w'),ensure_ascii=False)
            open(D+f'otes_{v:02d}.tsv','w').write(''.join('\t'.join(map(str,x))+'\n' for x in J_))
