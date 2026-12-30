import sys,json
from dec import *; from pl import planche
import itertools
def variantes(w,la):
    P=[i for i,ch in enumerate(w) if ch in 'zaeoA'][:9]
    for n in (1,2):
        for S in itertools.combinations(P,n):
            for r in itertools.product('æœ',repeat=n):
                x=list(w)
                for i,c in zip(S,r): x[i]=c
                yield ''.join(x)
def mieux(a,w,cf,la):
    if a[:1].isupper() and w[:1].isalpha() and len(cl(a))-len(cl(w))==1 and lex(a[0]+w,la): return a[0]+w
    if la:
        V={v for v in variantes(w,la) if lex(v,la) and rat(cl(v),cl(a))>=.5}
        if len({cl(v) for v in V})==1: return sorted(V)[0]
        if V: return max(V,key=lambda v:(rat(cl(v),cl(a)),v.count('æ')))
    if not lex(a,la) and cf>=88 and rat(cl(a),cl(w))>=.6 and w[-1:]!='-': return w
    return a
def defaut(c):
    t,la,a,w,cf,ctx=c
    if t=='B': return lig(w) if la else w
    if t=='C': return a
    z=lig(w) if la else w
    if lex(z,la) and not lex(a,la): return z
    if not lex(z,la): return mieux(a,w,cf,la)
    return z if cf>=88 and len(cl(w))>=len(cl(a)) and rat(cl(a),cl(w))>=.3 else a
if __name__=='__main__' and sys.argv[1]=='refige':
    for t in 'ABC':
        X=json.load(open(f'cas_{t}.json')); json.dump([[k,c,defaut(c)] for k,c,_ in X],open(f'cas_{t}.json','w'),ensure_ascii=False)
elif __name__=='__main__':
    if sys.argv[1]=='fige':
        c=cas(tous()); K=sorted(c)
        for t in 'ABC': json.dump([[list(k),list(c[k]),defaut(c[k])] for k in K if c[k][0]==t],open(f'cas_{t}.json','w'),ensure_ascii=False)
    else:
        X=json.load(open(f'cas_{sys.argv[1]}.json'))
        for g in map(int,sys.argv[2:]):
            Y=[]
            for q in range(g*80,min(len(X),g*80+80)):
                k,c,d=X[q]; a,w=c[2],c[3]; Y.append((q,k[0],('*' if d==a else '')+a,('' if d==a else '*')+d if d!=a else w,k[2:]))
            planche(Y,f's{sys.argv[1]}{g}.png')
