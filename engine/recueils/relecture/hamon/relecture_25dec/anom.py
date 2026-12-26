import json,re,sys
from loc import charge,planche
a,E=charge(sys.argv[1]);R=[]
for k,s in a.items():
    pr=0;last=None
    for blk in ([m for m in re.finditer(r'(?:(?!## ).|\n)+',s)]):
        pr=0
        for m in re.finditer(r'\b(\d{1,2})°',blk.group()):
            n=int(m[1])
            if n!=pr+1 and n!=1: R.append((k,blk.start()+m.start(),blk.start()+m.end()));print(len(R)-1,E[int(k.split('|')[0])]['cle'],k,f'{pr}→{n}',s[max(0,blk.start()+m.start()-60):blk.start()+m.start()+25].replace('\n','¶'))
            pr=n
json.dump(R,open('anom.json','w'))
