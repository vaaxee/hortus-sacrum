"""ls3.py tome [entrées] : restes avec leur page et un large contexte"""
import sys,sc3,collections
from sc3 import *
T=lieux(); Y={(x[0],x[1]):x[4] for x in F}; W=int(sys.argv[3]) if len(sys.argv)>3 else 150
E=None if len(sys.argv)<3 or sys.argv[2]=='-' else set(map(int,sys.argv[2].split(',')))
Q=[r for r in sorted(R) if r[3]!='.']
Q=[r for r in Q if r[0]==int(sys.argv[1]) and (E is None or r[1] in E)]
i=0
while i<len(Q):
    n,e,q,k,s=Q[i]; j=i
    while j+1<len(Q) and Q[j+1][1]==e and Q[j+1][2]-Q[j][2]<W: j+=1
    y=Y[(n,e)]; print(f'[{e}] n{page(T,n,e,y,q)} '+''.join(x[3] for x in Q[i:j+1])+' '+y[max(0,q-W):Q[j][2]+W].replace('\n','⏎')); i=j+1
