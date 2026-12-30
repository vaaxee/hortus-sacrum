import json,re,collections,sys
F=json.load(open('final.json')); T=set(map(int,sys.argv[1:]))
L=collections.Counter(w for f in F for w in re.findall(r"[^\W\d_]+",f[4]))
for t,e,k,ti,x,s in F:
    if t not in T: continue
    for _,a,b in s:
        for m in re.finditer(r"[a-z.!?»] (?!CAP|CHAP|PSALM|JOHAN|MATTH|LUC|ISAI|INRI)(?:[AO] |[LDJ]')?([A-ZÀ-ŸÆŒ]{2,}) [a-zéè]",x[a:b]):
            if re.fullmatch('[IVXLC]+',m[1]): continue
            print('LET',t,e,repr(x[a+m.start()-30:a+m.end()+25]))
        for m in re.finditer(r"\b([^\W\d_]{2,}) (?=([^\W\d_]{2,})\b)",x[a:b]):
            u,v=m[1],m[2]
            if L[u+v]>0 and (L[u]<=1 or L[v]<=1): print('MOT',t,e,repr(x[a+m.start()-30:a+m.end()+25]))
