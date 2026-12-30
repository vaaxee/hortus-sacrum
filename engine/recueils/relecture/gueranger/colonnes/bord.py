"""rangées à deux colonnes isolées en bas ou en haut de page (une ou deux lignes), que gouttiere() laissait hors des bandes"""
import sys; from ord import *
def bord(pg,bas,inf,g0):
    mots=[m for l in pg['l'] for m in l['m']]
    if len(mots)<25: return None
    xs=sorted(m[1] for m in mots); xe=sorted(m[3] for m in mots); X0=xs[len(xs)//40]; X1=xe[-len(xe)//40-1]; mid=(X0+X1)/2
    R=[r for r in rangees(mots) if len([i for i in r['i'] if cl(mots[i][0])])>=3]
    out=[];G=[]
    for r in (reversed(R) if bas else R[1:]):
        w=sorted((mots[i][1],mots[i][3]) for i in r['i'] if mots[i][4]-mots[i][2]<90 or 1)
        t=[(a[1],b[0]) for a,b in zip(w,w[1:]) if b[0]-a[1]>=26 and a[1]-12<mid+45 and b[0]+12>mid-45]
        if not t: break
        a,b=max(t,key=lambda z:z[1]-z[0]); out.append(r); G.append((a,b))
    if not out or len(out)>3: return None
    lo=max(a for a,b in G); hi=min(b for a,b in G)
    if hi-lo<16: return None
    return min(mots[i][2] for r in out for i in r['i']),max(mots[i][4] for r in out for i in r['i']),(lo+hi)/2,[' '.join(mots[i][0].strip() for i in r['i']) for r in out]
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        sc=Scan(n); H=lambda i:sc.page(i)
        for i in range(len(sc.P)-1):
            a,b=H(i)[3],H(i+1)[3]
            hb=b and b[0][0]<330; ha=a and a[-1][1]>.86*sc.P[i]['h']
            if hb and not ha:
                z=bord(sc.P[i],True,a,None)
                if z: print(n,i,'bas',z)
            if ha and not hb and not b:
                z=bord(sc.P[i+1],False,b,None)
                if z: print(n,i+1,'haut',z)
