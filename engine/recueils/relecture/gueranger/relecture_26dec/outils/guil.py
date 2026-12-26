"""guil.py v [--ecrire] : guillemet ouvrant « lu « a », « ce », « u », « c( », « <i »… : rétabli quand la seconde lecture du même exemplaire
(ou l'autre édition) porte « à cet endroit et aucun mot ; ôté s'il n'est que le guillemet répété en tête de ligne"""
from lib import *
G=re.compile(r"[a-zA-Z<>(\"'^*/\\{«»|.,;:!]{1,3}")
MOTS=set('de et en la le un il je tu se ne ou où du au si ma sa ta on in ad ex ut me te ab os les des est qui que'.split())
def toks(s):
    s=s.replace('\xad','-'); K=[];pre='';ant=False
    for l in s.split('\n'):
        prem=True; g=bool(re.match(r'\s*[«"]',l)); vide=not l.strip()
        for w in l.split():
            k=key(w)
            if k: K.append((k,pre+w,prem,ant)); pre='';prem=False
            else:
                pre+=w
        if not vide: ant=g
    return K
def index2(K):
    I=defaultdict(list)
    for i in range(len(K)-1): I[K[i][0],K[i+1][0]].append(i)
    return I
if __name__=='__main__':
    v=int(sys.argv[1]);f=W+f'v{v:02d}.json';J=json.load(open(f)); T=[('tess',toks(lis_tsv(v))),('cf',toks(open(D+f'cf/{v}/t.txt',errors='replace').read()))]
    T=[(n,K,index2(K)) for n,K in T]; L=[];cn=Counter()
    for e in J['entrees']:
        if e.get('source'): continue
        c,sep,notes=e['corps'].partition('\n\n### Notes\n'); M=list(re.finditer(r'\S+',c)); KY=[key(m.group()) for m in M]; R=[]
        for i,m in enumerate(M):
            w=m.group()
            if not G.fullmatch(w) or w.lower() in MOTS or w in('«','»',':',';','!','?','.',',','*','O','y','à'): continue
            p=[x for x in range(max(0,i-4),i) if KY[x]][-2:]; q=[x for x in range(i+1,min(len(M),i+5)) if KY[x]][:2]
            if len(p)<2 or len(q)<2: continue
            if q[0]!=i+1 or p[-1]!=i-1: continue
            for n,K,I in T:
                h=[j for j in I.get((KY[p[-1]],KY[q[0]]),[]) if (j>0 and K[j-1][0]==KY[p[0]]) or (j+2<len(K) and K[j+2][0]==KY[q[1]])]
                if not h: continue
                j=h[0]; d=K[j+1]
                if not re.match(r'[^\w»]*[«“]',d[1]): 
                    cn['pas de «']+=1; continue
                fin=M[i-1].group()[-1:] in ':.!?»;'
                ouv=(not d[2]) or (not d[3]) or (fin and M[i-1].group()[-1:]==':')
                R.append((m,'«' if ouv else '',n)); break
        for m,b,n in reversed(R):
            L.append((v,e['cle'],m.group(),b,'guillemet',n,c[max(0,m.start()-25):m.start()].replace('\n',' ')+'⟦⟧'+c[m.end():m.end()+25].replace('\n',' '))); cn[b or 'répété']+=1
            c=c[:m.start()]+b+c[m.end():] if b else c[:m.start()].rstrip(' ')+' '+c[m.end():].lstrip(' ')
        e['corps']=c+sep+notes
    print(v,dict(cn))
    if '--ecrire' in sys.argv: json.dump(J,open(f,'w'),ensure_ascii=False)
    open(D+f'lotG_ocr_{v}.tsv','w').write(''.join('\t'.join(map(str,x))+'\n' for x in L))
