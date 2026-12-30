import re,glob,pickle,collections
from fus import norm,MOT
def lire(ps):
    c=collections.Counter()
    for p in ps:
        for f in glob.glob(p,recursive=True):
            try: s=open(f,encoding='utf8',errors='ignore').read()
            except: continue
            c.update({norm(w) for w in MOT.findall(s)})
    return c
do='/home/user/hortus-c/vendor/do/web/www/'
la=lire([do+'*/Latin*/**/*.txt']); fr=lire([do+'*/Francais/**/*.txt','/home/user/hortus-g/data/prieres/*.json'])
v=collections.Counter()
import os
for f in glob.glob('/home/user/hortus-g/data/recueils/*.json'): v.update({norm(w) for w in MOT.findall(open(f).read().replace('\\n',' '))})
pickle.dump(({w for w in la if len(w)>1},{w for w in fr if len(w)>1}|{w for w,n in v.items() if n>=2 and len(w)>1}),open('do.pkl','wb')); print(len(la),len(fr),len(v))
