# ou.py lot n1 n2 ... : retrouve la ligne d'un drapeau et fait une planche
import json,re,sys,subprocess
from asm import *
W=json.load(open(sys.argv[1]+'.json'));t=sys.argv[2];A=[]
for w in W:
    for i,(p,s,*_) in enumerate(w['P']):
        for m in re.finditer(r'⟦(\d+):([^⟧]*)⟧',s):
            if m[1] in sys.argv[3:]:
                x=re.sub(r'⟦\d+:([^¦]*)[^⟧]*⟧',r'\1',s[max(0,m.start()-60):m.start()])[-25:]+' '+m[2].split('¦')[1]
                best=(0,)
                for pp in range(p,p+4):
                    f=f't/{t}-{pp:03d}.tsv'
                    LL=[(st.median(q[1] for q in l),' '.join(q[4] for q in l)) for l in lignesT(f)]
                    for k in range(len(LL)):
                        y,l=LL[k]; r=difflib.SequenceMatcher(None,x,l,autojunk=False); r=sum(b.size for b in r.get_matching_blocks() if b.size>2)/len(x)
                        if r>best[0]: best=(r,pp,int(y))
                if len(best)>1: A.append(f'{t}-{best[1]}:{max(0,best[2]-52)}-{best[2]+92}')
print(A);subprocess.run(['python3','img.py','ou']+A)
