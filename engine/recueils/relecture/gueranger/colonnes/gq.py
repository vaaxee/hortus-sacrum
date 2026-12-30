import json,re,sys
F={(x[0],x[1]):x[4] for x in json.load(open('final.json'))}
for q in sys.stdin.read().split('\n'):
    if not q: continue
    k,w=q.split('|'); k=tuple(map(int,k.split())); y=F.get(k)
    if y is None: print('##',q,'ABSENT'); continue
    L=[m.start() for m in re.finditer(w,y)]
    print('##',q,len(L))
    for i in L[:2]: print('   ',y[max(0,i-160):i+220].replace('\n','⏎'))
