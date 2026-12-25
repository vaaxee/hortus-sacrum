import pickle,sys,re
F=set('le la les des du et un une il ils que qui dans pour pas nous vous est sur ce de par au aux leur son sa ses plus'.split())
for t in sys.argv[1]:
    N=pickle.load(open(f'flux-{t}-b.pkl','rb'))[1]
    for p,L in sorted(N.items()):
        for k,l in enumerate(L):
            w=re.findall(r"[a-zà-ÿ]+",l['t'].lower())
            if len(w)>3 and sum(x in F for x in w)/len(w)>.3: print(t,p,k,len(L),l['t'][:120])
