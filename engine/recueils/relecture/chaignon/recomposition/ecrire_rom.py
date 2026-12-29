V=((100,'C'),(90,'XC'),(50,'L'),(40,'XL'),(10,'X'),(9,'IX'),(5,'V'),(4,'IV'),(1,'I'))
def rom(n):
    o=''
    for v,s in V:
        while n>=v:o+=s;n-=v
    return o
def num(s): return next((n for n in range(1,140) if rom(n)==s),0)
