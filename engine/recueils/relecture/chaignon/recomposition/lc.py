import json,re,sys
a,b=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (0,9999)
for w in json.load(open(sys.argv[1]+'.json')):
    o=[]
    for p,s,*pe in w['P']:
        if pe: continue
        for m in re.finditer(r'⟦(\d+):([^⟧]*)⟧',s):
            if not a<=int(m[1])<=b: continue
            q=[x.strip() for x in m[2].split('¦')]
            alt=[x for i,x in enumerate(q[1:]) if x!=q[0] and x not in q[1:i+1]]
            o.append(f"{m[1]} …{re.sub(r'⟦[0-9]+:([^¦]*)[^⟧]*⟧',r'\1',s[max(0,m.start()-60):m.start()]).strip()[-16:]} [{q[0]}] {' / '.join(alt)}")
    if o: print('##',w['p'],' ▪ '.join(o))
