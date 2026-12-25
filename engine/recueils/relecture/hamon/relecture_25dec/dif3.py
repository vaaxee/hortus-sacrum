"""dif3.py <f.json> <tome> : mots courts en trop / manquants quand A et B s'accordent contre le texte"""
import json,sys,re,difflib
from v2 import tome,segments
f=sys.argv[1];a=json.load(open(f));t=int(sys.argv[2]);E=json.load(open('h0.json'))['entrees']
D={v:tome(t,v) for v in 'ab'};S={v:segments(D[v][0]) for v in 'ab'};n=0;Z=[]
for key,txt in a.items():
    i,ch=key.split('|');e=E[int(i)]
    W=[(m.group(),m.start(),m.end()) for m in re.finditer(r"[^\W_]+",re.sub(r'(?m)^#.*$',lambda m:'#'*len(m[0]),txt))]
    TT={}
    for v in 'ab':
        s=[x for x in S[v] if x['p']==e['page_pdf']][0]
        r=(s['s0'],s['sm'] or s['s0']+260) if ch=='sommaire' else (s['m0'] or s['s0'],s['fin'])
        TT[v]=[x for x in D[v][0][r[0]:r[1]] if x[0][0].isalnum()]
    T=TT['b']; ta=' '+' '.join(x[0].lower() for x in TT['a'])+' '
    for tag,i1,i2,b1,b2 in difflib.SequenceMatcher(None,[x[0].lower() for x in W],[x[0].lower() for x in T],autojunk=False).get_opcodes():
        if tag not in('insert','delete') or i1==0 or i1>=len(W)-1: continue
        cb=' '.join(x[0].lower() for x in T[max(0,b1-1):b2+1])
        if ' '+cb+' ' not in ta: continue
        p=W[i1][1] if i2>i1 else W[i1-1][2]; q=W[i2][1] if i2>i1 else p; cur=txt[p:q]; new=' '.join(x[0] for x in T[b1:b2])
        if '##' in cur or re.fullmatch(r'\d+',new or cur.strip()): continue
        n+=1; bx=T[b1]
        Z.append(dict(n=n,k=key,cle=e['cle'],p=p,q=q,w=cur,B=(' ' if not cur else '')+new,page=bx[1],box=bx[2],av=txt[max(0,p-25):p],ap=txt[q:q+20]))
        print(n,e['cle'],ch[0],bx[1],'|',txt[max(0,p-22):p].replace('\n','¶')+'⟦'+cur+'→'+new+'⟧'+txt[q:q+14].replace('\n','¶'))
json.dump(Z,open('dif3-'+f,'w'),ensure_ascii=False)
