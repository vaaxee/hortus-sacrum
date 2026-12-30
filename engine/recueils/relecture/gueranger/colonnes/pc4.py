import pickle,json,re,glob
F=re.compile(r"([.,;:!?]*)([«»”“\"'’)*\]]*)$")
G=pickle.load(open('pctG.pkl','rb')); A,B=pickle.load(open('pctAB.pkl','rb')); R=[]; Q=[]
def fin(s): return F.search(s)[1]
def add(o,p):
    w=o[7]; m=F.search(w); sp='' if p in '.,...' else ' '; R.append([o[0],o[2],o[3],o[4],w,o[10],w[:m.start()].rstrip()+sp+p+m[2]])
dotA=set(map(int,"""1 3 6 8 10 11 14 15 18 28 31 32 33 36 39 40 41 46 55 56 57 58 61 62 63 64 66 67 68 69 70 72 74 85 88 92 96 100 104 106 107 108 109 110 111 113 114 115 117 118 119 120 121 122 126 127 128 129 131 132 133 134 135 136 137 138 139 140 141 142 144 148 149 150 151 152 153 156 157 158 160 161 162 163 164 165 166 168 170 173 174 175 176 177 179 180 181 182 183 184 186 191 192 194 195 196 197 199
2 116 155 169 189 361 423 146
200 201 204 206 209 210 212 220 222 223 224 225 228 230 231 236 237 238 239 240 241 242 247 250 255 260 262 264 265 274 275 281 291 297 304 306 313 325 328 329 334 335 336 337 340 350 355 356 359 367 368 377 381 401 402 404 409 418 422 426 429 430 431 440 441 172""".split()))
for k,o in enumerate(A):
    if k not in dotA: add(o,',')
add(A[172],';'); add(A[146],',')
for k in map(int,"0 1 2 3 6 7 8 12 13 14 15 21 27 29 30 31 32 33 34 35 36 37 40 41 42 43 45 46 49 50 51 55".split()): add(B[k],',')
def nx(o): return (o[11][min(3,o[6])+1:][:1] or [''])[0]
for k,V in G.items():
    if len(k)<3: 
        Q+=V; continue
    p,r,low=k
    for o in V:
        n=nx(o); w=o[7]
        if (p,r)==('.',','): 
            if low: add(o,',')
        elif (p,r) in ((',','.'),):
            if not low and n and not n[0].isdigit(): add(o,'.')
        elif (p,r) in (('',':'),('',';'),('','!'),('','?')):
            if n[:1] in ':;!?' or n[:1]==r: continue
            Q.append(o)
        elif p=='' or (p,r)==(';',':') and low: pass
        elif (p,r) in ((';',':'),(':',';'),(',',';'),(',',':'),('.',';'),('.','?'),('.','!'),('?',':')): 
            if w.lower() not in ('ant.',): add(o,r)
        elif (p,r)==('.',':') and w!='Ant.': add(o,r)
        elif len(p)>1 and r in '.,;:': add(o,r)
        else: Q.append(o)
Q=[o for o in Q if (fin(o[7])=='.' and nx(o)[:1].islower() and len(re.sub(r'\W','',o[7]))>2) or (o[8] and o[9] and fin(o[8]) and fin(o[9]))or not fin(o[7])]
json.dump(R,open('ponct.json','w'),ensure_ascii=False); pickle.dump(Q,open('Q.pkl','wb')); print(len(R),len(Q))
from plz import fins
for i in range(0,len(Q),200): fins([(o[0],o[10],f"{i+j}:{o[7][-12:]} {nx(o)[:9]}{'|'+fin(o[8]) if o[8] else ''}") for j,o in enumerate(Q[i:i+200])],f'f{i//200}.png')
