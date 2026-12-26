"""fz.py : dernière passe, décisions vues sur planches (n=nouveau, ou n:ancien étendu=nouveau)"""
import json,sys,collections
D={1:"""8:sièes=siècles
11:résolàment=résolûment
13=abîme
20=que je
35=effet
39=ne
40=nous
42:re dire=redire
43=vie
44=plaît
50=connaît
51=abîme
57=sein
61=votre
67=le
78=bonheur
79=on
86=la
88=un
92=que je
95=maître
97=il
110=si
117=II
120=cette
122:re son=son
124=grâce
128:bon re heur=bonheur
132=un
134:in'y=m'y
135=sœur
136=sans
149=O
156=suivre
157=et
158:del vie=de la vie
159=charité
161=être
165:som mes=sommes
171=abîmons
173=et
175=de la
176:encourage rait=encouragerait
177=ce
184=tout
187=ciel
189=êtes
193=dispositions
198:mé chants=méchants
199:détesta sion=détestation
201=déplaît
207=déplaît
209=abîme
211=tout
212=que je
213=essentielle
221=abîme
222=de la
224:dou cœur=douceur
233=ciel
239=plaît
241=incarné
244=couvrîtes
245=devîntes
256=toute
268=abîmes
269=abîme""",2:"""11=êtes
17=Église
18=abîme
19=que je
20=êtes
30=déplaît
37=et
41=ils
45=la
49=êtes
51=toujours
53=cette
55=maître
56=et
64=la
65=lâcheté
68=et
71=êtes
76=cette
78=plaît
79=plaît
82=plaît
87=que je
91=âme
92=connaît
93=plaît
95=complaît
97=et
99=cette
101=de
102=mon
104=complaît
107=cette
115=cette
117=cette
121=bouquet
127=et
131=bouquet
134=cette
143=plaît
145=âme
146:pro daignerait=prodiguerait
147=abîmés
153:li'y=n'y
178=plaît
182=abîmés
188=et
197=et
199=abîmé
208=Il
214=abîmés
219=chétif
223=abîmé
224=et
225=dîme
226=fait
231=plaît
232=plaît
233=résolument
234=vertu
235=la résolution
236=dîme
240=cette
241=cette
242=cette
249=accroît
250=et
252=cette
256=et
257=et
259:quej'ai=que j'ai
260=dû
262=devoir
272=grâce
285=abîme
296=et
301=fit
303=abîmé
304=cette"""}
E=json.load(open('h0.json'))['entrees'];a=json.load(open('tout.json'));tr=[]
for t,s in D.items():
    Z=json.load(open(f'sv{t}.json'));ops=[]
    for l in s.split('\n'):
        g,new=l.split('=',1)
        if new=='O': continue
        n,_,old=g.partition(':');z=Z[int(n)];b=a[z['k']]
        if old:
            c=[p for p in range(max(0,z['p']-len(old)),z['p']+1) if b[p:p+len(old)].replace('\n',' ')==old]
            if not c: print('??',t,l,repr(b[z['p']-20:z['q']+15]));continue
            ops.append((z['k'],c[0],c[0]+len(old),new,z))
        else: ops.append((z['k'],z['p'],z['q'],new,z))
    for k,p,q,new,z in sorted(ops,key=lambda o:(o[0],-o[1])):
        b=a[k];tr.append([z['cle'],k.split('|')[1],t,z['page'],b[max(0,p-25):q+20].replace('\n','¶'),b[p:q],new,'image']);a[k]=b[:p]+new+b[q:]
json.dump(a,open('tout2.json','w'),ensure_ascii=False,indent=0);json.dump(tr,open('trace-z.json','w'),ensure_ascii=False);print(len(tr))
