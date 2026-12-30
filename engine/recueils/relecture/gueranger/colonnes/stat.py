import json,re,collections
from regles import connu
X=json.load(open('cas_S.json')); D={}
for l in open('dec_S.txt'):
    l=l.rstrip('\n')
    if not l or l.startswith('='): continue
    p=l.split(' ',1)
    if p[0].isdigit(): D[int(p[0])]=p[1] if len(p)>1 else ''
def cls(w,la):
    k=connu(w,la)
    if not k: return 'inconnu'
    if re.search('[æœ]',w): return 'æ connu'
    if re.match(r"^[A-ZÀ-Ý]{2,}\W*$",w): return 'MAJ'
    if re.search(r'^\W|\w\W+\w',w): return 'ponct'
    if len(re.sub(r'\W','',w))<=2: return 'court'
    if w[0].isupper(): return 'Cap'
    return 'min>2'
c=collections.defaultdict(lambda:[0,0,[]])
for i,(k,v) in enumerate(X[:1142]):
    z=c[(cls(v[0],v[1]),v[2].split('|')[0])]; z[0]+=1
    if i in D and D[i]!=v[0]: z[1]+=1; z[2].append((v[0],D[i]))
for k,z in sorted(c.items(),key=lambda x:-x[1][0]): print(k,z[0],z[1],z[2][:9])
