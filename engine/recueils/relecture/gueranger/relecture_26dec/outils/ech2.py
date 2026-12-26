"""ech2.py fichiers.tsv n graine sortie : tire n corrections écrites, montre l'image (situé par le contexte)"""
import random; from sheet import *
R=[l.rstrip('\n').split('\t') for f in sys.argv[1].split(',') for l in open(D+f)]
random.seed(int(sys.argv[3])); X=random.sample(R,min(int(sys.argv[2]),len(R)))
its=[]
for i,r in enumerate(X):
    v=int(r[0]); e=[e['corps'] for e in json.load(open(W+f'v{v:02d}.json'))['entrees'] if e['cle']==r[1]]
    pre,_,post=r[6].partition('⟦⟧')
    A=[];s=0
    for c in e:
        c=c.replace('\n',' ')
        for a in (pre,pre[-14:]):
            p=c.find(a+r[3]+post[:8])
            if p>=0: break
        if p<0: continue
        q=p+len(a); L=c[max(0,q-400):q].split(' ') ; 
        A=[x for x in c[max(0,q-400):q].split() if key(x)]; s=len(A); mid=[x for x in r[3].split() if key(x)] or ['x']; t=s+len(mid)
        A+=mid+[x for x in c[q+len(r[3]):q+len(r[3])+400].split() if key(x)]; break
    if not A: A=['x'];t=1
    its.append((i,v,A,s,t,f"{v} {r[2]} → {r[3]} | {pre[-18:]}_{post[:14]}"))
planche(its,sys.argv[4],2,30,int(sys.argv[5]) if len(sys.argv)>5 else 58)
