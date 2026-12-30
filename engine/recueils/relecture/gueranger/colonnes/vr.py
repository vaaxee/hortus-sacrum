import pickle,sys,collections; from fus import kk
n,e,q=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
R=pickle.load(open(f'res_{n}.pkl','rb'))[0]; v=[v for k,v in R.items() if k[1]==e and (len(sys.argv)<5 or k[0]==int(sys.argv[4]))][0]
print(v[1],len(v[3])); print(v[3][q][2],v[3][q][3])
