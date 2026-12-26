"""decide.py v exceptions.txt : « n - » laissé, « n mot » proposition remplacée ; écrit man<v>.txt et applique"""
import subprocess; from lib import *
v=sys.argv[1]; X={}
for a in open(D+sys.argv[2]).read().split('\n'):
    if a.strip():
        n,_,b=a.strip().partition(' '); X[int(n)]=b
import pickle
C={r[0]:r for r in pickle.load(open(D+f'c{int(v):02d}.pkl','rb'))}
o=[]
for l in open(D+f'prop_{v}.tsv'):
    n,k,a,b,_=l.rstrip('\n').split('\t'); b=X.get(int(n),b)
    if b=='-': continue
    if int(n) not in X and 'ael' not in b: b=b.replace('ae','æ')
    if '\t' in l and ' ' in a and b.count(' ')<a.count(' '):   # mot coupé : reprendre le texte tel quel
        _,ei,s=map(int,k.split(':')); A=C[ei][3]; a=A[s]+' '+A[s+1]
        q=re.search(r'[.,;:!?]*$',a).group(); a=a[:len(a)-len(q)] if q else a
    o.append(f'{k}|{a}|{b}\n')
open(D+f'man{v}.txt','w').write(''.join(o))
subprocess.run([sys.executable,'man.py',f'man{v}.txt',f'manocr_{v}.tsv'],env={**os.environ,'GUEW':D+'essai'}) if (os:=__import__('os')) else 0
