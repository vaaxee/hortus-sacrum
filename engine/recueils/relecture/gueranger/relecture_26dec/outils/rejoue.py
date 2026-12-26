"""rejoue.py v : décisions prises sur l'image (dman_<v>.tsv) reportées dans essai/ d'après leur contexte"""
from lib import *
v=int(sys.argv[1]);f=W+f'v{v:02d}.json';J=json.load(open(f));ok=0;out=[]
def rx(s): return r'\s+'.join(map(re.escape,s.split()))
import os
if not os.path.exists(D+f'dman_{v}.tsv'): sys.exit()
for l in open(D+f'dman_{v}.tsv'):
    r=l.rstrip('\n').split('\t');pre,_,post=r[6].partition('⟦⟧');fait=False
    for a,b in ((16,10),(16,0),(8,6),(0,14),(6,0)):
        c1=rx(pre[-a:]) if a else '';c2=rx(post[:b]) if b else ''
        x=re.compile('('+c1+r'\s*)('+rx(r[2])+r')(\s*'+c2+')')
        hs=[(e,m) for e in J['entrees'] if e['cle']==r[1] and not e.get('source') for m in x.finditer(e['corps'])]
        if len(hs)==1 or hs and a==16:
            e,m=hs[0];e['corps']=e['corps'][:m.start(2)]+r[3]+e['corps'][m.end(2):];fait=True;break
    if fait: ok+=1;out.append('\t'.join(r)+'\n')
    elif [1 for e in J['entrees'] if e['cle']==r[1] and re.search(rx(pre[-10:]+r[3]),e['corps'])]: out.append('\t'.join(r)+'\n')
    else: print('NON',r[1],r[2],r[3],r[6])
open(D+f'manocr_{v}.tsv','w').write(''.join(out)); json.dump(J,open(f,'w'),ensure_ascii=False); print('manuel',ok)
