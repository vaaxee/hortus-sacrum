import json,sys,re
F={(x[0],x[1]):x[4] for x in json.load(open('final.json'))}
for a in sys.argv[1:]:
    n,e,p,*r=a.split('|'); y=F[(int(n),int(e))]; w=int(r[0]) if r else 150
    for m in list(re.finditer(re.escape(p) if not p.startswith('~') else p[1:],y))[:4]: print(f'== {n}/{e}',repr(y[max(0,m.start()-w):m.end()+w]))
    if not re.search(re.escape(p) if not p.startswith('~') else p[1:],y): print(f'== {n}/{e} rien',p)
