import pickle,os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
from dec import tous
res=tous()
pg={(k[0],i) for k,v in res.items() if not v[2] for *_,rs,s in v[3] for p,q,m in rs for i in range(p,q+1)}
def f(a):
    n,i=a; o=f'{D}/x{n:02d}/n{i}.jpg'
    for _ in range(3):
        if os.path.exists(o) and os.path.getsize(o)>20000: return 1
        subprocess.run(['curl','-sfL','--max-time','90','-o',o,f'https://archive.org/download/lanneliturgiqu{n:02d}gu/page/n{i}.jpg'])
    print('manque',a,flush=True); return 0
print(len(pg)); 
with ThreadPoolExecutor(6) as ex: print(sum(ex.map(f,sorted(pg))))
