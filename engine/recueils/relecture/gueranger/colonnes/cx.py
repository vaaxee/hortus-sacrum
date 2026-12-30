import json,sys
# usage : cx.py "t e a b motif" ...
F=json.load(open('final.json'))
for a in sys.argv[1:]:
    n,e,x,z,s=a.split(' ',4); s=s.replace('⏎','\n')
    y=[r for r in F if (r[0],r[1])==(int(n),int(e))][0][4]
    i=y.find(s)
    print(f'==== {n} {e} {y.count(s)}x' if i>=0 else f'ABSENT {a}')
    if i>=0: print(y[max(0,i-int(x)):i+int(z)])
