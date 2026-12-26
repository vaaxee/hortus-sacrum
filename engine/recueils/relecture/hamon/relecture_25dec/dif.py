"""dif.py <f.json> <tome> : mots différents de B (B connu, ou même longueur ±1) non vus"""
import json,sys,re,difflib,collections
import comparer as c
from v2 import tome,segments
from ops_util import connu,voc
a=json.load(open(sys.argv[1]));t=int(sys.argv[2]);E=json.load(open('h0.json'))['entrees']
D={v:tome(t,v) for v in 'ab'};S={v:segments(D[v][0]) for v in 'ab'};n=0;Z=[]
for key,txt in a.items():
    i,ch=key.split('|');e=E[int(i)]
    W=[(m.group(),m.start(),m.end()) for m in re.finditer(r"[^\W\d_]+",re.sub(r'(?m)^#.*$',lambda m:'#'*len(m[0]),txt))]
    al={}
    for v in 'ab':
        s=[x for x in S[v] if x['p']==e['page_pdf']][0]
        r=(s['s0'],s['sm'] or s['s0']+260) if ch=='sommaire' else (s['m0'] or s['s0'],s['fin'])
        T=[x for x in D[v][0][r[0]:r[1]] if x[0][0].isalpha()];m={}
        for tag,i1,i2,b1,b2 in difflib.SequenceMatcher(None,[x[0].lower() for x in W],[x[0].lower() for x in T],autojunk=False).get_opcodes():
            if tag=='equal' or tag=='replace' and i2-i1==b2-b1:
                for q in range(i2-i1): m[i1+q]=T[b1+q]
            elif tag=='insert' or tag=='replace':
                for q in range(i1,max(i2,i1+1)): m.setdefault(('x',q),T[b1:b2])
        al[v]=m
    for k,(w,p,q) in enumerate(W):
        b=al['b'].get(k);aa=al['a'].get(k)
        if not b or b[0].lower()==w.lower(): continue
        A_=aa[0] if aa else None; B=b[0]
        if A_ and A_.lower()==w.lower() and len(w)>2 and not (w[:-1].lower()==B.lower()): continue
        if not connu(B): continue
        W_,B_=w.lower(),B.lower()
        if B_ in('à','ô') and W_ in('a','ô','o') or len(w)<=2 and len(B)<=2 and W_ not in('où','ou') : continue
        if W_ in ('et','pour','nous','vous','dans','les','des','une','que','qui','est','mais','par','son','sur','tout','ces','ses','cette','sont','bien','elle','notre','votre','le','la','de','en','du','ne','se','au','un','il','je','ce','si','lui','aux','avec','comme','sans','point','jésus','dieu','ou','plus','pas') and not(W_[:-1]==B_): continue
        n+=1; Z.append(dict(n=n,k=key,cle=e['cle'],p=p,q=q,w=w,B=B,page=b[1],box=b[2],av=txt[max(0,p-25):p],ap=txt[q:q+20])); print(n,e['cle'],ch[0],b[1],'|',txt[max(0,p-22):p].replace('\n','¶')+'⟦'+w+'→'+B+'|'+str(A_)+'⟧'+txt[q:q+14].replace('\n','¶'))

json.dump(Z,open(f'dif-{sys.argv[1][:-5]}.json','w'),ensure_ascii=False)
