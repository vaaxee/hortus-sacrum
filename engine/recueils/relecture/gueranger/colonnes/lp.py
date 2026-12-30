"""lp.py tome [pmin pmax] : contextes de latp.json, groupés"""
import json,sys
R=json.load(open('latp.json')); Y={(x[0],x[1]):x[4] for x in json.load(open('final.json'))}
t=int(sys.argv[1]); a,b=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (0,9999)
W=70; Q=sorted((e,q,p) for T,p,e,q in R if T==t and a<=p<=b); i=0
while i<len(Q):
    j=i
    while j+1<len(Q) and Q[j+1][0]==Q[i][0] and Q[j+1][1]-Q[j][1]<2*W: j+=1
    y=Y[(t,Q[i][0])]; print(f'{Q[i][0]} n{Q[i][2]} '+y[max(0,Q[i][1]-W):Q[j][1]+W].replace('\n','⏎')); i=j+1
