import json
Z={z['n']:z for z in json.load(open('dif-d3.json'))}; a=json.load(open('d3.json')); tr=[]
V={2:'suffire',3:'peu',4:'Ayons',5:'nôtre',6:'vie',9:'rien',10:'parole',15:'cette',16:'vertu',24:'Nous prendrons',30:'soupire',34:'saint',35:'chair',37:'écouterai',38:'cœur',39:'vie',49:'cette',52:'fatigue',57:'mal',59:'enorgueilli',61:'vertu',72:'gêne',74:'unité',75:'Songez',76:'sanctuaire',77:'saint'}
for n in sorted(V,key=lambda n:(Z[n]['k'],-Z[n]['p'])):
    z=Z[n]; s=a[z['k']]; assert s[z['p']:z['q']]==z['w']
    a[z['k']]=s[:z['p']]+V[n]+s[z['q']:]; tr.append((z['cle'],z['k'].split('|')[1],3,z['page'],z['av']+z['w']+z['ap'],z['w'],V[n],'image'))
R=json.load(open('r-3y.json'))
for n,v in {0:'faire.\n\n## Second point\n\nNous',2:'saints. Remercions-le',5:'courant ? Ne',6:'quand entraîneras-tu',8:"avec l'amour-propre et",9:'Il y a plus',10:'Colosses. Mortifiez-vous'}.items():
    r=R[n];k=f"{r['i']}|{r['ch']}"; assert a[k].count(r['w'])==1; a[k]=a[k].replace(r['w'],v); tr.append((r['cle'],r['ch'],3,r['box'][0][0],r['w'],r['w'],v,'image'))
json.dump(a,open('e3.json','w'),ensure_ascii=False,indent=0);json.dump(tr,open('trace-e3.json','w'),ensure_ascii=False);print(len(tr))
