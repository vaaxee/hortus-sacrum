"""ex.py "tome entrée début fin" : texte de l'entrée entre deux repères (ou début+longueur)"""
import json,sys
F={(x[0],x[1]):x[4] for x in json.load(open('final.json'))}
for a in sys.argv[1:]:
    t,e,b,f=a.split('|'); y=F.get((int(t),int(e))) or json.load(open(f'orig/v{int(t):02d}.json'))['entrees'][int(e)]['corps']
    i=y.find(b)
    if i<0: print('ABSENT',a); continue
    j=i+int(f) if f.isdigit() else y.find(f,i)+len(f)
    print('==',t,e,y.count(b)); print(y[i:j])
