"""Alignement recueil ↔ scan, et repérage des bandes à deux colonnes."""
import sys,re,json,bisect,difflib,statistics as st
sys.path.insert(0,'/tmp/claude-0/s/446290656762/scratchpad/gue')
from djx import pages
from lang import norm,score,MOT
def cl(w): return re.sub(r'[^a-z0-9]','',norm(w))
def rangees(mots,h=None):
    """mots -> rangées par recouvrement vertical (liste de listes d'indices triés en x)."""
    idx=sorted(range(len(mots)),key=lambda i:(mots[i][2]+mots[i][4])/2)
    R=[]
    for i in idx:
        t,x0,y0,x1,y1=mots[i]; c=(y0+y1)/2
        for r in reversed(R[-3:]):
            if abs(r['c']-c)<=14: r['i'].append(i); r['c']=sum((mots[k][2]+mots[k][4])/2 for k in r['i'])/len(r['i']); break
        else: R.append({'c':c,'i':[i]})
    for r in R: r['i'].sort(key=lambda i:mots[i][1])
    R.sort(key=lambda r:r['c'])
    return R
def bandes(pg):
    """[(y0,y1,gouttiere)] des bandes à deux colonnes d'une page, par lignes du fichier : chaque segment de ligne est à gauche, à droite ou à cheval."""
    mots=[m for l in pg['l'] for m in l['m']]
    if len(mots)<20: return [],mots,[]
    R=rangees(mots)
    X0=sorted(m[1] for m in mots)[len(mots)//50]; X1=sorted(m[3] for m in mots)[-len(mots)//50-1]; W=X1-X0
    # trous de chaque rangée dans la zone médiane
    lo,hi=X0+.40*W,X0+.62*W
    def trous(r):
        xs=[(mots[i][1],mots[i][3]) for i in r['i']]
        t=[];p=X0-50
        for a,b in xs:
            if a-p>=16: t.append((p,a))
            p=max(p,b)
        t.append((p,X1+50)); return [(max(a,lo),min(b,hi)) for a,b in t if min(b,hi)-max(a,lo)>=8]
    T=[trous(r) for r in R]
    best=[];n=len(R);i=0;out=[]
    # programmation gloutonne : plus longue suite de rangées ayant un trou commun
    while i<n:
        sets=T[i]; j=i; 
        while j+1<n and sets:
            nx=[(max(a,c),min(b,d)) for a,b in sets for c,d in T[j+1] if min(b,d)-max(a,c)>=8]
            if not nx: break
            sets=nx;j+=1
        # rangées qui ont vraiment du texte des deux côtés
        if sets:
            a,b=max(sets,key=lambda s:s[1]-s[0]); g=(a+b)/2
            deux=[k for k in range(i,j+1) if any(mots[q][3]<=g+3 for q in R[k]['i']) and any(mots[q][1]>=g-3 for q in R[k]['i'])]
            if len(deux)>=3:
                out.append((i,j,g,len(deux)))
                i=j+1; continue
        i+=1
    return out,mots,R
