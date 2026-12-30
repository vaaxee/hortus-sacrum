"""faib.py [tomes] : signes faibles d'une lecture non corrigée, dans les passages à colonnes, par page"""
import json,re,sys,collections
from latp import page
exec(open('lat.py').read().split('n=0')[0])
def lats(y):
    q=0
    for p in y.split('\n\n'):
        l=len(L.findall(p)); f=len(F_.findall(p))
        if l>f: yield q,q+len(p)
        q+=len(p)+2
T=set(map(int,sys.argv[1:])); C=collections.defaultdict(list)
P=re.compile(r"[a-zæœ]*ae[a-z]*|\w*[éèêàâùûôîç]\w*|\b[Ii]I\b|(?<=[a-z]) I(?= [a-z«])|[a-zéè]- [a-zé]|\b\w+- [A-ZÉ]\w+|[^\s\w.,;:!?'’«»()\-—*/\[\]…]|[a-z]\. [a-zà]\w*|[,;:!?][^\W\d_]|(?<=[a-zéè]) à (?:Jésus|Christ|Dieu|Seigneur|Père|Marie|Vierge|Roi)\b(?= *[!,])|\b[^\WAOYaoyàôÔ\dIVX]\b(?!['’./])|[a-zéè][A-Z]")
for x in json.load(open('final.json')):
    if T and x[0] not in T: continue
    y=x[4]; fin=y.find('### Notes'); fin=len(y) if fin<0 else fin
    for a,b in lats(y[:fin]):
        for m in re.finditer(P,y[a:min(b,fin)]):
            w=m[0]
            if re.search(r'(isra|sr|ich|aph|gabr|ath)ae|^e$|\b(ps|cap|chap|br|v|r)\. |^aer|^\w+l\. ',w,re.I): continue
            C[(x[0],page(x[0],y[max(0,a+m.start()-130):a+m.end()+130]),x[1])].append(w)
if __name__=='__main__':
    print(sum(map(len,C.values())),len(C))
    for k,v in sorted(C.items()): print(*k,' '.join('['+w+']' for w in v[:9]),len(v) if len(v)>9 else '')
