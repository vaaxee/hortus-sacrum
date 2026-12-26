"""dif2.py <f.json> <tome> : mots ajoutés, perdus, coupés ou réunis par rapport à B → dif2-<f>.json"""
import json,sys,re,difflib
from v2 import tome,segments
from ops_util import connu
f=sys.argv[1];a=json.load(open(f));t=int(sys.argv[2]);E=json.load(open('h0.json'))['entrees']
D={v:tome(t,v) for v in 'ab'};S={v:segments(D[v][0]) for v in 'ab'};n=0;Z=[]
for key,txt in a.items():
    i,ch=key.split('|');e=E[int(i)]
    W=[(m.group(),m.start(),m.end()) for m in re.finditer(r"[^\W_]+",re.sub(r'(?m)^#.*$',lambda m:'#'*len(m[0]),txt))]
    s=[x for x in S['b'] if x['p']==e['page_pdf']][0]
    r=(s['s0'],s['sm'] or s['s0']+260) if ch=='sommaire' else (s['m0'] or s['s0'],s['fin'])
    T=[x for x in D['b'][0][r[0]:r[1]] if x[0][0].isalnum()]
    s=[x for x in S['a'] if x['p']==e['page_pdf']][0]
    r=(s['s0'],s['sm'] or s['s0']+260) if ch=='sommaire' else (s['m0'] or s['s0'],s['fin'])
    ta=' '+' '.join(x[0].lower() for x in D['a'][0][r[0]:r[1]] if x[0][0].isalnum())+' '
    for tag,i1,i2,b1,b2 in difflib.SequenceMatcher(None,[x[0].lower() for x in W],[x[0].lower() for x in T],autojunk=False).get_opcodes():
        if tag=='equal' or i2-i1==b2-b1 or i1==0 or i1>=len(W): continue
        p=W[i1][1] if i2>i1 else W[i1-1][2]; q=W[i2-1][2] if i2>i1 else p
        cur=txt[p:q]; new=' '.join(x[0] for x in T[b1:b2]); J=lambda s:re.sub(r'\W','',s).lower()
        ca=' '.join(x[0].lower() for x in W[max(0,i1-1):i2+1]); 
        if ' '+ca+' ' in ta and not(J(cur)==J(new) and len(new.split())<len(cur.split()) and b2-b1==1 and connu(new) and "'" not in cur and '-' not in cur): continue
        if J(cur)==J(new) and (all(connu(x[0]) or len(x[0])==1 for x in W[i1:i2]) and (not connu(T[b1][0]) or "'" in cur)): continue
        if '##' in cur : continue
        if cur and connu(cur) and len(new)>len(cur) and len(new)<=len(cur)+2 or J(new).isdigit() and not cur or cur and not new and len(cur)<=2 : continue
        if cur and all(connu(x[0]) or len(x[0])==1 for x in W[i1:i2]) and not all(connu(x[0]) for x in T[b1:b2]): continue
        n+=1; bx=T[b1] if b2>b1 else T[min(b1,len(T)-1)]
        Z.append(dict(n=n,k=key,cle=e['cle'],p=p,q=q,w=cur,B=(' ' if not cur else '')+new,page=bx[1],box=bx[2],av=txt[max(0,p-25):p],ap=txt[q:q+20]))
        print(n,e['cle'],ch[0],bx[1],'|',txt[max(0,p-22):p].replace('\n','¶')+'⟦'+cur+'→'+new+'⟧'+txt[q:q+14].replace('\n','¶'))
json.dump(Z,open('dif2-'+f,'w'),ensure_ascii=False)
