"""ecrireS2.py {2|3} [--ecrire] : porte le deuxième (t. I, Q1-Q3) ou le dernier tiers (t. II, R1-R3) du parcours dans chaignon.json.
Chaque ligne de PLAN : lot, tome, décalage de page, puis (numéro imprimé, rang ou None). None : la méditation manquait au recueil,
elle s'ajoute à la fin sous une clé L: libre. Aucun rang ne bouge."""
import json,sys,os
from ecrire_rom import rom,num
R=os.environ.get('RACINE','/home/user/hortus-sacrum');D=R+'/data/recueils/chaignon.json'
s=lambda a,b,r:[(n,r+n-a) for n in range(a,b+1)]
PLAN={'2':[('rQ1',1,50,s(37,44,32)+[(45,None),(46,None)]),('rQ2',1,50,s(49,55,42)+[('Avant-propos',None)]+s(1,3,49)+[(4,None)]),('rQ3',1,50,s(5,13,52)),('rT1',1,50,[('Prières',None),('Méthode',None)])],
      '3':[('rR1',2,22,s(14,26,61)),('rR2',2,22,s(27,35,74)+[(36,None)]+s(37,39,83)),('rR3',2,22,s(40,43,86)+[(45,91),(46,None),(47,None)]+s(48,51,92))]}
d=json.load(open(D));E=d['entrees'];L=max(int(e['cle'][2:]) for e in E if e['cle'].startswith('L:'));fin=[]
for f,t,dec,ns in PLAN[sys.argv[1]]:
    r=json.load(open(f+'.json'));ks=sorted(r,key=int);assert len(ks)==len(ns),(f,len(ks),len(ns))
    for k,(n,i) in zip(ks,ns):
        v=dict(titre=r[k]['titre'],numero=n if isinstance(n,str) else rom(n),tome=t,page=int(k)-dec,corps=r[k]['corps'].strip())
        if i is None: fin.append(v);continue
        e=E[i];assert e['cle']==f'S:{i+1}';print(e['cle'],e['numero'],e['titre'][:50],'→',v['numero'],v['titre'][:50],len(e['corps']),len(v['corps']));e.update(v)
for v in fin:
    L+=1;E.append(dict(cle=f'L:{L}',titre=v['titre'],numero=v['numero'],partie='liturgie',tome=v['tome'],page=v['page'],corps=v['corps']));print('ajout L:',L,v['numero'],v['titre'])
if '--ecrire' in sys.argv:
    open(D,'w').write(json.dumps(d,ensure_ascii=False,indent=1).replace('",\n "provenance_interne"','", "provenance_interne"')+'\n')
