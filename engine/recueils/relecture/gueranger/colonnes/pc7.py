import pickle,json,re
O=pickle.load(open('PM.pkl','rb')); R=[r for r in json.load(open('ponct.json')) if len(r)<9]; D={}
def s(p,l):
    for k in l.split(): D[int(k)]=p
s('',"0 1 3 4 6 8 9 11 12 15 16 18 26 29 35 39 44 48 49 51 53 62 68 70 71 72 73 75 77 80 82 83 85 87 88 90 91 92 93 94 99 100 104 107 108 109 110 112 113 115 116 124 126 127 128 130 134 136 137 138 140 145 146 148 150 160 161 162 164 165 166 168 169 170 171 173 174 175 176 177 178 179 181 182 183 184 185 188 189 192 195 196 198 199 203 204 205 206 207 211 217 221 222 223 229 238 244 246 253 254 256 259 262 264 269")
s(',',"13 21 50 52 57 67 69 97 118 120 121 125 200 208 210 214 215 225 228 231 232 233 234 235 237 240 242 243 249 250 251 255 266 268")
V={45:'',84:'',98:'Jacob. Jacob',123:'Cologne. Il',141:'vous. Vous',144:'chair,',167:'',241:'Alexandrie. Il',252:'sciences. Il'}
for k,p in list(D.items())+list(V.items()):
    o=O[k]; w=o[6][0]; v=p if k in V else re.sub(r'\.$','',w).rstrip()+p
    R.append([o[0],o[2],o[3],o[4],w,o[6][1],v,'pm',k])
json.dump(R,open('ponct.json','w'),ensure_ascii=False); print(len(R))
