"""loc.py tome entree "texte" : contexte et page scan, sur pre.json"""
import json,sys,re,unicodedata,html
t,e,w=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; r=int(sys.argv[4]) if len(sys.argv)>4 else 180
y=[x[4] for x in json.load(open('pre.json')) if x[0]==t and x[1]==e][0]
cl=lambda s:re.sub(r'[^a-z]','',unicodedata.normalize('NFD',s.lower().replace('æ','ae').replace('œ','oe')).encode('ascii','ignore').decode())
x=open(f'x{t:02d}/d.xml',encoding='utf8',errors='ignore').read(); P=re.split(r'<OBJECT ',x)[1:]
T=[cl(' '.join(html.unescape(z) for z in re.findall(r'<WORD[^>]*>([^<]*)</WORD>',p))) for p in P]
i=-1
while True:
    i=y.find(w,i+1)
    if i<0: break
    c={}
    for q in range(i-400,i+400,15):
        k=cl(y[max(0,q):q+40])[:16]
        if len(k)>=16:
            h=[n for n,z in enumerate(T) if k in z]
            if len(h)==1: c[h[0]]=c.get(h[0],0)+1
    print(f"[{t} {e} pages {sorted(c,key=c.get,reverse=True)[:3]}]",repr(y[max(0,i-r):i+r])); 
