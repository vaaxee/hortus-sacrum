"""pg.py tome n [n…] : texte de final.json qui correspond à chaque page n (alinéas, rognés à la page)"""
import json,re,sys,html,unicodedata,collections
def cl(s): return unicodedata.normalize('NFD',s.lower().replace('æ','ae').replace('œ','oe')).encode('ascii','ignore').decode()
t=int(sys.argv[1]); x=open(f'x{t:02d}/d.xml',encoding='utf8',errors='ignore').read(); O=re.split(r'<OBJECT ',x)[1:]
F=[]
for e in json.load(open('final.json')):
    if e[0]==t:
        W=[(m.start(),m.end(),cl(m.group())) for m in re.finditer(r'[^\W\d_]{3,}',e[4])]; F.append((e[1],e[4],W))
IX=collections.defaultdict(list)
for k,(e,y,W) in enumerate(F):
    for i in range(len(W)-1): IX[W[i][2],W[i+1][2]].append((k,i))
for n in sys.argv[2:]:
    w=re.findall(r'[^\W\d_]{3,}',' '.join(html.unescape(a) for a in re.findall(r'<WORD[^>]*>([^<]*)</WORD>',O[int(n)]))); w=[cl(a) for a in w]
    H=[h for a in zip(w,w[1:]) for h in IX.get(a,())]
    if not H: print('=====',n,'RIEN'); continue
    # fenêtre la plus dense
    C=collections.Counter((k,i//150) for k,i in H); k=max(C,key=lambda c:C[c]+C.get((c[0],c[1]+1),0))
    I=sorted(i for kk,i in H if kk==k[0] and (k[1]-3)*150<=i<=(k[1]+5)*150)
    e,y,W=F[k[0]]; lo=W[I[0]][0]; hi=W[I[-1]+1][1]; print(f'===== {t}:{n} e{e}')
    q=0; R=[]
    for p in y.split('\n\n'):
        a,b=q,q+len(p); q=b+2
        J=[W[i][0] for i in I if a<=W[i][0]<b]; K=[[]]
        for j in J:
            if K[-1] and j-K[-1][-1]>250: K.append([])
            K[-1].append(j)
        g=max(K,key=len); J=[j for k in K if len(k)>=max(3,len(g)/3) or k is g for j in k]
        if len(J)<2 or (len(J)<6 and len(p)>400): R.append((0,p)); continue
        s=max(a,J[0]-40) if J[0]-a>60 else a; f=min(b,J[-1]+60) if b-J[-1]>90 else b
        R.append((1,('…' if s>a else '')+y[s:f]+('…' if f<b else '⏎⏎')))
    for i,(k,p) in enumerate(R):
        if k: print(p)
        elif len(p)<200 and any(r[0] for r in R[max(0,i-1):i+2]): print('·',p+'⏎⏎')
