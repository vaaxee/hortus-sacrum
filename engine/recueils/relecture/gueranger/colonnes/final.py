"""Texte final : res_*.pkl + mise au net + ret.txt -> final.json ; python3 final.py"""
import pickle,glob,re,json,sys
def net(s):
    s=re.sub(r'([,;:.!?]) +([,;:.])(?!\.)(?= |\n|$)',lambda m: m[1] if m[1]==m[2] or m[1] in '!?;:' and m[2] in ',.' else m[0],s)
    s=re.sub(r'([,;:.])\1(?!\.)(?=[ \n]|$)',r'\1',s)
    s=re.sub(r'\.,(?= [a-zéèàæœê])',',',s); s=re.sub(r',\.(?= [A-ZÉÈÀÆŒ])','.',s)
    s=re.sub(r"\b(Jésus|Saints?|Saintes?|Notre|Très|Marie|Jean|(?:l')?Esprit|Vierge|Quatre|Charles|Sixte|Pont|Frères|Torre)- (?=[A-ZÉ])",r'\1-',s)
    # titres courants et signatures de feuille, ornements, signes seuls
    s=re.sub(r"(?:(?:L?E|IK) )?T(?:EMPS|IÎ\.MPS|Iî\.MPS|EMKS)[ .\\]*(?:APR[ÈE]S|\.?PRÈS) LA (?:l')?P?EN?TE(?:C[OÔ][A-Za-z]{2,3}\.?)?(?: ?(?:—|-) ?T\.? ?[IVl]+ ?[.,]?)?(?: \?ô)?",'',s)
    s=re.sub(r"(?:(?:ES id )?(?:LE|Le|le) )?TEMPS PASCAL[.,]?(?: —)?",'',s)
    s=re.sub(r"(?m)^(?:(?:[<*]?[CcfwtTA][tTlLiIV][A-Z<>iIlA»±ïjl]{0,4}|\(XlX|<ti>|<TiX) ?){4,}",'',s)
    s=re.sub(r"(?:^|(?<=\n\n))(?:m\^|r\^|\^|_J|j>og|[;:!\\*]|T\. I+\.?|r|j|_\._)(?=\n\n|$)",'',s)
    s=re.sub(r'\n{3,}','\n\n',s).replace('  ',' ')
    s=re.sub(r"(page|pages) (\d*[oiO]\d*[oiO\d]*|[oi]+\d+)\b",lambda m: m[1]+' '+m[2].replace('o','0').replace('O','0').replace('i','1'),s)
    s=re.sub(r"\b([Aa]\w*(?:t|e|a))- (t-(?:il|elle|on)\b)",r'\1-\2',s)
    return s
def charge():
    D={}
    for f in glob.glob('res_*.pkl'): D.update(pickle.load(open(f,'rb'))[0])
    F={}
    for k,v in sorted(D.items()):
        y=v[5]; p=0; segs=[]
        for a,z,rs,s in v[3]:
            q=y.find(s,p)
            if q<0: q=y.find(s)
            if q<0: print('segment introuvable',k,rs[:1],s[:50]); continue
            t=net(s); y=y[:q]+t+y[q+len(s):]; segs.append([rs[0][0] if rs else 0,q,q+len(t)]); p=q+len(t)
        F[k]=[v[0],v[1],y,segs]
    return F
def retouches(F):
    n=0
    for i,l in enumerate(open('ret.txt'),1):
        l=l.rstrip('\n')
        if not l or l[0]=='#': continue
        c=l.split('\t'); k=tuple(map(int,c[0].split())); a,b=c[1].replace('⏎','\n'),(c[2] if len(c)>2 else '').replace('⏎','\n'); y=F[k][2]
        m=y.count(a)
        if m!=1: print('ret',i,k,m,'fois :',a[:60]); continue
        q=y.find(a); F[k][2]=y[:q]+b+y[q+len(a):]; d=len(b)-len(a); n+=1
        for g in F[k][3]:
            if g[1]>q: g[1]+=d
            if g[2]>q: g[2]+=d
    print('retouches',n)
if __name__=='__main__':
    open('ret.txt','a').close(); F=charge()
    from fins import fins; print('fins',fins(F,(lambda *a: print(*a)) if len(sys.argv)>1 else None)); retouches(F); json.dump([[*k,*v] for k,v in F.items()],open('final.json','w'),ensure_ascii=False); print(len(F))
