from ord import *
for n in (1,3,4,8,9,10,11,12,13,14,15):
    P=pages(n);sc=Scan.__new__(Scan);sc.P=P;sc.c={}
    c=collections.Counter()
    for i in range(len(P)):
        for a,b,(x,y) in sc.page(i)[3]: c['bandes']+=1; c['deux langues' if x*y<0 and abs(x-y)>1.2 else 'même langue']+=1
        c['pages']+=any(x*y<0 for *_,(x,y) in sc.page(i)[3])
    print(n,len(P),dict(c))
