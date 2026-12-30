import pickle,sys,random
res,_=pickle.load(open(f'res_{sys.argv[1]}.pkl','rb')); cl=sys.argv[2]; n=int(sys.argv[3])
J=[(k[1],)+j for k,v in res.items() for j in v[6] if j[0]==cl]; random.seed(int(sys.argv[4]) if len(sys.argv)>4 else 1)
for j in random.sample(J,min(n,len(J))): print(f'{j[0]}/n{j[2]}.{j[3]}{j[4][0]} [{j[5]}|{j[6]}]->{j[7]} {j[8]} :: {j[9][:110]}')
