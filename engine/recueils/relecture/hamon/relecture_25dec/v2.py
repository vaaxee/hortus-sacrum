import json,re,sys,difflib,collections,pickle,os
sys.path.insert(0,'/tmp/claude-0/s/751796777212/scratchpad/hamon')
import comparer as c
R='/tmp/claude-0/s/751796777212/scratchpad/hamon/'
RANGE={1:(24,481),2:(24,487),3:(20,482)}
def tome(t,v):
    f=f'{R}flux-{t}-{v}.pkl'
    if os.path.exists(f): return pickle.load(open(f,'rb'))
    C=[];N={}
    for p in range(RANGE[t][0],RANGE[t][1]+1):
        if not os.path.exists(f'{R}ocr/{t}-{p}-b.tsv') or not os.path.exists(f'{R}ocr/{t}-{p}-a.tsv'): 
            if '--partiel' in sys.argv: break
            raise SystemExit(f'manque {t} {p}')
        a,b=c.zones(t,p,v); C+=c.toks(a,p); N[p]=b
    r=(c.guill(c.joindre(C)),N)
    if '--partiel' not in sys.argv: pickle.dump(r,open(f,'wb'))
    return r
def segments(T):
    """[(page S, iS, iM, fin)]"""
    b=c.bornes(T); S=[]
    for k,(q,i) in enumerate(b):
        if q!='S': continue
        nx=next((j for z,j in b[k+1:] if z=='S'),len(T))
        m=next((j for z,j in b[k+1:] if z=='M' and j<nx),None)
        # fin : dernière ligne « Résolutions et bouquet spirituel comme ci-dessus. »
        fin=None
        lim=nx
        for j in range(nx-1,(m or i),-1):
            if T[j][3] and re.search(r"^\W*R.{1,3}s.{1,4}t[io]*n.{0,3} .{1,3}[ .']*bou|spirituel.{1,3}com.{1,3}ci.{0,2}des",T[j][4]['t']): 
                e=j
                while e<nx and T[e][4] is T[j][4]: e+=1
                fin=e;break
            if nx-j>140: break
        if fin is None:
            fin=nx
            while fin>0 and re.sub(r"[^A-Za-zÀ-ÿ]",'',T[fin-1][4]['t']).upper()==re.sub(r"[^A-Za-zÀ-ÿ]",'',T[fin-1][4]['t']): fin-=1
            flag='?'
        else: flag=''
        def saute(q):  # passe la ligne de titre
            l=T[q][4]
            while q<len(T) and T[q][4] is l: q+=1
            return q
        S.append(dict(p=T[i][1],s0=saute(i),m0=saute(m) if m is not None else None,sm=m,fin=fin,flag=flag))
    return S
if __name__=='__main__':
    d=json.load(open('/home/user/hortus-sacrum/.claude/worktrees/agent-a6a827465f077b717/data/recueils/hamon.json'))
    for t in map(int,sys.argv[1]):
        E=[e for e in d['entrees'] if e['tome']==t]
        for v in 'ab':
            T,N=tome(t,v); S=segments(T)
            pg=collections.Counter(s['p'] for s in S); pe=collections.Counter(e['page_pdf'] for e in E)
            print(t,v,len(S),'sans M',[s['p'] for s in S if s['m0'] is None],'fin?',[s['p'] for s in S if s['flag']])
            print('  S sans entrée',sorted((pg-pe).elements()),' entrée sans S',[p for p in sorted((pe-pg).elements()) if p<=max(pg)])
