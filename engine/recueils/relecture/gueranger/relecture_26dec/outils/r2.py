from dec import *
VS=[int(x) for x in sys.argv[1].split(',')];src=sys.argv[2]=='src'
for v in VS: ATT.update(attest(v))
n=0
for v in VS:
    ac,rj=decisions(v); done={(o['ei'],i) for o in ac for i in range(o['s'],o['t'])}
    for ei,cle,s_,A,pos,R,RAW in pickle.load(open(D+f'c{v:02d}.pkl','rb')):
        if bool(s_)!=src: continue
        for i,t in enumerate(A):
            w=norm(t)
            if known(w) or re.search(r'\[|\d',t) or len(w)<2 or (ei,i) in done: continue
            if re.search('[áíóúýǽ]',w): continue
            r=defaultdict(list)
            for (a,b),q in R.items():
                if a<=i<b:
                    o=' '.join(norm(x) for x in A[a:b])
                    for k,x in q.items():
                        if x==o: r['=']+=[k]
                        elif x and known(x) and lev(x,o)<=max(2,.35*len(o)) and not re.sub('œ|æ|ae|oe|é|è|ê','e',x.lower())==re.sub('œ|æ|ae|oe|é|è|ê','e',o.lower()): r[o+' → '+x]+=[k]
            if '=' in r or not r: continue
            n+=1; print(f"{v}:{ei}:{i}",{k:'+'.join(x) for k,x in r.items()},'|',' '.join(A[max(0,i-3):i+4]))
print(n)
