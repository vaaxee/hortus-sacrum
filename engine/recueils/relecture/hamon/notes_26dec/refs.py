import json,re,os,unicodedata
D=__import__('os').environ['DEPOT']+'/data/ecriture/'
def n(s):
    s=s.lower().replace('æ','ae').replace('œ','oe').replace('j','i').replace('v','u')
    s=''.join(c for c in unicodedata.normalize('NFD',s) if c.isalpha() or c==' ' or c=='\n')
    return [w for w in s.split()]
V={}
for fn in os.listdir(D):
    d=json.load(open(D+fn))
    if 'chapitres' not in d: continue
    for c in d['chapitres']:
        for x in c.get('la',[]): V[(d['id'],c['n'],x[0])]=n(re.sub(r'[^\w]',' ',x[1]))
B=[('Joan','jn'),('Matt?h','mt'),('Luc','lc'),('Marc','mc'),('Ps','ps'),('Eccli','si'),('Eccl','qo'),('Prov','pr'),('Isa?i?','is'),('Rom','rm'),('Gal','ga'),('Eph','ep'),('Philip','ph'),('Col','col'),('Hebr','he'),('Jac','jc'),('Apoc','ap'),('Act','ac'),('Gen','gn'),('Exod','ex'),('Deut','dt'),('Cant','ct'),('Sap','sg'),('Job','jb'),('Tit','tt'),('Jer','jr'),('Thren','lm'),('Ezech','ez'),('Dan','dn'),('Os','os'),('Mal','ml'),('Zach','za'),('Tob','tb'),('Baruch','ba')]
N=[('Cor','co'),('Tim','tm'),('Thess','th'),('Petr?','p'),('Joan','jn'),('Reg','REG'),('Mach','m')]
def rom(s):
    v=dict(I=1,V=5,X=10,L=50,C=100);t=0
    for a,b in zip(s,s[1:]+' '): t+=-v[a] if v.get(b,0)>v[a] else v[a]
    return t
f=json.load(open('final.json'));out=[]
# index of words
from collections import defaultdict
I=defaultdict(set)
for k,w in V.items():
    for x in set(w): I[x].add(k)
def score(q,ks):
    s=set()
    for k in ks: s|=set(V.get(k,[]))
    return len(q&s)/len(q)
nb=0
for k in f:
  for j,t in enumerate(f[k]):
    for m in re.finditer(r'([^()]*)\((?:(I{1,4}|IV) )?([A-Z][a-z]+)\.?,? ([IVXLC]+), ([\d][^)]*)\)',t):
        quote,num,bk,ch,vs=m.groups();r=None
        if num:
            for p,i in N:
                if re.match(p,bk): r={'REG':{1:'1s',2:'2s',3:'1r',4:'2r'}.get(rom(num))}.get(i,f'{rom(num)}{i}')
        else:
            for p,i in B:
                if re.match(p+r'',bk): r=i;break
        q=set(w for w in n(re.sub(r'[^\w]',' ',quote)) if len(w)>2)
        if not r or not q: 
            continue
        nb+=1
        c=rom(ch);nums=[int(x) for x in re.findall(r'\d+',vs)]
        rng=set(nums)
        if len(nums)>1: rng|=set(range(nums[0],nums[-1]+1)) if nums[-1]-nums[0]<30 else set()
        s0=score(q,[(r,c,v) for v in rng])
        cand=defaultdict(int)
        for w in q:
            for kk in I.get(w,()): cand[kk]+=1
        best=sorted(cand.items(),key=lambda x:(-x[1],x[0][0]!=r,x[0][1]!=c))[:1]
        if not best: continue
        s1=best[0][1]/len(q)
        if s0<0.5 and s1-s0>0.34: out.append((k,j+1,m.group(0)[-40:],s0,best[0][0],s1))
print(nb,len(out))
json.dump(out,open('refs.json','w'))
for o in out: print(o[0],o[1],'|',o[2],'|',round(o[3],2),o[4],round(o[5],2))
