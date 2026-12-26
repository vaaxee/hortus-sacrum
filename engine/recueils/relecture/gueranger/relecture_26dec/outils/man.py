from lib import *; import pickle
C={};J={};out=[]
for l in open(sys.argv[1]):
    k,r_=l.rstrip('\n').split('|',1); av,ap=r_.rsplit('|',1); v,ei,s=map(int,k.split(':'))
    if v not in C: C[v]={r[0]:r for r in pickle.load(open(D+f'c{v:02d}.pkl','rb'))}; J[v]=json.load(open(W+f'v{v:02d}.json'))
    r=C[v][ei]; c=J[v]['entrees'][ei]['corps']; p0=r[4][s][0]
    ps=[m.start() for m in re.finditer(r'(?<![\wÀ-ÿ])'+re.escape(av) if av[0].isalpha() else re.escape(av),c) if (not av[-1].isalpha() or not re.match(r'[\wÀ-ÿ]',c[m.end():m.end()+1]))]
    ps=[p for p in ps if abs(p-p0)<250]
    if not ps: print('MANQUE',l.strip(),'…',c[max(0,p0-30):p0+40]); continue
    p=min(ps,key=lambda p:abs(p-p0)); c=c[:p]+ap+c[p+len(av):]; J[v]['entrees'][ei]['corps']=c
    out.append((v,r[1],av,ap,'image',sys.argv[3] if len(sys.argv)>3 else 'image + un témoin',c[max(0,p-28):p].replace('\n',' ')+'⟦⟧'+c[p+len(ap):p+len(ap)+28].replace('\n',' ')))
for v in J: json.dump(J[v],open(W+f'v{v:02d}.json','w'),ensure_ascii=False)
open(D+sys.argv[2],'w').write(''.join('\t'.join(map(str,x))+'\n' for x in out)); print(len(out))
