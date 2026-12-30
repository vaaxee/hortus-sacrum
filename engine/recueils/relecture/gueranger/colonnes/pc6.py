import pickle,json,re
Q=pickle.load(open('Q.pkl','rb')); R=json.load(open('ponct.json'))
F=re.compile(r"([.,;:!?]*)([«»”“\"'’)*\]]*)$")
D={}
def s(p,l):
    for k in l.split(): D[int(k)]=p
s(',',"0 2 4 5 6 13 16 25 41 42 48 53 54 67 76 80 95 104 106 108 110 112 113 118 119 120 126 129 130 142 143 148 149 150 154 156 160 164 170 172 173 177 181 187 192 193 194 195 196 197 209 213 226 231 232 234 236 237 239 240 259 260 261")
s('',"1 10 37 40 59 66 74 85 89 90 93 100 101 103 107 122 134 135 136 137 138 139 140 147 162 174 176 188 190 199 201 202 204 205 211 212 218 221 206 244")
s(' :',"94 111 121 166 217 242 245 247 255 243x".replace('243x','')); s(' ;',"9 133 159 182 256")
R0=json.load(open('ponct.json')); R=[r for r in R0 if len(r)==7]
for k,p in D.items():
    o=Q[k]; w=re.sub(r"[\s.]*\.$",".",o[7]) if o[7].endswith('.') else o[7]; m=F.search(w); w2=re.sub(r"[-'\"*]$",'',w[:m.start()]).rstrip()
    R.append([o[0],o[2],o[3],o[4],o[7],o[10],w2+p,k])
V={15:'projet. La',97:'',105:'pièges. Au',114:'ægra,',146:'continence. La',185:'',203:'Jacob.',241:'dabo vobis. Illi',243:'decepi,',246:'præsentia !',249:'unique',254:'Salvete,',257:'mystère !',258:'et',265:'brevi',266:'te ?',55:'Ant. Gaudens',248:'Seigneur ;'}
del V[248],V[203]
for k,v in V.items(): o=Q[k]; R.append([o[0],o[2],o[3],o[4],o[7],o[10],v,k])
json.dump(R,open('ponct.json','w'),ensure_ascii=False); print(len(R))
