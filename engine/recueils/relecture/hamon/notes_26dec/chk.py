from asm import *
B=json.load(open('bilan.json'))
def part(x,big):
    x=nz(x);big=nz(big)
    m=difflib.SequenceMatcher(None,x,big,autojunk=False)
    return sum(b.size for b in m.get_matching_blocks() if b.size>2)/max(1,len(x))
order=[own[k][0][0] for k in sorted(own,key=key)];pos={i:n for n,i in enumerate(order)}
for i,m,x,s,q in B['lost']:
    for c in re.split(r'(?<=[.)])\s+(?=[*•?\d:iskB&8K—–]{1,3}[.,]?\s)',x):
        if len(nz(c))<5: continue
        best=max((part(c,z[2]),-abs(g-i),z[0],z[1],g,z[2]) for g in order[max(0,pos[i]-1):pos[i]+2] for z in out.get(g,[]))
        if best[0]<.75: print(i,m,round(best[0],2),repr(c),'|',best[2:])
print('--- moved');print([tuple(x) for x in B['moved']])
