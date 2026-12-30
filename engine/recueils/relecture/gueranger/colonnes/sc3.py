import json,re,sys
from regles import connu
F=json.load(open('final.json')); OK=set(l.strip() for l in open('vu3.txt')) if __import__('os').path.exists('vu3.txt') else set()
P=[('S',r"[\\^■|<>{}#=~_\[\]<•]"),('S',r"(?<![\w'’])[b-df-hj-npq-xz](?![\w'’.])"),('S',r"(?<=[ \n])[B-HJ-NP-U](?= [a-zà-ÿ,;])"),('S',r"[a-zé]\d|\d[a-zé]"),('T',r"(TEMPS|TIî.MPS|\bT\. (I|V|II|III|IV|VI))\b"),('-',r"[^\W\d]-(?=\n|$)"),('-',r"[^\W\d]- [a-zà-ÿœæ]"),('m',r"[a-zéèæœ\-]\n\n[a-zà-ÿœæ]"),
('c',r"(?<=\n\n)[^\n]{1,14}(?=\n\n)"),('.',r"[a-zéèæœ]\. [a-zéèàæœ]+"),('d',r"\b(\w{3,}),? \1\b"),('d',r"\b(de|la|le|et|que|qui|il|in|ad|est) \1\b"),(',',r"[;:!?,.] [;:,.](?!\.)"),('V',r"(?<![\n .])[VR]/\.")]
LEG=re.compile(r"^(sanctus|sanctus.|nous|vous|tribus|domine|seigneur|alleluia|alléluia|saint|fiat|dieu|deus)$",re.I)
R=[]
for n,e,c,t,y,sg in F:
    for a,b in [(g[1],g[2]) for g in sg]:
        for k,p in P:
            for m in re.finditer(p,y[a:b]):
                if k=='d' and LEG.match(m[1]): continue
                if k=='.' and re.match(r'(xx|cap|chap|xiii|vulg|cf|epist|serm|lib|hom|art|ps|ant|feria|resp|br|ibid|in)$',re.search(r'(\w*)$',y[:a+m.start()+1])[1],re.I): continue
                if k=='c' and re.match(r"(?:[IVX]+\.?|HYMNE\.?|Amen\.?|CAPITULE\.|INTROÏT\.|COLLECTE\.|ÉPÎTRE\.|EPITRE\.?|GRADUEL\.|EVANGILE\.|ÉVANGILE\.|SECRÈTE\.|COMMUNION\.|OFFERTOIRE\.|PRÉFACE\.|SÉQUENCE\.|SEQUENCE\.|ORAISON\.|RÉPONS\.|PSAUME [IVXLC]+\.|LEÇON [IVX]+\.|A \w+\.|R/\. \w+\.|V/\. .*|HYMNUS\.?|Et .*|Ant\. .*)$",m[0]): continue
                s=y[max(0,a+m.start()-60):a+m.end()+60].replace('\n','⏎'); i=0
                if f'{n} {e}\t{s}' in OK: continue
                R.append((n,e,a+m.start(),k,s))
import pickle,glob,collections
from fus import kk
def lieux():
    T={}
    for f in glob.glob('blocs_*.pkl'):
        for n,e,i,b,c,lg,M in pickle.load(open(f,'rb')):
            w=[kk(m[0]) for m in M]
            for k in range(len(w)-1): T.setdefault((n,e,w[k],w[k+1]),(M[k][1][0] if M[k][1] else i))
    for f in glob.glob('hors_*.pkl'):
        for n,e,i,t,B in pickle.load(open(f,'rb')):
            w=[kk(x) for x in t.split()]
            for k in range(len(w)-1): T.setdefault((n,e,w[k],w[k+1]),(B[k][0] if B[k] else i))
    return T
def page(T,n,e,y,q):
    A=[(m.start(),kk(m[0])) for m in re.finditer(r'\S+',y[max(0,q-500):q+500])]; z=min(q,500); o=[]
    for (p,a),(p2,b) in zip(A,A[1:]):
        if (n,e,a,b) in T: o.append((abs(p-z),T[(n,e,a,b)]))
    return collections.Counter(x[1] for x in sorted(o)[:3]).most_common(1)[0][0] if o else 0
if __name__=='__main__':
    T=lieux(); Y={(x[0],x[1]):x[4] for x in F}
    R.sort(); last=None; out=[]
    for r in R:
        if last and last[:2]==r[:2] and r[2]-last[2]<30: continue
        out.append(r); last=r
    print(len(out)); pp=collections.OrderedDict()
    for n,e,q,k,s in out: pp.setdefault((n,e,page(T,n,e,Y[(n,e)],q)),[]).append((k,s))
    print(len(pp))
    for (n,e,p),L in pp.items():
        print(f'# {n} {e} n{p}')
        for k,s in L: print(k,s)
