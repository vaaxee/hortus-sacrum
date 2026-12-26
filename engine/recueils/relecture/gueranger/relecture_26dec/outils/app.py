"""app.py vols src|ocr : écrit les corrections dans le dépôt et le fichier de décisions"""
from dec import *
VS=[int(x) for x in sys.argv[1].split(',')];mode=sys.argv[2];ecrire='--ecrire' in sys.argv
for v in VS: ATT.update(attest(v))
L=[];TT=Counter()
REJ={tuple(l.rstrip('\n').split('\t')[:4]) for l in open(D+'exclus.tsv')} if os.path.exists(D+'exclus.tsv') else set()
for v in VS:
    f=W+f'v{v:02d}.json';J=json.load(open(f));es=J['entrees']
    ac,_=decisions(v);par=defaultdict(list)
    for o in ac:
        if bool(o['src'])==(mode=='src'): par[o['ei']].append(o)
    for ei,l in par.items():
        c=es[ei]['corps'];n0=c
        for o in sorted(l,key=lambda o:-o['s']):
            a,b,new=rendre(o,c); old=c[a:b]
            if old==new: continue
            ctx=c[max(0,a-28):a].replace('\n',' ')+'⟦⟧'+c[b:b+28].replace('\n',' ')
            if (str(v),o['cle'],old,new) in REJ: continue
            L.append((v,o['cle'],old.replace('\n','⏎'),new,o['c'],'+'.join(sorted(o['tem'])),ctx)); TT[o['c']]+=1
            c=c[:a]+new+c[b:]
            if new=='' : c=c[:a].rstrip(' ')+(' ' if c[a:a+1]!='\n' else '')+c[a:].lstrip(' ')
        es[ei]['corps']=c
    if ecrire: json.dump(J,open(f,'w'),ensure_ascii=False); 
MAN=[l.rstrip('\n').split('\t') for l in open(D+f'manuel_{mode}.tsv')] if os.path.exists(D+f'manuel_{mode}.tsv') else []
for v,cle,av,ap,pr in MAN:
    if int(v) not in VS: continue
    f=W+f'v{int(v):02d}.json';J=json.load(open(f))
    for e in J['entrees']:
        if e['cle']==cle and e['corps'].count(av)==1: e['corps']=e['corps'].replace(av,ap);L.append((v,cle,av,ap,'manuel',pr,''));break
    else: print('MANQUE',cle,av)
    if ecrire: json.dump(J,open(f,'w'),ensure_ascii=False)
with open(D+f'lot{os.environ.get("TOUR","")}_{mode}_{sys.argv[1].replace(",","-")[:60]}.tsv','w') as g:
    for x in L: g.write('\t'.join(map(str,x))+'\n')
print(len(L),dict(TT))
