import pickle,glob,re
from plz import fins
O=[]
for f in sorted(glob.glob('blocs_*.pkl')):
    for n,e,i,b,c,lg,M in pickle.load(open(f,'rb')):
        for q,m in enumerate(M[:-1]):
            x=M[q+1][0]
            if m[1] and re.search(r'\w{2,}\.$',m[0]) and x[:1].islower() and not re.match(r'(?i)(cap|chap|ps|psalm|ant|br|epist|isa|matth|luc|johan|joan|eccli?)\.$',m[0]) and not re.match(r'[ivxlc]+\W*$',x): O.append((n,e,i,b,c,q,m,[y[0] for y in M[max(0,q-3):q+3]]))
print(len(O)); pickle.dump(O,open('PM.pkl','wb'))
for i in range(0,len(O),200): fins([(o[0],o[6][1],f"{i+j}:{o[6][0][-12:]} {o[7][min(3,o[5])+1][:9]}") for j,o in enumerate(O[i:i+200])],f'f{i//200}.png')
