import json,sys
J=json.load(open('lcomp.json'));F=json.load(open('lfin.json'))
for q in map(int,sys.argv[1:]): j=J[q];print(q,' '.join(F[q]['T']),'||',' '.join(w for _,w in j['cur']),j['n'],j['i'],j['l'])
