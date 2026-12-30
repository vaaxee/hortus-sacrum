"""alinéas coupés au milieu d'un mot ou sans fin, avec leur page"""
import json,re,sys,sc3
from sc3 import *
T=lieux()
for x in F:
    if x[0] not in map(int,sys.argv[1].split(',')): continue
    y=x[4]
    for m in re.finditer(r"([a-zà-ÿæœ]-|[a-zà-ÿæœ,])\n\n",y):
        a=y[y.rfind('\n\n',0,m.start())+2 if y.rfind('\n\n',0,m.start())>=0 else 0:m.end()-2]
        if len(a)<120: continue
        print(f"[{x[0]} {x[1]}] n{page(T,x[0],x[1],y,m.start())} {len(a)} …{a[-60:]!r} ⏎ {y[m.end():m.end()+50]!r}")
