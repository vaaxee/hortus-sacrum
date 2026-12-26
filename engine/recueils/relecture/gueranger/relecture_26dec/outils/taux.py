from dec import *
import sys
for d in sys.argv[2:]:
    for v in map(int,sys.argv[1].split(',')):
        n=u=0;ex=[]
        for e in json.load(open(f'{d}/v{v:02d}.json'))['entrees']:
            if e.get('source'): continue
            for t in e['corps'].split():
                w=norm(t)
                if len(w)<2 or re.fullmatch(r'[\d\W]+',w): continue
                n+=1
                if not known(w) and not(w[0].isupper() and w.isalpha()): u+=1;ex.append(w)
        print(d,v,n,'mots, inconnus',u,'%.1f‰'%(1000*u/max(1,n)),ex[::max(1,len(ex)//12)][:12])
