import sys
from ref import *
n,i,b,c=map(int,sys.argv[1:5])
print('T',[ (o[0],o[3],o[4] if len(o)>4 else '') for o in tess(n,(i,b,c))][int(sys.argv[5]):int(sys.argv[6])])
