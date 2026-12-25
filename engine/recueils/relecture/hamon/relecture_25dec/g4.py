import json
Z=json.load(open('vr.json'));A={f:json.load(open(f)) for f in('g1.json','f2b.json','g3.json')};tr=[]
sp=[0,5,8,17,20,22,23,28,30,32,33,34,36,38,39,40,41,44,45,50,66,72,73,95,97,100,107,120,132,147]
dot=[35,37,42,46,55,56,123,134,135,150]
V={i:Z[i]['w'].replace('-',' ',1) for i in sp};V.update({i:Z[i]['w'].replace('.',' ') for i in dot})
for z in Z:
    if z['w'] in('Dien','Dicu'): V[z['n']]='Dieu'
    if z['w'] in('Ja',): V[z['n']]='la'
    if z['w']=='Nousprendrons': V[z['n']]='Nous prendrons'
    if z['w']=='Ilélas': V[z['n']]='Hélas'
    if z['w']=='Scigneur': V[z['n']]='Seigneur'
    if z['w']=='Maitre': V[z['n']]='Maître'
    if z['w']==' - ': V[z['n']]=' — '
V.update({14:'La',47:'par-des',88:'lorsque',90:'Bel',93:'Quelle instruction',98:', honorant',112:'Heureuse',114:' en Dieu',118:"commanda qu",140:" m'accomp"})
for i in sorted(V,key=lambda i:(Z[i]['f'],Z[i]['k'],-Z[i]['p'])):
    z=Z[i];s=A[z['f']][z['k']];assert s[z['p']:z['q']]==z['w'];A[z['f']][z['k']]=s[:z['p']]+V[i]+s[z['q']:]
    tr.append((z['cle'],z['k'].split('|')[1],z['t'],z['page'],z['av']+z['w']+z['ap'],z['w'],V[i],'image'))
for f,o in(('g1.json','h1.json'),('f2b.json','h2.json'),('g3.json','h3.json')):
    a=A[f]
    for k,s in a.items():
        for x,y in(('par-des sus','par-dessus'),("on le vendit, lui","on le vendît, lui")):
            if x in s: a[k]=s=s.replace(x,y);print(x)
    json.dump(a,open(o,'w'),ensure_ascii=False,indent=0)
json.dump(tr,open('trace-h.json','w'),ensure_ascii=False);print(len(tr))
