import json,re
from lib import key
from collections import defaultdict
o=[]
for v in range(1,16):
    try: K=[(key(w),w) for w in re.sub(r"(\w)[-\xad]\s*\n\s*(?=[a-zà-ÿœæ])",r"\1",open(f'cf/{v}/t.txt',errors='replace').read()).split() if key(w)]
    except FileNotFoundError: continue
    ix=defaultdict(list)
    for i in range(len(K)-1): ix[(K[i][0],K[i+1][0])].append(i)
    f=f'essai/v{v:02d}.json';J=json.load(open(f));ch=0
    for e in J['entrees']:
        if not e.get('source'): continue
        c=e['corps']; R=[]
        for m in re.finditer(r"(?<=[a-zé]) (Se|Le|La|Les|Que|Qui|Et|De|Du|Sa|Son|Ses|En|Cette|Il|Ce|Mais) (?=[a-zé])|\b[Aa]vant(?= )|\b[Tt]ut\b",c):
            w=m.group().strip(); av=[x for x in c[max(0,m.start()-60):m.start()].split() if key(x)][-3:]; ap=[x for x in c[m.end():m.end()+60].split() if key(x)][:3]
            if len(av)<2 or len(ap)<2: continue
            if w.lower() in('avant','tut'):
                a2={'avant':'ayant','tut':'fut'}[w.lower()]
                h=[i for i in ix.get((a2,key(ap[0])),[]) if K[i-1][0]==key(av[-1]) or K[i+2][0]==key(ap[1])]
                h0=[i for i in ix.get((w.lower(),key(ap[0])),[]) if K[i-1][0]==key(av[-1]) or K[i+2][0]==key(ap[1])]
                if h and not h0: R.append((m.start(),m.end(),a2 if w[0].islower() else a2.capitalize()))
            else:
                h=[i for i in ix.get((key(w),key(ap[0])),[]) if K[i-1][0]==key(av[-1])]
                if h:
                    p=K[h[0]-1][1]; q=re.search(r'[.?!]\W*$',p)
                    if q and K[h[0]][1][0].isupper(): R.append((m.start(),m.end(),q.group()[0]+' '+w+' '))
        for a,b,r in reversed(R):
            old=c[a:b]; ctx=c[max(0,a-28):a]+'⟦⟧'+c[b:b+20]
            c=c[:a]+r+c[b:]; o.append((v,e['cle'],old.strip(),r.strip(),'ponctuation' if r[0] in '.?!' else 'vrai_mot','cf (même édition), par le contexte',ctx.replace('\n',' ')));ch=1
        e['corps']=c
    if ch: json.dump(J,open(f,'w'),ensure_ascii=False)
open('src6.tsv','a').write(''.join('\t'.join(map(str,x))+'\n' for x in o))
for x in o: print(x[0],x[1],x[2],'→',x[3],'|',x[6])
