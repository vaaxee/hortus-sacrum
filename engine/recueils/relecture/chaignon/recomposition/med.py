from asm import *
import pickle
TIT=re.compile(r'(?<=[IVXLCJTElit1.,])\W{0,3}M[ÉEÈ]{1,2}D[IÏ]T ?AT[IÏ]ON')
def lignes(t,a,b):
    o=[]
    for p in range(a,b+1):
        f=f'cache/{t}-{p}.pkl'
        if os.path.exists(f) and os.path.getmtime(f)>os.path.getmtime('asm.py') : L=pickle.load(open(f,'rb'))
        else:
            os.makedirs('cache',exist_ok=True);L=texte(t,p);L=[dict(k=l['k'],r=l['r'],h=l['h'],t=l['t'],s=l['s'],x=l['x'],x1=l['x1']) for l in L];pickle.dump(L,open(f,'wb'))
        for l in L: o.append(dict(l,p=p))
    return o
def meds(t,a,b):
    L=lignes(t,a,b);M=[];cur=None
    for l in L:
        if l['k']=='c' and TIT.search(l['s']) and len(l['s'])<75 and not l['s'].startswith('L’ASC'):
            cur=dict(p=l['p'],tete=l['s'],L=[]);M.append(cur);
            continue
        if cur is not None: cur['L'].append(l)
    return M
def plat(s): return re.sub(r'[⟦⟨]([^¦]*)¦[^⟧⟩]*[⟧⟩]',r'\1',s)
def maj(s):
    q=re.findall(r'[^\W\d_]',s); return bool(q) and sum(c.isupper() for c in q)/len(q)>0.6
ROM=['Ier','IIe','IIIe','IVe','Ve']
def monte(m):
    C=[l for l in m['L'] if l['k']=='c'];N=[l for l in m['L'] if l['k']=='n']
    titre=[]
    while C and maj(plat(C[0]['s'])) and len(titre)<8 and not re.match(r'^\W*[I1lLH]+[.,] ',C[0]['s']): titre.append(C.pop(0)['s'])
    RO=r'(?:I[IltT]*[eéc°]r?|T[Il]*e|H[Il]*e|Ier|Ie|II+|IL)'
    for x,y in zip(C,C[1:]):
        if re.match(r'^\s*P ?[.,]',plat(y['t'])):
            z=re.search(r'([⟦⟨][^⟧⟩]*[⟧⟩]|\S+)\s*$',x['t'])
            if z and re.search(RO,z[1]):
                g=plat(z[1]);pt=re.search(r'[.!?:;»]+',g);x['t']=x['t'][:z.start()]+(pt[0] if pt else '');y['t']='IIe '+y['t'].strip()
    P=[];D={p:max(l['x1'] for l in C if l['p']==p) for p in {l['p'] for l in C}};pr=None;vuP=False
    for i,l in enumerate(C):
        s=l['t'].strip();pl=plat(s)
        if not re.search(r'\w',pl):
            q=re.sub(r'[^.!?»;:,]','',pl)
            if P and q and l['r']<17 and len(pl.strip())<6 and pr is not None:
                P[-1]['s']+=' '+pl.strip();pr=dict(l,t=P[-1]['s'][-12:] if re.search(r'[.!?»]\W*$',pl) else pr['t'],s=pl)
            continue
        petit=l['h']<23.5 and (len(l['s'])>12 or not vuP)
        fin=pr is None or re.search(r'[.!?»:;)]\W*$',plat(pr['t'])) or pr['x1']<D[pr['p']]-60
        nouveau=l['r']>17 and fin and not re.match(r'^\W*[a-zà-ÿ]',pl) and not re.search(r'[-¬]\s*$',pr['s'] if pr else '')
        som=re.match(r'^\W*[IVXHLJ1l]+[a-z]?\s?[.,:]',pl) and not re.match(r'^\W*[IVXHL1l]+[a-z]?r?\s*P\b',pl)
        if P and len(P)<9 and P[-1]['petit'] and petit: nouveau=bool(som)
        elif P and len(P)<9 and petit and som and fin: nouveau=True
        elif P and P[-1]['petit'] and not petit and l['r']>17: nouveau=True
        if re.match(r'^\W*.{1,10}?( et \S{2,6})? P ?[.,] ',pl) and re.search(RO+r'\W+[^P]{0,14}P ?[.,]',s[:90]) or re.match(r'^\S{1,9}( et \S{2,6})? P ?[.,]',pl) or re.match(r'^(Premier|Deuxième|Troisième) PR',pl): nouveau=True
        if re.match(r'^\S{1,9} P ?[.,]',pl): vuP=True;petit=False
        if not P or nouveau: P.append(dict(petit=petit,s=s,p=l['p']))
        else:
            q=P[-1]; q['petit']=q['petit'] and (petit or len(l['s'])<=12)
            if re.search(r'[\w⟧⟩] ?[-­¬]$',q['s']):
                a=q['s'][:-1].rstrip();mm=re.match(r'^(\S+)(.*)$',s,re.S)
                if s[0] in '⟦⟨' or a[-1:] in '⟧⟩': q['s']=a+'-⏎ '+s
                else:
                    a0=a.rsplit(' ',1);q['s']=(a0[0]+' ' if len(a0)>1 else '')+colle(a0[-1],mm[1])+mm[2]
            else: q['s']+=' '+s
        pr=l
    # points, numéros, préludes
    k=0;n=0;ns=0
    for q in P:
        s=q['s']
        if q['petit']:
            mm=re.match(r'^(⟦[^⟧]*⟧|\W*[IVXHLJ1l]+[a-z]?)\s*[.,:]?\s*(?=\S)(.*)$',s,re.S)
            if mm and ' ' not in plat(mm[1]).strip('.,: '): ns+=1;s='## '+['I','II','III','IV','V','VI'][min(ns,6)-1]+'. '+mm[2]
        mm=re.match(r'^((?:⟦[^⟧]*⟧|⟨[^⟩]*⟩|[^\s]+)(?: [^\sP]{1,3})?) ?P\s*(?:⟦[.,][^⟧]*⟧|[.,]+) ?(.*)$',s,re.S)
        if mm and len(plat(mm[1]).strip())<8 and k<5: s=ROM[k]+' P. '+mm[2];k+=1;n=0
        elif re.match(r'^\S{1,40} (et|ET) \S+ P ?\.',s): s=re.sub(r'^\S{1,40} et \S+ P ?\.',f'{ROM[k]} et {ROM[k+1]} P.',s);k+=2;n=0
        z=re.match(r'^⟦([^⟧]*)⟧',s)
        if z and re.search(r'(?i)pr\W?.{0,3}l.{0,2}[du]',z[1]) and re.search('Prem|Deux|Trois',z[1]): s={'P':'Premier','D':'Deuxième','T':'Troisième'}[re.search('Prem|Deux|Trois',z[1])[0][0]]+' prélude. '+s[z.end():].lstrip(' .,')
        s=re.sub(r'^⟦?(Prem\w+|Deux\w+|Trois\w+)[^.]{0,14}(PR\S+|pr[ée]l\w+) ?[.,]⟧?',lambda x:{'P':'Premier','D':'Deuxième','T':'Troisième'}[x[1][0]]+' prélude.',s,flags=re.I)
        if s.startswith('#°'): n+=1;s=f'{n}°'+s[2:]
        q['s']=s
    nn=[]
    for l in N:
        s=l['t'].strip();pl=plat(s)
        if (l['r']>12 or re.match(r"^\W*(#|\d|[!?*’])\s*[A-Z«]",pl)) or not nn or nn[-1]['p']!=l['p']: nn.append(dict(s=s,p=l['p']))
        else:
            a=nn[-1]['s'];nn[-1]['s']=((a[:-1].rsplit(' ',1)[0]+' ' if ' ' in a else '')+colle(a[:-1].rsplit(' ',1)[-1],s.split(' ')[0])+s[len(s.split(' ')[0]):] if a.endswith('-') else a+' '+s)
    return ' '.join(titre),P,nn
def rend(m):
    ti,P,N=monte(m)
    return ti,[(q['p'],ponct(q['s']),q['petit']) for q in P],[(n['p'],ponct(re.sub(r"^\W*(?:#|\d|[!?*’'])\s*(?=\S)",'',n['s']))) for n in N]
if __name__=='__main__':
    t,a,b=map(int,sys.argv[1:4])
    for m in meds(t,a,b):
        ti,P,N=rend(m);print('#####',m['p'],m['tete'],'|',ti)
        for p,q,_ in P: print(q+'\n')
        print('### Notes');[print(f'{i+1}.',n,f'[{p}]') for i,(p,n) in enumerate(N)]
