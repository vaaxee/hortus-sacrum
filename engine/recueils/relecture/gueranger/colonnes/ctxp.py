"""ctxp.py tome entrée "repère début" "repère fin" : texte entre deux repères (marques ⏎)"""
import json,sys
F={(x[0],x[1]):x[4] for x in json.load(open('final.json'))}
a=sys.argv[1:]
for i in range(0,len(a),4):
    y=F[(int(a[i]),int(a[i+1]))]; s=y.find(a[i+2])
    if s<0: print('ABSENT',a[i+2]); continue
    e=y.find(a[i+3],s) if not a[i+3].isdigit() else s+int(a[i+3])
    print(f'--- {a[i]} {a[i+1]}'); print(y[s:(e+len(a[i+3]) if e>0 and not a[i+3].isdigit() else s+1500 if e<0 else e)].replace('\n\n','⏎⏎\n'))
