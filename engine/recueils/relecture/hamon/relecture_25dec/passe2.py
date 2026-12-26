"""passe2.py <tome> : le texte assemblé confronté de nouveau aux deux lectures → p2-<t>.json (suspects placés sur l'image)"""
import json,sys,re,difflib,pickle,collections
import comparer as c, assembler as A
from v2 import tome,segments
from ops_util import connu as _c
t=int(sys.argv[1]); SRC=sys.argv[2] if len(sys.argv)>2 else 'a'; E=json.load(open('h0.json'))['entrees']; a_=json.load(open(f'{SRC}{t}.json'))
D={v:tome(t,v) for v in 'ab'}; S={v:segments(D[v][0]) for v in 'ab'}
V={v:collections.Counter(x[0].lower() for x in D[v][0]) for v in 'ab'}
connu=lambda w:_c(w) or min(V[q][w.lower()] for q in 'ab')>=3
MK=set("*'\"®%$&•·>|@#")
OKP=re.compile(r"[.,;:!?]?( ?[»)])?[.,;:]?( ?—)?( ?[«(])?$|\.\.\.$|-$|°$|° ?—$|[!?]\.\.\.$|\)$|'$|…$|'«$|' «$|— «$")
mot=lambda x:x[0][0].isalnum()
def seq(T):
    """[(mot, idx, ponct qui suit)]"""
    out=[];p='' ;L=[]
    for k,x in enumerate(T):
        if x[0][0].isalnum(): L.append([x[0],k,[]])
        elif L: L[-1][2].append((x[0],k))
    return L
def np(P): 
    s=''.join(('—' if (len(q)>2 and False) else w) for w,q,*_ in [(x[0],x[1],0) for x in P])
    return s
R=[]
for key,txt in a_.items():
    i,ch=key.split('|'); i=int(i); e=E[i]
    T0=[[c.norm(m.group()),m.start(),m.end()] for m in c.TOK.finditer(txt)]
    hh=[(m.start(),m.end()) for m in re.finditer(r'^## .*$',txt,re.M)]
    T0=[x for x in T0 if not any(p<=x[1]<q for p,q in hh)]
    W=seq(T0); al={}
    for v in 'ab':
        s=[x for x in S[v] if x['p']==e['page_pdf']][0]
        r=(s['s0'],s['sm'] or s['s0']+260) if ch=='sommaire' else (s['m0'] or s['s0'],s['fin'])
        TT=D[v][0][r[0]:r[1]]; w=seq(TT); m={}
        for tag,i1,i2,b1,b2 in difflib.SequenceMatcher(None,[x[0].lower() for x in W],[x[0].lower() for x in w],autojunk=False).get_opcodes():
            if tag=='equal' or tag=='replace' and i2-i1==b2-b1: 
                for q in range(i2-i1): m[i1+q]=(w[b1+q],TT,tag)
            elif tag=='replace': 
                for q in range(i2-i1): m[i1+q]=(['~'+' '.join(x[0] for x in w[b1:b2]),w[min(b1+q,b2-1)][1],[('~',0)]],TT,'multi')
        al[v]=m
    if 1:
        TB=[x for x in S['b'] if x['p']==e['page_pdf']][0]; r=(TB['s0'],TB['sm'] or TB['s0']+260) if ch=='sommaire' else (TB['m0'] or TB['s0'],TB['fin'])
        TT=D['b'][0][r[0]:r[1]]; wb_=seq(TT); TA=[x for x in S['a'] if x['p']==e['page_pdf']][0]; ra=(TA['s0'],TA['sm'] or TA['s0']+260) if ch=='sommaire' else (TA['m0'] or TA['s0'],TA['fin'])
        sa=' '.join(x[0].lower() for x in seq(D['a'][0][ra[0]:ra[1]]))
        for tag,i1,i2,b1,b2 in difflib.SequenceMatcher(None,[x[0].lower() for x in W],[x[0].lower() for x in wb_],autojunk=False).get_opcodes():
            if (tag=='insert' or tag=='replace' and b2-b1>i2-i1) and 0<i1<len(W) and any(x[0].isalpha() for x in wb_[b1:b2]):
                f=' '.join(x[0] for x in wb_[b1:b2]); pr=wb_[b1-1][0].lower()
                if tag=='replace' and ''.join(x[0] for x in wb_[b1:b2]).lower()==''.join(x[0] for x in W[i1:i2]).lower(): continue
                if tag=='insert' and pr+' '+f.lower() not in sa: continue
                po=T0[W[i1-1][1]][2] if tag=='insert' else T0[W[i1][1]][1]; fi=po if tag=='insert' else T0[W[i2-1][1]][2]
                R.append(dict(i=i,cle=e['cle'],ch=ch,pos=po,fin=fi,w=txt[po:fi],a=None,b=f,k='manque',ctx=txt[max(0,po-40):fi+30],B=(TT[wb_[b1][1]][1],TT[wb_[b1][1]][2]),t=t))
            if tag=='replace' and b2-b1<i2-i1 and b2>b1:
                f=' '.join(x[0] for x in wb_[b1:b2]); po=T0[W[i1][1]][1]; fi=T0[W[i2-1][1]][2]
                if '##' in txt[po:fi]: continue
                R.append(dict(i=i,cle=e['cle'],ch=ch,pos=po,fin=fi,w=txt[po:fi],a=f if ' '+f.lower()+' ' in ' '+sa+' ' else None,b=f,k='court',ctx=txt[max(0,po-40):fi+30],B=(TT[wb_[b1][1]][1],TT[wb_[b1][1]][2]),t=t))
    for k,(w,ix,P) in enumerate(W):
        a,b=al['a'].get(k),al['b'].get(k); wa=a and a[0][0]; wb=b and b[0][0]
        pos=T0[ix][1]; fin=T0[ix][2]
        nx=T0[W[k+1][1]][1] if k+1<len(W) else len(txt)
        ps=re.sub(r'\s+',' ',txt[fin:nx]); ps=re.sub(r'##.*?(point|matin)','',ps).strip()
        cl=lambda x:''.join(y[0] for y in x[0][2] if y[0] not in MK) if x else None
        pa,pb=cl(a),cl(b); n=ps.replace(' ','').replace('—','-')
        bad=None
        if w.isalpha():
            if w.lower() in('cour','cours','coeur','coeurs') and ((wb or '').lower()[:4]=='cœur' or (wa or '').lower()[:4]=='cœur'): bad='cœur'
            elif not connu(w) and w not in(wa,wb): bad='mot'
            elif not connu(w) and wa!=wb: bad='mot1'
            elif len(w)==1 and w not in 'aàyAÀYOôÔolnsmtcjqdLNSMTCJQD' and not w in 'IVXH': bad='seul'
            elif w.lower() in('cour','cours','coeur','coeurs') and re.sub('œ','oe',(wb or '').lower()) in ('coeur','coeurs') : bad='cœur'
            elif wa==wb and wa and wa.lower()!=w.lower() and connu(wa) and wa[0]!='~': bad='mot2'
            elif wa is None and wb is None: bad='absent'
        else:
            if (wa,wb)!=(w,w) : bad='chiffre'
        if bad: R.append(dict(i=i,cle=e['cle'],ch=ch,pos=pos,fin=fin,w=w,a=wa,b=wb,k=bad,ctx=txt[max(0,pos-40):fin+30],box=None,B=b and (b[1][b[0][1]][1],b[1][b[0][1]][2]) or a and (a[1][a[0][1]][1],a[1][a[0][1]][2]),t=t))
        if n!=pb and '~' not in (pb or '~'):
            ok=bool(OKP.match(ps))
            if not ok or (pa==pb and re.search('[.,;:!?-]',pb+n)): 
                R.append(dict(i=i,cle=e['cle'],ch=ch,pos=fin,fin=nx,w=ps,a=pa,b=pb,k='ponct' if ok else 'ponctX',ctx=txt[max(0,fin-40):nx+30],B=b and (b[1][b[0][1]][1],b[1][b[0][1]][2]),t=t))
json.dump(R,open(f'p2-{t}{SRC if SRC!="a" else ""}.json','w'),ensure_ascii=False)
print(collections.Counter(r['k'] for r in R))
