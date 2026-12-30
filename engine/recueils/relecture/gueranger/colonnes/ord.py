"""Remet les passages à deux colonnes dans l'ordre : tout le latin, puis tout le français. Ne change aucun mot : l'ordre seul."""
import sys,collections
from al import *
def gouttiere(pg):
    """Colonnes d'une page : g (x de la gouttière) et bandes [(y0,y1)], d'après les mots."""
    mots=[m for l in pg['l'] for m in l['m']]
    if len(mots)<25: return mots,None,[],set()
    xs=sorted(m[1] for m in mots); X0=xs[len(xs)//40]; xe=sorted(m[3] for m in mots); X1=xe[-len(xe)//40-1]; W=X1-X0
    R=rangees(mots); best=(0,None)
    for g in range(int(X0+.42*W),int(X0+.60*W),4):
        s=0
        for r in R:
            G=[mots[i] for i in r['i']]
            if all(m[3]<=g or m[1]>=g for m in G):
                a=[m for m in G if m[3]<=g]; b=[m for m in G if m[1]>=g]
                if a and b and b[0][1]-a[-1][3]>=10: s+=1
        if s>best[0]: best=(s,[g])
        elif s==best[0] and best[1]: best[1].append(g)
    if best[0]<3: return mots,None,[],set()
    g=st.median(best[1])
    # titre courant : première rangée, détachée du texte
    cs=[r['c'] for r in R]; pas=st.median([v for v in (y-x for x,y in zip(cs,cs[1:])) if v>20] or [45])
    tete=set()
    for k in range(min(3,len(R)-1)):
        if cs[k+1]-cs[k]>1.45*pas and cs[k]<cs[0]+45:
            for r in R[:k+1]: tete|=set(r['i'])
            break
    H=[]
    for r in R:
        G=[mots[i] for i in r['i'] if cl(mots[i][0]) and i not in tete]
        if not G: continue
        y0=min(m[2] for m in G); y1=max(m[4] for m in G)
        a=[m for m in G if (m[1]+m[3])/2<=g]; b=[m for m in G if (m[1]+m[3])/2>g]
        fa=max((m[3] for m in a),default=0); fb=min((m[1] for m in b),default=9999)
        if a and b: t='2' if fb-fa>=24 and fa<g+14 and fb>g-14 else 'x'
        elif a: t='g' if fa<g+14 else 'x'
        else: t='d' if fb>g-14 else 'x'
        H.append([t,y0,y1,len(G)])
    # une rangée « x » isolée entre deux « 2 » est un accident de lecture
    for k in range(1,len(H)-1):
        if H[k][0]=='x' and H[k-1][0]=='2' and H[k+1][0]=='2' and H[k][3]>3: H[k][0]='2'
    B=[];cur=None
    for t,y0,y1,_ in H+[['x',0,0,0]]:
        if t=='x':
            if cur: B.append(cur)
            cur=None
        else:
            cur=cur or [y0,y1,0,0]; cur[1]=max(cur[1],y1); cur[2]+=t=='2'; cur[3]+=1
    B=[(b[0],b[1]) for b in B if b[2]>=2 and b[2]>=.25*b[3]]
    return mots,g,B,tete
def colonne(ms,lig):
    """mots d'une colonne -> lignes. Unité : le morceau de ligne du fichier ; deux morceaux de même ligne de base se suivent en x."""
    F=collections.defaultdict(list)
    for k in ms: F[lig[k]].append(k)
    F2=[]
    for v in F.values():
        v.sort(key=lambda k:ms[k][1])
        # une ligne du fichier qui saute de rangée est coupée
        cur=[v[0]]
        for k in v[1:]:
            if abs(ms[k][4]-ms[cur[-1]][4])>30 and abs((ms[k][2]+ms[k][4])/2-(ms[cur[-1]][2]+ms[cur[-1]][4])/2)>26: F2.append(cur); cur=[]
            cur.append(k)
        F2.append(cur)
    def base(v):
        h=[ms[k][4] for k in v if ms[k][4]-ms[k][2]<75] or [ms[k][4] for k in v]
        return st.median_low(h)
    L=[]
    for v in sorted(F2,key=base):
        y=base(v); x0=ms[v[0]][1]; x1=ms[v[-1]][3]
        for l in reversed(L[-2:]):
            if abs(l['c']-y)<=24 and (x0>=l['x1']-12 or x1<=l['x0']+12):
                l['k']+=v; l['x0']=min(x0,l['x0']); l['x1']=max(x1,l['x1']); break
        else: L.append({'c':y,'k':list(v),'x0':x0,'x1':x1})
    L.sort(key=lambda l:l['c'])
    for l in L: l['k'].sort(key=lambda k:ms[k][1]); l['x']=l['x0']
    if L:
        p=99                       # marge prise aux lignes voisines : la page est parfois de travers
        for q,l in enumerate(L):
            v=sorted(z['x'] for z in L[max(0,q-4):q+6]); d=l['x']-v[len(v)//4]
            l['par']=d>=25 and p<22; p=d
    return L
BORD={}
if os.path.exists(D+'/bord.txt'):
    for l in open(D+'/bord.txt'):
        a,b,c,r=l.split(' ',3); r=eval(r)
        if (int(a),int(b)) not in ((13,648),(14,213),(14,301)): BORD[(int(a),int(b))]=(c,r[0],r[1],r[2])
def lat(b):
    '''côté latin d'une bande, ou None si ce n'est pas une bande latin-français'''
    x,y=b[2]; n=b[3]
    if abs(x-y)>=.9 and x*y<0 or n<45 and abs(x-y)>=1.1: return 0 if x>y else 1
class Scan:
    def __init__(s,n):
        s.n=n; s.P=pages(n); s.a=aligner(n); s.c={}
        s.base=[];t=0
        for pg in s.P: s.base.append(t); t+=sum(len(l['m']) for l in pg['l'])
    def titre(s,mots,tete):
        """la première rangée n'est un titre courant que si elle porte un numéro de page ou un titre répété dans le tome"""
        if not hasattr(s,'T'):
            c=collections.Counter()
            for pg in s.P:
                for l in pg['l'][:3]:
                    x=''.join(cl(m[0]) for m in l['m']); x=re.sub(r'\d','',x)
                    if len(x)>=6: c[x]+=1
            s.T=[x for x,v in c.items() if v>=4]
        if not tete: return tete
        k=sorted(tete,key=lambda k:mots[k][1]); w=[mots[q][0].strip() for q in k]; x=re.sub(r'\d','',''.join(cl(v) for v in w))
        num=any(re.fullmatch(r"[\dilIjJSoOyzZfqgG^'.,/\\-]{1,5}",v) for v in (w[0],w[-1])) and len(w)<=9
        if num or any(difflib.SequenceMatcher(None,x,y,autojunk=False).ratio()>=.72 for y in s.T): return tete
        return set()
    def page(s,i):
        """pour chaque mot de la page : None (pleine largeur) ou (bande, côté, ligne, rang, début de par., dernier de ligne)"""
        if i in s.c: return s.c[i]
        mots,g,B,tete=gouttiere(s.P[i])
        z=BORD.get((s.n,i))
        if z:
            if g is None or z[0]=='bas' and not B: g=z[3]
            if abs(g-z[3])<25: B=B+[(z[1],z[2])] if z[0]=='bas' else [(z[1],z[2])]+B
        tete=s.titre(mots,tete); pl=[None]*len(mots); inf=[]; lig=[q for q,l in enumerate(s.P[i]['l']) for m in l['m']]
        for bi,(y0,y1) in enumerate(B):
            sc=[];
            for c in (0,1):
                ms={k:m for k,m in enumerate(mots) if k not in tete and y0-2<=(m[2]+m[4])/2<=y1+2 and ((m[1]+m[3])/2>g)==bool(c)}
                L=colonne(ms,lig) if ms else []
                for li,l in enumerate(L):
                    for ri,k in enumerate(l['k']): pl[k]=(bi,c,li,ri,l['par'] and ri==0,ri==len(l['k'])-1)
                sc.append(sum(max(-3,min(3,score(m[0].strip()))) for m in ms.values() if cl(m[0]))/max(1,len(ms)))
            inf.append((y0,y1,sc,sum(1 for k in range(len(mots)) if pl[k] and pl[k][0]==bi)))
        s.c[i]=(mots,g,pl,inf,tete); return s.c[i]
if __name__=='__main__':
    n=int(sys.argv[1]);sc=Scan(n)
    for i in map(int,sys.argv[2:]):
        m,g,pl,inf,_=sc.page(i); print('== page',i,'g',g,[(a,b,[round(x,1) for x in s]) for a,b,s in inf], 'larges:',' '.join(m[k][0].strip() for k in range(len(m)) if pl[k] is None)[:200])
        for b in range(len(inf)):
            for c in (0,1):
                ks=sorted((k for k in range(len(m)) if pl[k] and pl[k][:2]==(b,c)),key=lambda k:pl[k][2:4]); print('  ',b,c,' '.join(('¶' if pl[k][4] else '')+m[k][0].strip() for k in ks)[:420])
