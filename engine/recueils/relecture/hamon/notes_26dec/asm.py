import sys,json,re
from attr2 import *
from man import M
M['1-47']=6;M['1-468']=2
coupe=dict(res)
for k in amb: coupe[k]=M.get(k,0)
for k in M:
    assert k in coupe
    if k in res and res[k]!=M[k]: print('conflit',k,res[k],M[k])
    coupe[k]=M[k]
json.dump(coupe,open('coupe.json','w'))
cur=None;out={}  # rang -> [(page,no,texte)]
orph=[]
for k in sorted(set(pages)|set(own),key=key):
    n=f.get(k,[]);c=coupe.get(k,0) if k in own else len(n)
    for j,t in enumerate(n[:c]):
        (orph.append((k,j+1,t)) if cur is None else out.setdefault(cur,[]).append((k,j+1,t)))
    if k in own:
        cur=own[k][0][0]
        for j,t in enumerate(n[c:]): out.setdefault(cur,[]).append((k,j+1+c,t))
json.dump({str(i):v for i,v in out.items()},open('affect.json','w'),ensure_ascii=False)
if __name__=='__main__':
    print('orphelines',orph[:9],len(orph));print('total',sum(map(len,out.values())),'entrees',len(out))
    # rapprochement avec l'existant
    allf=[(i,p,j,t) for i,v in out.items() for p,j,t in v];byn={}
    for q in allf: byn.setdefault(nz(q[3]),[]).append(q)
    st=collections.Counter();moved=[];lost=[];corr=[];used=set()
    order=[own[k][0][0] for k in sorted(own,key=key)];pos={i:n for n,i in enumerate(order)}
    for i,e in enumerate(E):
        for m,x in enumerate(notes(e)):
            best=None
            near=[order[p] for p in range(max(0,pos[i]-2),min(len(order),pos[i]+3))]
            cand=[(sim(x,z[2])+(0.02 if g==i else 0)-(0.01 if (z[0],z[1]) in used else 0),(g,)+tuple(z)) for g in near for z in out.get(g,[])]
            s,q=max(cand) if cand else (0,None)
            if s<.55: lost.append((i,m+1,x,round(s,2),q and q[1:]));continue
            used.add((q[1],q[2]))
            st['ok' if q[3]==x else 'corr']+=1
            if q[3]!=x: corr.append((x,q[3]))
            if q[0]!=i: moved.append((i,m+1,q[0],q[1],q[2]))
    print(st,'deplacees',len(moved),'sans correspondance',len(lost),'reprises',len(used))
    for l in lost: print(l)
    json.dump(dict(moved=moved,corr=corr,lost=lost,used=sorted(used)),open('bilan.json','w'),ensure_ascii=False)
