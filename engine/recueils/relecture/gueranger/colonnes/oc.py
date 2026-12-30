import json,sys
t,e,a,n=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],int(sys.argv[4])
y=next(x[4] for x in json.load(open('final.json')) if x[:2]==[t,e]); p=0
while (p:=y.find(a,p))>=0: print('@',p,repr(y[max(0,p-n):p+n])); p+=1
