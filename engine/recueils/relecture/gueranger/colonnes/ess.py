import sys; from col import *
n=int(sys.argv[1]); P=pages(n)
tot=0
for i in (map(int,sys.argv[2:]) if len(sys.argv)>2 else range(len(P))):
    b,m,R=bandes(P[i])
    if b:
        tot+=1
        if len(sys.argv)>2:
            for a,z,g,d in b:
                print('page',i,'rangées',a,z,'g',int(g),'deux',d,'/',len(R))
                for cote in (0,1):
                    ws=[m[q][0].strip() for k in range(a,z+1) for q in R[k]['i'] if (m[q][1]+m[q][3])/2>g and cote or (m[q][1]+m[q][3])/2<=g and not cote]
                    print('  ',cote,round(sum(score(w) for w in ws)/max(1,len(ws)),2),' '.join(ws)[:300])
print(tot,len(P))
