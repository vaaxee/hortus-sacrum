"""joindre.py corr.txt LOT… : verse les corrections d'un second regard dans cLOT.txt (en « =! », appliquées en dernier)"""
import json,sys
T={x:' '.join(v['corps'] for v in json.load(open(f'r{x}.json')).values()) for x in sys.argv[2:]};n=0
for l in open(sys.argv[1]):
    l=l.rstrip('\n')
    if not l.strip(): continue
    a,b=l[2:].split('\t')[:2];s=a.replace('¶','\n');h=[x for x in T if T[x].count(s)==1]
    if len(h)!=1: print('??',h,l);continue
    open(f'c{h[0]}.txt','a').write(f'=!{a}\t{b}\n');n+=1
print(n,'versées')
