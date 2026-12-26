"""ctx.py v : chaque insertion, notre texte et le second témoin côte à côte"""
from lib import *
v=int(sys.argv[1])
def lire(p): return [(key(w),w) for w in re.sub(r"(\w)[-\xad]\s*\n\s*(?=[a-zà-ÿœæ])",r"\1",p).split() if key(w)]
K=lire(open(D+f'cf/{v}/t.txt',errors='replace').read()); T=lire(lis_tsv(v))
def ix(K):
    d=defaultdict(list)
    for i in range(len(K)-1): d[(K[i][0],K[i+1][0])].append(i)
    return d
IT=ix(T)
E={e['cle']:e['corps'] for e in json.load(open(W+f'v{v:02d}.json'))['entrees']}
n=0
for t in (1,2):
    for l in open(D+f'lot{t}_ocr_{v}.tsv'):
        r=l.rstrip('\n').split('\t')
        if r[4]!='insertion': continue
        L,R=r[6].split('⟦⟧'); c=E[r[1]].replace('\n',' '); w=r[3].strip()
        i=c.find(L[-12:]+' '+w); i=i if i>=0 else c.find(L[-8:]+' '+w)
        nous=c[max(0,i-22):i+len(w)+42] if i>=0 else '??'+L[-15:]+'_'+w+'_'+R[:20]
        toks=[key(x) for x in nous.split() if key(x)]; vote=Counter()
        A=[key(x) for x in c[max(0,i-110):i+130].split() if key(x)]
        for a in range(len(A)-1):
            for j in IT.get((A[a],A[a+1]),()): vote[j-a]+=1
        te=''
        if vote:
            d,_=vote.most_common(1)[0]; p=len([key(x) for x in c[max(0,i-110):i+12].split() if key(x)]); te=' '.join(x for _,x in T[max(0,d+p-5):d+p+9])
        print(n,r[1],'|',nous,'|',te); n+=1
