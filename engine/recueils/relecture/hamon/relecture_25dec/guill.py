"""guill.py in.json tome out.json : retire les » répétés en tête de ligne imprimée"""
import json,re,sys,csv,os
f,t,o=sys.argv[1:4]; a=json.load(open(f)); E=json.load(open('h0.json'))['entrees']
T={}
def lignes(p):
    if p in T: return T[p]
    L={}
    fn=f'ocr/{t}-{p}-b.tsv'
    if os.path.exists(fn):
        for r in csv.reader(open(fn),delimiter='\t',quoting=csv.QUOTE_NONE):
            if len(r)<12 or r[0]!='5' or not r[11].strip(): continue
            L.setdefault(tuple(r[1:5]),[]).append(r[11])
    T[p]=list(L.values()); return T[p]
N=lambda w:re.sub(r'[\W_]','',w).lower()
idx=[(e['page_pdf']) for e in E if e['tome']==int(t)]
tr=[];reste=0
for k in a:
    e=E[int(k.split('|')[0])]
    if e['tome']!=int(t): continue
    fin=min([p for p in idx if p>e['page_pdf']] or [e['page_pdf']+8])
    if not any(x['page_pdf']==e['page_pdf'] and x is not e for x in E if x['tome']==e['tome']): pass
    LL=[l for p in range(e['page_pdf'],fin+1) for l in lignes(p)]
    LL=[l for l in LL if N(''.join(l))]
    s=a[k]; out='';pos=0
    for m in re.finditer(r'(-?)\s*»[ \n]*',s):
        av=re.findall(r"\S+",s[max(0,m.start()-60):m.start()]); ap=re.findall(r'\S+',s[m.end():m.end()+40])
        if not av or not ap: continue
        # dernier mot alphabétique avant
        av=[N(w) for w in av if N(w)]; p=av[-1] if av else ''; n=N(ap[0]) or (N(ap[1]) if len(ap)>1 else '')
        hit=False
        for x,y in zip(LL,LL[1:]):
            zx=[w for w in x if N(w)]; 
            if not zx: continue
            if N(zx[-1])[-5:]!=p[-5:] or '»' in ''.join(x[-2:]): continue
            zy=[N(w) for w in y[:3] if N(w)]
            if any(w[:4]==n[:4] or n.startswith(w[:3]) and len(w)>=3 for w in zy[:2]): hit=True;break
        if hit:
            g='' if m.group(1) else ' '
            out+=s[pos:m.start()]+g; pos=m.end(); tr.append(k)
        else: reste+=1; print(e['cle'],repr(s[max(0,m.start()-45):m.end()+30]))
    a[k]=out+s[pos:]
json.dump(a,open(o,'w'),ensure_ascii=False,indent=0); print(len(tr),'retirés',reste,'gardés')
