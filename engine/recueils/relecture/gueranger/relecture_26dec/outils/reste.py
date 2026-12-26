from dec import *
VS=[int(x) for x in sys.argv[1].split(',')];src=sys.argv[2]=='src'
for v in VS: ATT.update(attest(v))
n=0;seen=set()
for v in VS:
    for ei,cle,s_,A,pos,R,RAW in pickle.load(open(D+f'c{v:02d}.pkl','rb')):
        if bool(s_)!=src: continue
        for i,t in enumerate(A):
            w=norm(t)
            if known(w) or re.search(r'\[|\d',t) or len(w)<2: continue
            if re.search('[áíóúýǽ]',w) or lat(re.sub('[é]','e',w)): continue
            r={}
            for (a,b),q in R.items():
                if a<=i<b: r.update(q)
            if sum(1 for x in r.values() if x==w)>=1: continue
            n+=1; print(f"{v}|{ei}|{i}|{cle}|{w}|{r}|{' '.join(A[max(0,i-3):i+4])}")
print(n)
