"""latp.py : anomalies de lat.py placées sur leur page ; écrit latp.json"""
import json,re,sys,html,unicodedata,collections,pickle,os
def cl(s): return re.findall(r'[a-z]{4,}',unicodedata.normalize('NFD',s.lower().replace('æ','ae').replace('œ','oe')).encode('ascii','ignore').decode())
IDX={}
def idx(t):
    if t not in IDX:
        x=open(f'x{t:02d}/d.xml',encoding='utf8',errors='ignore').read(); d=collections.defaultdict(set)
        for i,p in enumerate(re.split(r'<OBJECT ',x)[1:]):
            for w in cl(' '.join(html.unescape(w) for w in re.findall(r'<WORD[^>]*>([^<]*)</WORD>',p))): d[w].add(i)
        IDX[t]=d
    return IDX[t]
def page(t,ctx):
    d=idx(t); s=collections.Counter()
    for w in set(cl(ctx)):
        k=d.get(w,())
        if 0<len(k)<60:
            for i in k: s[i]+=1/len(k)
    return s.most_common(1)[0][0] if s else -1
exec(open('lat.py').read().split('n=0')[0])
R=[]
for x in json.load(open('final.json')):
    y=x[4].split('### Notes')[0]; P=[];q=0
    for p in y.split('\n\n'): P.append((q,p)); q+=len(p)+2
    la=[len(L.findall(p))>=2 and len(L.findall(p))>len(F_.findall(p)) for _,p in P]
    for i,(q,p) in enumerate(P):
        if not any(la[max(0,i-1):i+2]) or re.match(r"\d\. ",p): continue
        S=[m.start() for r in (r"[\\^|<>{}~_■•]|[$£§°=]",r"^(?!br\.)[a-zæéèà]",r"[a-zéèæœ]- ",r"\b(?!V/|R/)[b-df-hj-km-np-rt-xz]\b(?!['’.-])",r"[a-zé][A-Z]{1,2}[a-z ]",r"[a-zæéè]$") for m in re.finditer(r,p)]
        for s in S: R.append((x[0],page(x[0],y[max(0,q+s-130):q+s+130]),x[1],q+s))
json.dump(R,open('latp.json','w'))
if __name__=='__main__':
    C=collections.Counter((r[0],r[1],r[2]) for r in R); print(len(R),len(C))
    for t in sorted({c[0] for c in C}): print(t,' '.join(f'{p}:{n}' for (a,p,e),n in sorted(C.items()) if a==t))
