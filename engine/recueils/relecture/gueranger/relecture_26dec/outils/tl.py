from lib import *
def tlines(v,p):
    L={}
    try: s=open(D+f'te/{v}/{p}.tsv').read()
    except FileNotFoundError: return []
    for l in s.split('\n')[1:]:
        c=l.split('\t')
        if len(c)<12 or not c[11].strip(): continue
        k=(int(c[2]),int(c[3]),int(c[4])); L.setdefault(k,[]).append((int(c[6]),int(c[7]),int(c[8]),int(c[9]),c[11]))
    r=[]
    for k,w in L.items():
        w=[x for x in w if key(x[4])] or w
        hs=sorted(x[3] for x in w if len(key(x[4]))>1) or [w[0][3]]
        r.append(dict(p=p,k=k,x0=min(x[0] for x in w),x1=max(x[0]+x[2] for x in w),y=sorted(x[1]+x[3] for x in w)[len(w)//2],h=hs[len(hs)//2],w=w,t=' '.join(x[4] for x in w)))
    return r
