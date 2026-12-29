# l'avant-propos de la seconde partie (PDF 423-426), collé à la LVe méditation, devient une pièce à part
import json
r=json.load(open('rQ2.json'));c,s,n=r['415']['corps'].partition('### Notes')
a,b=c.split('LA MEDITATION',1);r['415']['corps']=a.strip()+'\n\n'+s+n
b=b[b.index('Nous avançons'):b.index('SECTION PREMIÈRE.')].strip()
x=dict(r['415']);x['titre']='Avant-propos de la seconde partie';x['corps']=b
o={}
for k,v in r.items():
    o[k]=v
    if k=='415': o['423']=x
json.dump(o,open('rQ2.json','w'),ensure_ascii=False,indent=1)
