"""Texte final : res_*.pkl + mise au net + ret.txt -> final.json ; python3 final.py"""
import pickle,glob,re,json,sys
def net(s):
    s=re.sub(r'([,;:.!?]) +([,;:.])(?!\.)(?= |\n|$)',lambda m: m[1] if m[1]==m[2] or m[1] in '!?;:' and m[2] in ',.' else m[0],s)
    s=re.sub(r'([,;:.])\1(?!\.)(?=[ \n]|$)',r'\1',s)
    s=re.sub(r'\.,(?= [a-zéèàæœê])',',',s); s=re.sub(r',\.(?= [A-ZÉÈÀÆŒ])','.',s)
    s=re.sub(r"\b(Jésus|Saints?|Saintes?|Notre|Très|Marie|Jean|(?:l')?Esprit|Vierge|Quatre|Charles|Sixte|Pont|Frères|Torre)- (?=[A-ZÉ])",r'\1-',s)
    # titres courants et signatures de feuille, ornements, signes seuls
    s=re.sub(r"(?:(?:L?E|IK) )?T(?:EMPS|IÎ\.MPS|Iî\.MPS|EMKS)[ .\\]*(?:APR[ÈE]S|\.?PRÈS) LA (?:l')?P?EN?TE(?:C[OÔ][A-Za-z]{2,3}\.?)?(?: ?(?:—|-) ?T\.? ?[IVl]+ ?[.,]?)?(?: \?ô)?",'',s)
    s=re.sub(r"(?:(?:ES id )?(?:LE|Le|le) )?TEMPS PASCAL[.,]?(?: —)?",'',s)
    s=re.sub(r"(?m)^(?:(?:[<*]?[CcfwtTA][tTlLiIV][A-Z<>iIlA»±ïjl]{0,4}|\(XlX|<ti>|<TiX) ?){4,}",'',s)
    s=re.sub(r"(?:^|(?<=\n\n))(?:m\^|r\^|\^|_J|j>og|[;:!\\*]|T\. I+\.?|r|j|_\._)(?=\n\n|$)",'',s)
    s=re.sub(r'\n{3,}','\n\n',s).replace('  ',' ')
    s=re.sub(r"(page|pages) (\d*[oiO]\d*[oiO\d]*|[oi]+\d+)\b",lambda m: m[1]+' '+m[2].replace('o','0').replace('O','0').replace('i','1'),s)
    s=re.sub(r"\b([Aa]\w*(?:t|e|a))- (t-(?:il|elle|on)\b)",r'\1-\2',s)
    return s
def charge():
    D={}
    for f in glob.glob('res_*.pkl'): D.update(pickle.load(open(f,'rb'))[0])
    F={}
    for k,v in sorted(D.items()):
        y=v[5]; p=0; segs=[]
        for a,z,rs,s in v[3]:
            q=y.find(s,p)
            if q<0: q=y.find(s)
            if q<0: print('segment introuvable',k,rs[:1],s[:50]); continue
            t=net(s); y=y[:q]+t+y[q+len(s):]; segs.append([rs[0][0] if rs else 0,q,q+len(t)]); p=q+len(t)
        F[k]=[v[0],v[1],y,segs]
    return F
def retouches(F,fic='ret.txt'):
    n=0
    for i,l in enumerate(open(fic),1):
        l=l.rstrip('\n')
        if not l or l[0]=='#': continue
        c=l.split('\t'); k=tuple(map(int,c[0].split()))
        if k not in F:   # entrée sans région relue : prise telle quelle dans le recueil
            x=json.load(open(f'/home/user/hortus-g/data/recueils/gueranger/v{k[0]:02d}.json.orig' if 0 else f'orig/v{k[0]:02d}.json'))['entrees'][k[1]]; F[k]=[x['cle'],x['titre'],x['corps'],[]]
        fic=='ret2.txt' and c.__setitem__(1,re.sub('(?m)(^|⏎)(DEUX|TROIS)IEME (SECR[EÈ]TE|COLLECTE|POSTCOMMUNION)',lambda m: m[1]+m[2]+'IÈME '+m[3].replace('ETE','ÈTE'),c[1])); a,b=c[1].replace('⏎','\n'),(c[2] if len(c)>2 else '').replace('⏎','\n'); y=F[k][2]
        depl=a[:1]=='>'   # ">morceau<TAB>ancre" : le morceau est déplacé à la suite de l'ancre (césure recollée)
        if depl: a=a[1:]; ancre=b; b=''
        if '[…]' in a:   # du premier morceau (unique) jusqu'à la fin du second
            Z=a.split('[…]'); q=y.find(Z[0]); z=q+len(Z[0]); ok=y.count(Z[0])==1
            for w in Z[1:]:
                w_=y.find(w,z); ok=ok and w_>=0; z=w_+len(w)
            if not ok: print(fic[:-4],i,k,y.count(Z[0]),'début/fin :',a[:60]); continue
            a=y[q:z]
        m=y.count(a)
        if m!=1: print(fic[:-4],i,k,m,'fois :',a[:60]); continue
        q=y.find(a); F[k][2]=y[:q]+b+y[q+len(a):]; d=len(b)-len(a); n+=1
        for g in F[k][3]:
            if g[1]>q: g[1]+=d
            if g[2]>q: g[2]+=d
        if depl:
            y=F[k][2]; g0=len(y[:q].rstrip('\n')); z0=q+len(y[q:])-len(y[q:].lstrip('\n')); joint='\n\n' if (y[:g0] and y[z0:]) and (g0<q or z0>q) else ' '
            y=y[:g0].rstrip(' ')+joint+y[z0:].lstrip(' ') if y[z0:] else y[:g0]
            if y.count(ancre)!=1: print(fic[:-4],i,k,'ancre',y.count(ancre),ancre[:60]); continue
            p=y.find(ancre)+len(ancre); mot=a.strip('\n')
            y=(y[:p-1] if ancre[-1]=='-' else y[:p]+('\n\n' if a[:2]=='\n\n' else ' '))+mot+y[p:]
            F[k][2]=y; F[k][3]=[]
    print('retouches',n)
ACC={'EPITRE':'ÉPÎTRE','ÉPITRE':'ÉPÎTRE','EPÎTRE':'ÉPÎTRE','EVANGILE':'ÉVANGILE','SECRETE':'SECRÈTE','SECRETES':'SECRÈTES','SEQUENCE':'SÉQUENCE','BENEDICTION':'BÉNÉDICTION','VEPRES':'VÊPRES','PREMIERES':'PREMIÈRES','PREMIERE':'PREMIÈRE','PREFACE':'PRÉFACE','REPONS':'RÉPONS','MEMOIRE':'MÉMOIRE','DEUXIEME':'DEUXIÈME','TROISIEME':'TROISIÈME','QUATRIEME':'QUATRIÈME','SIXIEME':'SIXIÈME','ONZIEME':'ONZIÈME','INTROIT':'INTROÏT','PENTECOTE':'PENTECÔTE','PRIERE':'PRIÈRE','FETE':'FÊTE','APRES':'APRÈS'}
def titre(m):   # lignes tout en capitales : l'édition y met les accents
    l=m.group(0)
    if not l.isupper(): return l
    if re.match(r'L[EB] TEMPS APR.S .{0,4}A\.? PENTEC.TE.*T',l): return ''   # signature du bas de page
    return re.sub(r'[A-ZÀ-Ÿ]+',lambda w:ACC.get(w.group(0),w.group(0)),l)
TITRES=[(re.compile(r'^.{4,60}$',re.M),titre),(re.compile(r'\n{3,}'),lambda m:'\n\n')]
def passe(v,regles):
    """remplacements qui changent la longueur : les bornes des segments suivent"""
    for r,f in regles:
        y=v[2]; out=[]; p=0; dec=[]
        for m in r.finditer(y):
            n=f(m)
            if n==m.group(0): continue
            out+=[y[p:m.start()],n]; p=m.end(); dec.append((m.start(),len(n)-len(m.group(0))))
        v[2]=''.join(out)+y[p:]
        for g in v[3]:
            for i in (1,2): g[i]+=sum(d for q,d in dec if q<g[i])
if __name__=='__main__':
    open('ret2.txt','a').close(); F=charge()
    from fins import fins; print('fins',fins(F,(lambda *a: print(*a)) if len(sys.argv)>1 else None)); retouches(F); [v.__setitem__(2,re.sub(r'(?m)^(DEUX|TROIS)IEME (SECR[EÈ]TE|COLLECTE|POSTCOMMUNION)',lambda m: m[1]+'IÈME '+m[2].replace('ETE','ÈTE'),v[2])) for v in F.values()]; [v.__setitem__(2,re.sub(r'(Isr|Mich|Raph|Rapha|Nathan)æl',r'\1ael',v[2])) for v in F.values()]; import apres; apres.apres(F); print('regles',len(apres.J)); retouches(F,'ret2.txt'); [v.__setitem__(2,re.sub(r'jugements à Isr(?:æ|a)el|jugements à Isræl','jugements à Israël',v[2]).replace('Isræl','Israel')) for v in F.values()]; json.dump([[*k,*v] for k,v in F.items()],open('pre.json','w'),ensure_ascii=False); [v.__setitem__(2,re.sub(r"(?<=[a-zé»]) ?\^+(?=[ .,;:])| '+(?=[.,;:])",'',v[2])) for v in F.values()]; [v.__setitem__(2,re.sub(r'(?<=[a-zéèêàâîôû])- « (?=[a-zéèêàâîôû])','',v[2])) for v in F.values()]; import ces; ces.lexique(v[2] for v in F.values()); [passe(v,[(ces.R,ces.un)]+TITRES) for v in F.values()]; import notes; print('notes',notes.notes(F)); json.dump([[*k,*v] for k,v in F.items()],open('final.json','w'),ensure_ascii=False); print(len(F))
