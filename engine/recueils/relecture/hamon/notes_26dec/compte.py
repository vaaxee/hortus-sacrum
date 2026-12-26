from asm import *
order=[own[k][0][0] for k in sorted(own,key=key)];pos={i:n for n,i in enumerate(order)}
old={i:notes(e) for i,e in enumerate(E)}
sp=lambda s:re.sub(r'\s+',' ',s).strip()
st=collections.Counter();cat={}
for i,v in out.items():
    near=[x for g in order[max(0,pos[i]-2):pos[i]+3] for x in old[g]]
    J=' '.join(near);JN=nz(J)
    for p,j,t in v:
        x=nz(t)
        if any(sp(o)==t for o in near): c='inchangee'
        else:
            best=0
            for o in near:
                on=nz(o)
                if not x or not on: continue
                m=difflib.SequenceMatcher(None,x,on,autojunk=False)
                best=max(best,sum(b.size for b in m.get_matching_blocks() if b.size>3)/len(x))
            c='corrigee' if best>=.6 else 'ajoutee'
        st[c]+=1;cat[f'{p}.{j}']=c
print(st);json.dump(cat,open('cat.json','w'))
# doublons dans une meme meditation, meme page
for i,v in out.items():
    s=collections.Counter((p,t) for p,j,t in v)
    for q,n in s.items():
        if n>1: print('double',i,q,n)
