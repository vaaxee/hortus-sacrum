"""ling.py [tomes…] : dans les alinéas latins, mots accentués ou inconnus du latin ; dans les alinéas français, mots inconnus du français"""
import json,re,sys,collections
from regles import connu
exec(open('lat.py').read().split('n=0')[0])
T=set(map(int,sys.argv[1:])); R=[]
for x in json.load(open('final.json')):
    if T and x[0] not in T: continue
    y=x[4].split('### Notes')[0]; q=0
    for p in y.split('\n\n'):
        l=len(L.findall(p)); f=len(F_.findall(p)); lat=l>f and l>=1
        seg=any(a<q+len(p) and b>q for _,a,b in x[5])
        if seg:
            for m in re.finditer(r"[^\W\d_]+",p):
                w=m[0]; lo=w.lower()
                if re.fullmatch('[IVXLCDMivxlcdm]+',w) or len(w)<2: continue
                if lat: bad=bool(re.search('[éèêàâùûôîç]',lo)) or not(connu(w,True) or connu(lo,True))
                else: bad=False
                if bad: R.append((x[0],x[1],w,p[max(0,m.start()-22):m.end()+18].replace('\n',' ')))
        q+=len(p)+2
json.dump(R,open('ling.json','w'))
if __name__=='__main__':
    print(len(R)); print(collections.Counter(r[0] for r in R)); print(sum(bool(re.search('[éèêàâùûôîç]',r[2].lower())) for r in R))
