"""mots présents avant et introuvables après (suites de 5 mots et plus) : rien ne doit s'être perdu"""
import json,re,sys,unicodedata
F=json.load(open('final.json')); T=set(map(int,sys.argv[1:]))
n=lambda s:unicodedata.normalize('NFD',s.lower().replace('æ','ae').replace('œ','oe')).encode('ascii','ignore').decode()
W=lambda s:re.findall('[a-z]{3,}',n(re.sub(r'(\w)- ?\n*(\w)',r'\1\2',s)))
if __name__!='__main__': T=set()
MIN=int(__import__("os").environ.get("MIN",7))
from collections import Counter
for t,e,k,ti,x,s in F:
    if t not in T: continue
    o=json.load(open(f'orig/v{t:02d}.json'))['entrees'][e]['corps']; a=W(o); c=Counter(W(x)); g=set(zip(W(x),W(x)[1:]))
    run=[]
    for i,w in enumerate(a+['zzz']):
        nb=i<len(a) and ((a[i-1],w) in g or i+1<len(a) and (w,a[i+1]) in g)
        if w!='zzz' and (not nb): run.append(w)
        else:
            if len(run)>=MIN: print(t,e,len(run),' '.join(run)[:300])
            run=[]
