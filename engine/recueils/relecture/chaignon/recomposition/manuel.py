"""manuel.py LOT : ajoute à rLOT.json les méditations tapées à la main de mLOT.txt (pages traversées par l'encre du verso), retire celles que bati.py n'a pas su lire"""
import json,sys
q=sys.argv[1];r=json.load(open(f'r{q}.json'));r.pop('216',None);r.pop('258',None)
for b in open(f'm{q}.txt').read().split('\n@' if False else '@')[1:]:
    t,*L=b.strip().split('\n');p,n,ti=t.split('\t');i=L.index('### Notes') if '### Notes' in L else len(L)
    r[p]=dict(num=n,titre=ti,corps='\n\n'.join(L[:i+1]+[f'{k+1}. {x}' for k,x in enumerate(L[i+1:])]))
json.dump(r,open(f'r{q}.json','w'),ensure_ascii=False,indent=1)
