import json,sys
X=json.load(open('cas_S.json')); a,b=map(int,sys.argv[1:3])
for i in range(a,min(b,len(X))):
    k,c=X[i]; x=c[2].split('|',1); print(i,'L' if c[1] else 'F',repr(c[0]),x[0][:2],'|',x[-1][:86])
