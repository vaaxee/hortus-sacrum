import re,io,contextlib
src=open('refs.py').read()
src=src.replace("        cand=defaultdict(int)","        W=n(re.sub(r'[^\\w]',' ',quote));vv=[w for v in sorted(rng) for w in V.get((r,c,v),[])];near(k,j+1,W,vv,m.group(0));continue\n        cand=defaultdict(int)")
import difflib
def near(k,j,W,vv,txt):
    if not vv: return
    for op,a,b,c,d in difflib.SequenceMatcher(None,W,vv,autojunk=False).get_opcodes():
        if op=='replace' and b-a==d-c:
            for x,y in zip(W[a:b],vv[c:d]):
                if difflib.SequenceMatcher(None,x,y).ratio()>0.6 and x!=y: O.append((k,j,x,y,txt[-90:]))
O=[]
exec(src.split("print(nb,len(out))")[0])
print(len(O))
for o in O: print(o[0],o[1],o[2],'~',o[3],'|',o[4])
