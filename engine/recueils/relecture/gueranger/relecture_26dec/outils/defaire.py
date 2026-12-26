"""defaire.py fichier : v⇥avant⇥après⇥juste ; défait une correction (juste = avant) ou la remplace, dans le texte et dans le journal"""
from lib import *
n=0
for l in open(sys.argv[1]):
    v,a,b,j=l.rstrip('\n').split('\t')[:4]; f=W+f'v{int(v):02d}.json';J=json.load(open(f));ok=0
    for t in (1,2):
        p=D+f'lot{t}_ocr_{v}.tsv';R=[x.rstrip('\n').split('\t') for x in open(p)];S=[]
        for r in R:
            if (r[2],r[3])==(a,b):
                L,Q=r[6].split('⟦⟧')
                for e in J['entrees']:
                    if e['cle']!=r[1]: continue
                    for k in (28,18,10,6):
                        pat=re.compile(r'\s+'.join(re.escape(z) for z in (L[-k:]+b+Q[:k]).split()))
                        h=list(pat.finditer(e['corps']))
                        if len(h)==1: break
                    if len(h)!=1: 
                        pat=re.compile(re.escape(L[-9:].strip())+r'\s+'+re.escape(b)); h=list(pat.finditer(e['corps']))
                    if len(h)!=1: print('INTROUVÉ',r,len(h)); S.append(r); break
                    m=h[0]; g=m.group(); i=g.index(b,max(0,len(L[-k:].strip())-2) if len(g)>len(b)+8 else 0); s=m.start()+i
                    assert e['corps'][s:s+len(b)]==b
                    e['corps']=e['corps'][:s]+j+e['corps'][s+len(b):]; ok+=1; open(D+'exclus.tsv','a').write(f'{v}\t{r[1]}\t{a}\t{b}\n')
                    if j!=a: r[3]=j;r[4]='image';r[5]='image';S.append(r)
                    print(v,r[1],a,'→',j,'|',e['corps'][max(0,s-25):s+len(j)+25].replace('\n',' ')); break
            else: S.append(r)
        open(p,'w').write(''.join('\t'.join(x)+'\n' for x in S))
    json.dump(J,open(f,'w'),ensure_ascii=False)
    if not ok: print('RIEN',v,a,b)
