import json,re,glob,collections,sys
R=__import__('os').environ['DEPOT']+'/'
n=lambda s:s.lower().replace('æ','ae').replace('œ','oe').replace('j','i').replace('é','e').replace('ë','e')
w=lambda s:re.findall(r"[a-zA-ZæœÆŒàâéèêëîïôûçÀ]+",s)
V=collections.Counter()
for g in glob.glob(R+'data/ecriture/*.json'):
    def r(x):
        if isinstance(x,dict):
            for k,v in x.items():
                if k=='la': V.update(map(n,w(json.dumps(v,ensure_ascii=False))))
                else: r(v)
        elif isinstance(x,list): [r(v) for v in x]
    r(json.load(open(g)))
f=json.load(open('final.json'));C=collections.defaultdict(list);A=collections.defaultdict(list)
for k in f:
    for j,t in enumerate(f[k]):
        for x in w(re.sub(r'\([^()]*\)','',t)):
            A[n(x)].append((f'{k}.{j+1}',x))
            if len(x)>1 and n(x) not in V: C[x].append(f'{k}.{j+1}')
