"""suivi.py tome entrée motif… : items de la fusion autour d'un motif"""
import sys
from ref import *
import geom, ref
n,e=int(sys.argv[1]),int(sys.argv[2]); M=sys.argv[3:]; sys.argv=['x']
o0=geom.fusion_geo
def f(sc,i,b,c,T0,V,*a):
    r=o0(sc,i,b,c,T0,V,*a)
    if len(a)<5:
        for k,o in enumerate(r):
            if any(m in ' '.join(x[1]+'|'+x[3] for x in r[k:k+2]) for m in M): print(i,[(x[0],x[1],x[3],x[7]) for x in r[max(0,k-2):k+4]])
    return r
ref.fusion_geo=f
sc=Scan(n);E=json.load(open(R0+f'v{n:02d}.json'))['entrees']; refaire(sc,e,E[e]['corps'])
