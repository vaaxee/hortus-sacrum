"""aeoe.py v [--ecrire] : signe æ lu œ, a?, se, x, ce, « a» » dans un mot latin inconnu : rétabli quand une seule forme en æ est latine
et que la forme lue ne l'est pas ; la preuve note le témoin qui lit æ (ae), sinon « signe » (échantillon contrôlé sur l'image)"""
from dec import *; import itertools
def cand(w):
    S=[m.span() for m in re.finditer(r'œ|a\?|a;|a»|se(?!$)|se$|ce$|cc|ae|x$|oe',w)]
    out=set()
    if not S or len(S)>4: return out
    for n in (1,2):
        for c in itertools.combinations(S,n):
            if any(a[1]>b[0] for a,b in zip(c,c[1:])): continue
            r=w
            for a,b in c[::-1]: r=r[:a]+'æ'+r[b:]
            if re.fullmatch(r'[A-Za-zæœ]+',r) and lat(r) : out.add(r)
    return out
def frn(w): return w in FR or w.lower() in FR
if __name__=='__main__':
    v=int(sys.argv[1]);f=W+f'v{v:02d}.json';J=json.load(open(f));C={r[0]:r for r in pickle.load(open(D+f'c{v:02d}.pkl','rb'))}
    out=[];cn=Counter()
    for ei,e in enumerate(J['entrees']):
        if e.get('source'): continue
        r=C[ei];A,pos,R=r[3],r[4],r[5]; c=e['corps']; P={}
        assert all(c[a:b]==A[i] for i,(a,b) in enumerate(pos))
        for i,t in enumerate(A):
            m=re.match(r'^[^\wÀ-ÿ]*(.*?)([^\wÀ-ÿ]*)$',t); w=m.group(1)
            if t.strip('.,;:!»«*')!=w and ('a?' in t or 'a;' in t or 'a»' in t): w=re.sub(r'^[^\w]+','',t); w=re.sub(r'(?<!a)[^\w]+$','',w)
            if len(w)<3 or not re.search(r'[A-Za-zœ]',w): continue
            W0=w
            if lat(w) or frn(w) or w.isupper(): continue
            VR=re.compile(r'c[œæ]l|c[œæ]n|c[œæ]t|c[œæ]p|p[œæ]n|f[œæ]d|f[œæ]t|f[œæ]m|m[œæ]r|m[œæ]n|pr[œæ]l|[œæ]cum|[œæ]con',re.I)
            K=set()
            for n,x in R.get((i,i+1),{}).items():
                if not x or ' ' in x: continue
                y=re.sub('ae','æ',x)
                for S in (r'œ',r'a\?',r'a;',r'a»',r'se',r'ce',r'x$'):
                    for z in re.finditer(S,w):
                        q=w[:z.start()]+'æ'+w[z.end():]
                        if q==y and re.fullmatch('[A-Za-zæœ]+',q) and not VR.search(q): K.add(q)
                if y==w.replace('œ','æ') and 'œ' in w and not VR.search(y): K.add(y)
            if len(K)!=1: cn['plusieurs' if K else 'aucune']+= bool(K); continue
            b=K.pop(); tm=[n for n,x in R.get((i,i+1),{}).items() if x and key(x)==key(b)]
            if not lat_ctx(dict(A=A,s=i,t=i+1)): cn['contexte']+=1; continue
            P[i]=(w,b,'signe æ + '+'+'.join(tm) if tm else 'signe æ'); cn['témoin' if tm else 'signe']+=1
        for i in sorted(P,reverse=True):
            a,b=pos[i]; w,x,pr=P[i]; ctx=c[max(0,a-25):a].replace('\n',' ')+'⟦⟧'+c[b:b+25].replace('\n',' ')
            t=A[i]; k=t.index(w); out.append((v,e['cle'],t[:k]+w,t[:k]+x,'æ',pr,ctx)); c=c[:a]+t[:k]+x+t[k+len(w):]+c[b:]
        e['corps']=c
    print(v,dict(cn))
    if '--ecrire' in sys.argv:
        json.dump(J,open(f,'w'),ensure_ascii=False); open(D+f'lotE_ocr_{v}.tsv','w').write(''.join('\t'.join(map(str,x))+'\n' for x in out))
    else:
        import random; random.seed(1)
        for x in random.sample(out,min(60,len(out))): print(x[2],'→',x[3],'|',x[5],'|',x[6])
