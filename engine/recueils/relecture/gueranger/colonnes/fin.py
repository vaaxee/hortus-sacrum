"""Dernier passage : mots du texte refait inconnus du lexique, avec leur contexte."""
import pickle,re,sys,collections
from regles import connu
from fus import cl
out=[]
for f in sys.argv[1:]:
    for n,e,i,b,c,lg,M in pickle.load(open(f'blocs_{f}.pkl','rb')):
        M=[[w]+list(m[1:]) for m in M for w in (m[0].split() or [''])]
        W=[m[0] for m in M]
        k=0
        while k<len(W):
            w=W[k]; j=k+1
            if re.search(r'[^\W\d_]-$',w) and j<len(W) and W[j][:1].islower(): w=w[:-1]+W[j]; j+=1
            x=w.strip('.,;:!?*«»()†—"\' ’'); bad=False
            if x and not re.fullmatch(r"[IVXLC]+|\d+|[ivxlc]+|V/|R/|&|Ier",x):
                if re.search(r"[^\w'’\- ]|[\d_]|[a-zæœ][A-ZÆŒ]",x) or not connu(x,lg): bad=True
            if len(x)==1 and x.lower() not in 'aàôoyeé': bad=True
            if bad: out.append((n,e,i,b,c,lg,w,' '.join(W[max(0,k-4):j+4]),M[k][1],{m[2] for m in M[k:j]},[m[1] for m in M[k:j]],[m[0] for m in M[k:j]]))
            k=j
pickle.dump(out,open('fin.pkl','wb'))
if __name__=='__main__':
    print(len(out),collections.Counter(o[0] for o in out))
    C=collections.Counter(o[6] for o in out); print(C.most_common(60))
