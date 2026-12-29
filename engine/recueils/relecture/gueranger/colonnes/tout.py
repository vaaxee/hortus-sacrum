from ref import *
res={}; pg=set(); c=collections.Counter()
for n in (1,3,4,8,9,10,11,12,13,14,15):
    sc=Scan(n);E=json.load(open(R0+f'v{n:02d}.json'))['entrees']
    for e,x in enumerate(E):
        et=etat(sc,e)
        if not any(m>2 for *_,m in et): continue
        y,info,ote=refaire(sc,e,x['corps'])
        d=sac(x['corps']); d.subtract(sac(y)); d.subtract(sac(''.join(w for _,w in ote)))
        if any(d.values()): print('LETTRES',n,e,{k:v for k,v in d.items() if v})
        res[(n,e)]=(x['cle'],x['titre'],bool(x.get('source')),info,ote,y)
        c['lectures']+=1;c['src' if x.get('source') else 'ocr']+=1; c['passages']+=len(info); c['otes']+=len(ote)
        for *_,rs,s in info:
            for p,q,m in rs: pg|={(n,i) for i in range(p,q+1)}
pickle.dump((res,pg),open(D+'/res.pkl','wb')); print(c,len(pg))
for k,v in res.items():
    if v[2]: print(k,v[0],v[1],[r[2] for r in v[3]][:6])
