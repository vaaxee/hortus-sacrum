# numeros.py lot tome a b : lignes de l'image commençant par un numéro « n° », contrôlées dans le texte bâti
import json,re,sys,glob
from rb import *
lot,t,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
r=json.load(open(f'r{lot}.json'));T='\n\n'.join(x['corps'] for x in r.values());nb=lambda s:re.sub(r'\W','',s.lower())
for p in range(a,b+1):
    vus={}
    for d in ('t','t2'):
        k=1 if d=='t' else 300/420
        for w in lignesT(f'{d}/{t}-{p:03d}.tsv'):
            s=' '.join(x[4] for x in w);m=re.match(r"^\W*([1-9lI|iAfdÀ4])\s?[°ºo®*»»\"'’0]{1,2}\W* ?([A-ZÉÈÀÊ«].{8,60})",s)
            if m: vus.setdefault(round(w[0][1]*k/20),(m[1],m[2]))
    for y,(n,s) in vus.items():
        q=nb(s)[:16];i=None
        for bl in T.split('\n\n'):
            m=re.match(r'(\d)° ',bl)
            if nb(bl[3:60] if m else bl[:60]).startswith(q[:12]): i=(m[1] if m else 'sans n°');break
        else: i='dedans' if q[:12] in nb(T) else 'absent'
        if i!=n: print(p,'image',n,s[:45],'| texte',i)
