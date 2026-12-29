"""ecrireS.py [--ecrire] : porte le premier tiers du parcours (rP1-rP4.json) dans data/recueils/chaignon.json.
En place, au rang de chaque entrée S: ; les méditations du livre sans entrée propre s'ajoutent à la fin, sous une clé L: libre."""
import json,re,sys,os
from ecrire_rom import rom,num
R=os.environ.get('RACINE','/home/user/hortus-sacrum');D=R+'/data/recueils/chaignon.json'
d=json.load(open(D));E=d['entrees'];par={}
for i,e in enumerate(E[:96]): par.setdefault((e['tome'],num(e['numero'])),i)
par[1,47]=40;par[1,48]=41;par[2,44]=90
L=max(int(e['cle'][2:]) for e in E if e['cle'].startswith('L:'))
LOTS=[('rP1',1,range(1,35),50),('rP4',1,(35,36),50),('rP2',1,(47,48),50),('rP3',2,(44,),22)]
fin=[]
for f,t,ns,dec in LOTS:
    r=json.load(open(f+'.json'));ks=sorted(r,key=int);assert len(ks)==len(ns),(f,len(ks))
    for k,n in zip(ks,ns):
        v=dict(titre=r[k]['titre'],numero=rom(n),tome=t,page=int(k)-dec,corps=r[k]['corps'].strip())
        if (t,n) in par:
            e=E[par[t,n]];print(e['cle'],e['numero'],'|',e['titre'],'→',v['numero'],v['titre'],len(e['corps']),len(v['corps']));e.update(v)
        else: fin.append(v)
for v in fin:
    L+=1;E.append(dict(cle=f'L:{L}',titre=v['titre'],numero=v['numero'],partie='liturgie',tome=v['tome'],page=v['page'],corps=v['corps']));print('ajout L:',L,v['numero'],v['titre'])
if '--ecrire' in sys.argv:
    s=json.dumps(d,ensure_ascii=False,indent=1).replace('",\n "provenance_interne"','", "provenance_interne"')
    open(D,'w').write(s+'\n')
