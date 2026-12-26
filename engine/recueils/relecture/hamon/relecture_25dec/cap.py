"""mots à majuscule, mots-vrais suspects et lettres isolées : liste"""
import json,re,collections
from spellchecker import SpellChecker
sp=SpellChecker(language='fr');a=json.load(open('tout2.json'));E=json.load(open('h0.json'))['entrees']
C=collections.defaultdict(list)
for k,s in a.items():
    for m in re.finditer(r"[^\W\d_]+",s):
        w=m.group();l=w.lower()
        if w[0].isupper() and len(w)>1 and l not in sp and not re.fullmatch('[IVXLC]+',w): C[w].append((k,m.start()))
        if len(w)==1 and l not in 'àaôoyldjmnstcç' : C['1'+w].append((k,m.start()))
        if len(w)==1 and l in 'ldjmnstcç' and s[m.end():m.end()+1] not in "'’": C['2'+w].append((k,m.start()))
        if w in('celle','ou','du','fout','lout','ne','fils','lui') and 0: pass
out=[]
for w,L in C.items():
    if len(L)<=3: out+= [(w,k,p) for k,p in L]
print(len(C),' '.join(f'{w}:{len(L)}' for w,L in C.items() if len(L)>3))
for w,k,p in out: print(E[int(k.split('|')[0])]['tome'],k.split('|')[0],w,'|',a[k][max(0,p-14):p+len(w)+12].replace('\n','¶'))
