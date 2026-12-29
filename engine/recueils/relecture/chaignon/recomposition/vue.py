# vue.py rX : première et dernière partie de chaque alinéa + alertes
import json,re,sys
r=json.load(open(sys.argv[1]+'.json'))
for k,v in r.items():
    c=v['corps'].partition('### Notes')[0]
    print('=====',k,v.get('titre'))
    for p in c.split('\n\n'):
        if not p.startswith('## ') and p.strip(): print(p[:45],'…',p[-35:])
    for m in re.finditer(r'[a-zéè] \d[ ;,.](?!\d)|\S*[¦⟧|_#~*^\\/]\S*(?<!##)|\.\.\. ?[,;:]|À |[;:,] [.,;:]|-⏎| - |[a-z][A-Z]|[;:,]$|\b[B-DF-IK-NP-XZb-df-ik-npqr-xz]\b(?!’|\.)',c,re.M):
        if '##' in m.group() or '##' in c[max(0,m.start()-3):m.end()+3] or re.match('[tns]$|A',m.group()): continue
        print('   !',c[max(0,m.start()-25):m.end()+20].replace('\n','¶'))
