"""Compose le texte autour de chaque lettrine et le compare au texte refait -> lcomp.json"""
import json,pickle,glob,re,collections,difflib,os,subprocess
from regles import connu
from fus import kk,cl
J=json.load(open('lettl.json'))
def lignes(q,k,box,cote):
    p=f'lettl/{q}_{k}.tsv'
    if not os.path.exists(p): return []
    L=collections.OrderedDict()
    for l in open(p).read().split('\n')[1:]:
        c=l.split('\t')
        if len(c)<12 or c[0]!='5' or not c[11].strip(): continue
        x,y,w,h=[int(c[z]) for z in (6,7,8,9)]; L.setdefault((c[2],c[3],c[4]),[]).append((c[11],float(c[10]),box[0]+(x-20)//2,box[1]+(y-20)//2,w//2,h//2))
    return list(L.values())
BL={}
for f in glob.glob('blocs0/blocs_*.pkl'):
    for n,e,i,b,c,lg,M in pickle.load(open(f,'rb')): BL[(n,i,b,c)]=(e,lg,M)
def compo(j):
    x0,y0,x1,y1=j['l']; R=[]
    for l in lignes(j['q'],'d',j['d'],1):
        m=[w for w in l if re.search(r'\w',w[0])]
        if not m: continue
        yc=sorted(w[3]+w[5]/2 for w in m)[len(m)//2]
        if y0-2<=yc<=y1-4: R.append((yc,[w for w in l]))
    R.sort(key=lambda z:z[0]); G=[]
    for l in lignes(j['q'],'g',j['g'],0) if j['g'] else []:
        for w in l:
            yc=w[3]+w[5]/2
            if y0-6<=yc<=y1+6 and re.search(r'\w',w[0]) and w[2]+w[4]<=x0+6: G.append(w)
    G.sort(key=lambda w:w[2]); return G,[r[1] for r in R]
if __name__=='__main__':
    out=[];C=collections.Counter()
    for j in J:
        G,R=compo(j); e,lg,M=BL[(j['n'],j['i'],j['b'],j['c'])]; x0,y0,x1,y1=j['l']
        cur=[k for k,m in enumerate(M) if m[1] and y0-4<=(m[1][2]+m[1][4])/2<=y1-2]
        j['G']=[w[0] for w in G]; j['R']=[[w[0] for w in r] for r in R]; j['cur']=[(k,M[k][0]) for k in cur]
        a=kk(''.join(w[0] for w in G)+''.join(w[0] for r in R for w in r)); b_=kk(''.join(M[k][0] for k in cur)); 
        # la lettrine manque dans a : on cherche une lettre X avec b == G + X + R
        g=kk(''.join(w[0] for w in G)); r=kk(''.join(w[0] for q in R for w in q)); j['ok']=''
        if b_.startswith(g) and b_[len(g)+1:]==r and len(r)>3 and cur==list(range(cur[0],cur[-1]+1)): j['ok']=b_[len(g)]
        elif b_==g+r and r: j['ok']='?'
        C[bool(j['ok']),j['n']]+=1; out.append(j)
    json.dump(out,open('lcomp.json','w'),ensure_ascii=False); print(sorted(C.items()))
