"""Compare hamon.json (O) aux deux lectures Tesseract (A,B). usage: comparer.py <json> <sortie.json> [tome pmin pmax]"""
import json,re,sys,difflib,statistics,collections
sys.path.insert(0,'/tmp/claude-0/s/751796777212/scratchpad/hamon')
from pages import lignes
TOK=re.compile(r"[A-Za-zÀ-ÖØ-öø-ÿœŒæÆſ]+|\d+|[^\s\w]")
def norm(t):
    t=t.replace('’',"'").replace('‘',"'").replace('—','-').replace('–','-').replace('“','"').replace('”','"')
    return t
def zones(t,p,v):
    """corps, notes : lignes ; titre courant et signature écartés"""
    L=lignes(t,p,v)
    if not L: return [],[]
    # titre courant : premières lignes, y<215, surtout capitales ou folio
    while L and L[0]['y']<230:
        if re.search(r'SOM|VEILL|M.DITA|MATIN|POINT',L[0]['t']): break
        s=re.sub(r"[^A-Za-zÀ-ÿ]",'',L[0]['t'])
        if len(s)<4 or sum(c.isupper() for c in s)>.55*len(s): L.pop(0)
        else: break
    big=[l['h'] for l in L if len(l['t'])>40]
    if not big: return L,[]
    # signature
    while L and (re.search(r"T\s?[.,]\s*[I1l]+",L[-1]['t']) and len(L[-1]['t'])<25 or len(re.sub(r'\W','',L[-1]['t']))<4): L.pop()
    # notes : corps plus petit mesuré par l'interligne (≈ 46 px corps, ≈ 36 notes) et la largeur moyenne d'un caractère
    def larg(l): 
        w=[x for x in l['w'] if len(x[0])>2]
        return sum(x[3] for x in w)/max(1,sum(len(x[0]) for x in w)) if w else 0
    med=statistics.median(larg(l) for l in L if len(l['t'])>40)
    k=len(L)
    while k>0:
        l=L[k-1]; g=larg(l)
        if g and g<.88*med and not (re.sub(r"[^A-Za-zÀ-ÿ]",'',l['t']).isupper()): k-=1
        elif len(l['t'])<8 and k>1 and larg(L[k-2])<.88*med: k-=1
        else: break
    k0=k
    while k>0:
        l=L[k-1]; g=larg(l)
        if PT.match(l['t']) or not g: break
        if g<.88*med: k-=1
        elif k<len(L) and l['y']>900 and L[k]['y']-l['y']<41: k-=1
        elif k>1 and g<.97*med and l['y']-L[k-2]['y']<41: k-=1
        elif k==len(L) and k>1 and l['y']-L[k-2]['y']<41 and l['y']>900 : k-=1
        else: break
    def fr(l):
        w=re.findall(r"[a-zà-ÿœ]+",l['t'].lower()); return sum(x in FR for x in w)/max(1,len(w))
    while k<k0 and (fr(L[k])>.13 or not re.match(r"\W|\d",L[k]['t']) or re.match(r"\W*R.sol",L[k]['t'])): k+=1
    Fr=set('le la les des du et un une il ils que qui dans pour pas nous vous est sur ce de par au aux leur son sa ses plus'.split())
    def f2(l):
        w=re.findall(r"[a-zà-ÿ]+",l['t'].lower()); return len(w)>3 and sum(x in Fr for x in w)/len(w)>.3 and not re.search('[æ]| est cum | qui est ejus|terris',l['t'])
    J=[j for j in range(k,len(L)) if f2(L[j]) and not re.match(r"[*$®“?‘'%&#]|\d",L[j]['t'])]
    if len(J)>1 or J==[k]:
        k=J[-1]+1
        while k<len(L) and not re.match(r"\W*[1-9][.,]? |[*$®“?‘'%&#]",L[k]['t']) : k+=1
    return L[:k],L[k:]
def toks(LL,p):
    out=[]; tit=None
    ms=[l['x'] for l in LL if len(l['t'])>40]; marge=statistics.median(ms) if ms else 0
    for l in LL:
        if PT.match(l['t']):
            q=re.sub(r'\W','',l['t'])[:4]
            tit='Premier' if q[:2] in('PR',) else 'Second' if q[:2] in('SE','DE') else 'Troisième' if q[:1]=='T' else 'Quatrième'
            continue
        l['tit']=tit; tit=None
        ws=[w for w in l['w']]
        while len(ws)>1 and not any(ch.isalnum() or ch in '«—-' for ch in ws[0][0]): ws.pop(0)
        l['par']=ws[0][1]-marge>22; l['deb']=ws[0]
        prem=True
        for i,w in enumerate(l['w']):
            for m in TOK.finditer(w[0]):
                out.append([norm(m.group()),p,w[1:5],prem,l,w[0]]); prem=False; out[-1].append(('deb',w is l['deb'] and m.start()==0))
        
    return out
def joindre(T):
    """mots coupés en fin de ligne : mot '-' | début de ligne suivante minuscule"""
    out=[];i=0
    while i<len(T):
        t=T[i]
        if t[0]=='-' and out and i+1<len(T) and T[i+1][3] and T[i+1][0][:1].isalpha() and out[-1][0].isalpha() and out[-1][4] is t[4] and T[i+1][4] is not t[4]:
            n=T[i+1]; o=out[-1]
            if n[0][0].isupper(): out.append(t); i+=1; continue
            if (o[0]+'-'+n[0]).lower() in COMP: out.append(t); i+=1; continue
            out[-1]=o[:]; out[-1][0]=o[0]+n[0]; out[-1].append(('coupe',o[0],n[0],n[1],n[2])); i+=2; continue
        out.append(t); i+=1
    return out
def flux(t,p0,p1,v):
    c=[];n=[]
    for p in range(p0,p1+1):
        try: a,b=zones(t,p,v)
        except FileNotFoundError: return None
        c+=toks(a,p); n+=toks(b,p)
    return guill(joindre(c)),joindre(n)
def guill(T):
    """les « répétés au début de chaque ligne d'une citation ouverte sont un usage typographique : écartés"""
    out=[];ouvert=False
    for t in T:
        if t[0]=='«':
            if ouvert and t[3]: continue
            ouvert=True
        elif t[0]=='»': ouvert=False
        elif ouvert and t[3] and t[0] in '#*"<<+=-•': continue
        out.append(t)
    return out
PT=re.compile(r"^\W*(PREM|SECO|DEUX|TROI|QUAT|PRE|TRO)[A-ZÉÈIÊl]*\W+P[A-Z]{2,5}\W*$")
COMP=set()
FR=set('le la les de des du vous nous que dans pour un une il elle je ce ces cette son sa ses mon ma mes par pas plus sur au aux avec mais on lui leur notre votre'.split())
def ligne_de(t): return t[4]['t']
def bornes(T):
    """segments (sommaire, corps) : la première méditation dont le début est sur la page"""
    seg=[];prev=None
    for k,t in enumerate(T):
        if not t[3] and not re.match(r"SOMMAIRE|M.DITATION",t[0].upper()): continue
        s=re.sub(r"[^A-Z]","",ligne_de(t).upper().replace('É','E'))
        if len(s)>40: continue
        if difflib.SequenceMatcher(None,s,'SOMMAIREPOURLAVEILLEAUSOIR').ratio()>.75: seg.append(('S',k))
        elif difflib.SequenceMatcher(None,s,'MEDITATIONPOURLEMATIN').ratio()>.75: seg.append(('M',k))
    S2=[]
    for z,k in seg:
        if S2 and S2[-1][0]==z and T[S2[-1][1]][4] is T[k][4]: S2[-1]=(z,k)
        else: S2.append((z,k))
    return S2
def ops(O,T):
    a=[x[0] for x in O]; b=[x[0] for x in T]
    return difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes()
def main():
    d=json.load(open(sys.argv[1])); E=d['entrees']; res=[]
    sel=sys.argv[3:]; st=collections.Counter()
    for i,e in enumerate(E):
        if sel and (e['tome']!=int(sel[0]) or not int(sel[1])<=e['page_pdf']<=int(sel[2])): continue
        nx=[x['page_pdf'] for x in E if x['tome']==e['tome'] and x['page_pdf']>e['page_pdf']]
        p1=min(nx) if nx else e['page_pdf']+4
        p1=min(p1,e['page_pdf']+12)
        F={v:flux(e['tome'],e['page_pdf'],p1,v) for v in 'ab'}
        if not all(F.values()): st['manque']+=1; continue
        corps,_,notes=e['corps'].partition('### Notes')
        for champ,txt,dec,zone in (('sommaire',e['sommaire'],0,0),('corps',corps,0,0),('notes',notes,len(corps)+9,1)):
            if not txt.strip(): continue
            O=[[norm(m.group()),m.start(),m.end()] for m in TOK.finditer(txt)]
            R={}
            for v in 'ab':
                T=F[v][zone]; R[v]={}
                oc=ops(O,T)
                for tag,i1,i2,j1,j2 in oc:
                    if tag=='equal': continue
                    if tag=='insert' and (i1==0 or i1==len(O)): continue
                    if i1==0: j1=max(j1,j2-(i2-i1))      # bords
                    if i2==len(O): j2=min(j2,j1+(i2-i1))
                    if j2-j1>40+3*(i2-i1): tag='trou'
                    R[v][(i1,i2)]=(tag,[x[0] for x in T[j1:j2]],[(x[1],x[2]) for x in T[max(0,j1-1):j2+1]][:40])
            ks=sorted(set(R['a'])|set(R['b']))
            for k in ks:
                a=R['a'].get(k); b=R['b'].get(k)
                i1,i2=k
                s=O[i1][1] if i1<len(O) else len(txt); f=O[i2-1][2] if i2>i1 else s
                if a and b and a[1]==b[1]: c='accord'
                elif a and b: c='divers'
                else: c='seul'
                st[c]+=1
                q=(a or b)
                res.append(dict(i=i,cle=e['cle'],tome=e['tome'],champ=champ,c=c,tag=q[0],s=s+dec,e=f+dec,o=txt[s:f],a=a and a[1],b=b and b[1],box=q[2],av=txt[max(0,s-35):s],ap=txt[f:f+35]))
    json.dump(res,open(sys.argv[2],'w'),ensure_ascii=False); print(st,len(res))
if __name__=='__main__': main()
