"""avant/après : tout mot changé doit être expliqué ; perte de texte"""
import json,re,sys,glob,difflib
from lib import *
a0=sys.argv[1];src=sys.argv[2]=='src'
def tk(s): return re.findall(r'[^\W\d_]+|\d+',s.replace('\xad','').replace('\u2011','-'))
T=0;ch=0;pl=0;mi=0;big=[]
for v in range(1,16):
    A=json.load(open(f'{a0}/v{v:02d}.json'))['entrees'];B=json.load(open(W+f'v{v:02d}.json'))['entrees']
    assert [e['cle'] for e in A]==[e['cle'] for e in B]
    for x,y in zip(A,B):
        if bool(x.get('source'))!=src: continue
        assert {k:z for k,z in x.items() if k!='corps'}=={k:z for k,z in y.items() if k!='corps'}
        ca=''.join(tk(x['corps']));cb=''.join(tk(y['corps']));T+=len(ca);pl+=len(cb)-len(ca)
        if abs(len(cb)-len(ca))>12: big.append((v,x['cle'],len(cb)-len(ca)))
print('lettres',T,'écart net',pl,'entrées à écart >12',big)
