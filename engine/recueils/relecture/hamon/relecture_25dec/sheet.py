"""sheet.py <tome> <classes> [n]: planches avec proposition ; seulement les cas demandant l'œil"""
import json,sys,os
import assembler as A, planche
from ops_util import connu,mots
def cas(r):
    p=A.propose(r); o=r['ot'].replace('\n','¶')
    new=o if p=='O' else (' '.join(r['b2']) if p=='T' else p)
    return new
def avoir(r):
    if not r['o'] and A.propose(r)=='': return False
    k=r['k']
    if k=='image' or k=='manquant' or k=='suppr-mots': return True
    if k=='accent-img': return r['c']=='AB' and connu(r['b2'][0]) and len(''.join(r['b2']))>2
    if k=='ponct': return r['c']=='AB' and any(w in '.,;:!?' for w in r['b2']+r['o']) and not(r['o'] and r['b2'] in(['*'],["'"]))
    return False
if __name__=='__main__':
    f,pref=sys.argv[1:3]; op=json.load(open(f)); L=[]
    for i,r in enumerate(op):
        if r['k']!='bloc' and avoir(r):
            q=dict(r); q['b2']=[cas(r)]; q['autre']=r['b2']; L.append((i,q))
    print(len(L),len(planche.faire(L,pref)))
