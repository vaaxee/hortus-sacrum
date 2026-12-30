"""Dépose final.json dans data/recueils/gueranger/vNN.json et dresse la liste avant / après (tsv).
   Usage : ecrire.py <racine du dépôt> [--ecrire]. L'ordre, les clés et les titres des lectures ne changent pas."""
import json,re,sys,difflib,html,unicodedata,collections,os
from notes import OFF
R=sys.argv[1]; F=json.load(open('final.json')); D=f'{R}/data/recueils/gueranger/'
cl=lambda s:re.sub(r'[^a-z]','',unicodedata.normalize('NFD',s.lower().replace('æ','ae').replace('œ','oe')).encode('ascii','ignore').decode())
C={}
def pages(t):
    if t not in C:
        x=open(f'x{t:02d}/d.xml',encoding='utf8',errors='ignore').read(); I={}
        for n,p in enumerate(re.split(r'<OBJECT ',x)[1:]):
            z=cl(' '.join(html.unescape(w) for w in re.findall(r'<WORD[^>]*>([^<]*)</WORD>',p)))
            for i in range(len(z)-13): I.setdefault(z[i:i+14],set()).add(n)
        C[t]={k:next(iter(v)) for k,v in I.items() if len(v)==1}
    return C[t]
def page(t,y,q,z,prev):
    c=collections.Counter(); I=pages(t)
    for a in (range(max(0,q-40),z+40,11)):
        k=cl(y[a:a+40])[:14]
        if k in I and abs(I[k]-prev)<60: c[I[k]]+=1
    return c.most_common(1)[0][0] if c else None
mots=lambda s:[(m[0],m.start(),m.end()) for m in re.finditer(r'\S+',s)]
court=lambda s,n=260:(s if len(s)<=n else s[:n*3//5]+' […] '+s[-n*2//5:]).replace('\n',' ⏎ ').replace('\t',' ')
if __name__=='__main__':
    V={}; L=[]; B=collections.defaultdict(lambda:[0,0,0])
    PRETS=set(os.environ.get('TOMES','1 3 4 8 9 10 11 15').split())   # tomes entièrement relus ; « 12:38 » pour une seule lecture
    for t,e,k,ti,x,s in F:
        if str(t) not in PRETS and f'{t}:{e}' not in PRETS: continue
        d=V.setdefault(t,json.load(open(f'{D}v{t:02d}.json'))); y=d['entrees'][e]
        o=json.load(open(f'orig/v{t:02d}.json'))['entrees'][e]
        assert y['cle']==k and y['titre']==ti and 'source' not in y and y['corps'] in (o['corps'],x),(t,e)
        assert not re.search(r'[\x00-\x08]|⏎|�',x)
        a,b=mots(o['corps']),mots(x); G=[]
        for op,i,j,u,v in difflib.SequenceMatcher(None,[w[0] for w in a],[w[0] for w in b],autojunk=False).get_opcodes():
            if op=='equal': continue
            if G and i-G[-1][1]<25: G[-1][1]=j; G[-1][3]=v
            else: G.append([i,j,u,v])
        P=[pages(t).get(cl(x[q:q+40])[:14]) for q in range(0,len(x),60)]; P=[p for p in P if p is not None]; med=sorted(P)[len(P)//2] if P else 0
        for i,j,u,v in G:
            ao,az=(a[i][1] if i<len(a) else len(o['corps'])),(a[j-1][2] if j>i else a[i][1] if i<len(a) else len(o['corps']))
            bo,bz=(b[u][1] if u<len(b) else len(x)),(b[v-1][2] if v>u else b[u][1] if u<len(b) else len(x))
            p=page(t,x,bo,bz,med); L.append((t,p-OFF[t] if p is not None and t in OFF else '?',k,ti,court(o['corps'][ao:az]),court(x[bo:bz]))); 
        B[t][0]+=1; B[t][1]+=len(G); B[t][2]+=len(x)-len(o['corps']); y['corps']=x
    os.makedirs('sortie',exist_ok=True)
    with open('sortie/liste.tsv','w') as f:
        f.write('tome\tpage\tlecture\ttitre\tavant\taprès\n')
        for l in L: f.write('\t'.join(map(str,l))+'\n')
    for t in sorted(B): print(t,B[t])
    print(sum(b[0] for b in B.values()),len(L),'sans page',sum(l[1]=='?' for l in L),os.path.getsize('sortie/liste.tsv'))
    if '--ecrire' in sys.argv:
        for t,d in V.items(): open(f'{D}v{t:02d}.json','w').write(json.dumps(d,ensure_ascii=False))
