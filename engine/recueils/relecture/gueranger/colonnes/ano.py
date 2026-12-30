"""Écarts d'ordre ou de mots entre le texte refait et les deux lectures neuves de la même colonne."""
import sys,pickle,difflib,collections,json
from cmp import *; from fus import kk
def ops(a,b): return [o for o in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes() if o[0]!='equal']
def lu(n,i,b,c,p,k):
    try: T=tess(n,(i,b,c),p,k) if p else tess(n,(i,b,c))
    except Exception: return None
    return T
out=[]
def joint(ws):
    r=[]
    for w in ws:
        if r and r[-1][0].endswith('-') and w[0][:1].islower(): r[-1]=(r[-1][0][:-1]+w[0],r[-1][1])
        else: r.append(w)
    return [(kk(w),w,l) for w,l in r if kk(w)]
for f in sys.argv[1:]:
    for n,e,i,b,c,lg,M in pickle.load(open(f'blocs_{f}.pkl','rb')):
        R=[]
        for p,k in ((None,0),('u',2/3)):
            T=lu(n,i,b,c,p,k)
            if T: R.append(joint([(x[0] if isinstance(x,(list,tuple)) else x,None) for x in T]))
        F=joint(M); 
        if not R: continue
        bad=None
        for r in R:
            s=set()
            for t,a,z,x,y in ops([w[0] for w in F],[w[0] for w in r]):
                if t=='replace' and z-a==y-x: continue            # mot lu autrement : tranché ailleurs
                fa=''.join(w[0] for w in F[a:z]); fb=''.join(w[0] for w in r[x:y])
                if difflib.SequenceMatcher(None,fa,fb).ratio()>.75: continue
                s|=set(range(a,max(z,a+1)))
            bad=s if bad is None else bad&s
        g=[]
        for q in sorted(bad):
            if g and q-g[-1][-1]<=3: g[-1].append(q)
            else: g.append([q])
        for q in g:
            a,z=q[0],min(q[-1]+1,len(F)); l=next((w[2] for w in F[a:]+F[:a][::-1] if w[2]),None)
            out.append((n,e,i,b,c,lg,' '.join(w[1] for w in F[max(0,a-4):a])+' «'+' '.join(w[1] for w in F[a:z])+'» '+' '.join(w[1] for w in F[z:z+4]),l))
json.dump(out,open('ano.json','w'),ensure_ascii=False); print(len(out),collections.Counter(x[0] for x in out))
