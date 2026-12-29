# lignes qui commencent par un numéro dans une des deux lectures et qui n'ouvrent pas un alinéa numéroté du texte bâti
import sys,re,json,statistics as st
from rb import lignesT
lot,t=int(sys.argv[1]),int(sys.argv[2]);r=json.load(open(f'r{lot}.json'));K=list(map(int,r));nb=lambda s:re.sub(r'[^a-zà-ÿœæ]','',s.lower())
vu=set()
for i,p0 in enumerate(K):
    c,_,no=r[str(p0)]['corps'].partition('### Notes');bl=c.split('\n\n');num=[nb(b)[:14] for b in bl if re.match(r'\d°',b)];C=nb(c)
    for p in range(p0,(K[i+1] if i+1<len(K) else p0+9)+1):
        for d in ('t','t2'):
            for w in lignesT(f'{d}/{t}-{p:03d}.tsv'):
                T=[a[4] for a in w];s=' '.join(T)
                m=re.match(r"^\W*[0-9A-Zlti£$][0-9]?\W{0,2}[°ºo0*’'9ec]?\W{0,2} (\W*[A-ZÉÈÀ].{12,})",s)
                if not m: continue
                x=nb(m[1])[:14]
                if any(n[:9]==x[:9] or n[2:10]==x[2:10] for n in num): continue
                if x[2:12] in C and (p0,p,x[:9]) not in vu: vu.add((p0,p,x[:9]));print(p0,p,s[:60])
