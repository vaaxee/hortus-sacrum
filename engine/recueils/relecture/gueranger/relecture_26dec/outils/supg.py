import sys; from lib import *
def toks(s):
    s=s.replace('\xad','-'); s=re.sub(r"(\w)-[ \t]*\n\s*(?=[a-zà-ÿœæ])",r"\1",s)
    K=[];pre=''
    for w in s.split():
        k=key(w)
        if k: K.append((k,pre+w)); pre=''
        else: pre+=w
    return K
tot=Counter();by=defaultdict(Counter);ex=defaultdict(list)
for v in map(int,sys.argv[1].split(',')):
    T={'tess':toks(lis_tsv(v)),'cf':toks(open(D+f'cf/{v}/t.txt',errors='replace').read())}
    I={n:defaultdict(list) for n in T}
    for n,K in T.items():
        for i in range(len(K)-1): I[n][(K[i][0],K[i+1][0])].append(i)
    for t in (1,2):
        for l in open(D+f'lot{t}_ocr_{v}.tsv'):
            x=l.rstrip('\n').split('\t')
            if x[3]!='' : continue
            L,R=x[6].split('⟦⟧'); a=[key(w) for w in L.split() if key(w)]; b=[key(w) for w in R.split() if key(w)]
            if not a or not b: continue
            r=set()
            for n in T:
                for i in I[n].get((a[-1],b[0]),[]):
                    ctx=(len(a)>1 and i>0 and T[n][i-1][0]==a[-2]) or (len(b)>1 and i+2<len(T[n]) and T[n][i+2][0]==b[1])
                    if not ctx: continue
                    g=T[n][i][1]; d=T[n][i+1][1]
                    if re.search(r'^\W*[«“]',d) : r.add('«')
                    elif re.search(r'^\W*[‘"<]',d): r.add('«?')
                    if re.search(r'»\W*$',g) or re.search('^»',d): r.add('»')
                    r.add(n)
            z=''.join(sorted(q for q in r if q in '«»')) or ('«?' if '«?' in r else 'rien' if r else 'introuvé')
            by[x[2]][z]+=1; ex[(x[2],z)].append((v,x[1],L[-25:],R[:25]))
for a,c in sorted(by.items(),key=lambda z:-sum(z[1].values()))[:30]: print(repr(a),dict(c))
pickle=__import__('pickle');pickle.dump(dict(ex),open(D+'supg.pkl','wb'))
