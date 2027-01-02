"""Trois reprises, à lancer une fois à la suite de extraire.py :
- t. I, samedi de la 1re semaine de l'Avent : le début, perdu (Isaïe VII et son commentaire) ;
- t. I, lundi de la 3e semaine : la fin de l'hymne et la prière ambrosienne, perdues ;
- t. XV : la Dédicace des églises, restée à la suite du 8 novembre, a sa propre lecture (au 9 novembre, après la basilique du Latran) ;
Usage : python3 -I reprises.py <dossier des pages .html> <racine du dépôt>"""
import json, os, sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from extraire import page, corps
H,R=sys.argv[1:3]; D=f'{R}/data/recueils/gueranger'
def lire(n): return json.load(open(f'{D}/{n}.json',encoding='utf-8'))
def ecrire(n,o): json.dump(o,open(f'{D}/{n}.json','w',encoding='utf-8'),ensure_ascii=False)
ix=lire('index'); v1,v15=lire('v01'),lire('v15')

e=v1['entrees'][ix['index']['T:Adv1-6'][0][1]]; ps=page(f'{H}/avent-1ere-semaine.html')
i=next(k for k,(t,x) in enumerate(ps) if t=='h2' and x.startswith('Le samedi de la première'))
assert ps[i+6][1][:50]==e['corps'][:50].replace('Ange','ange')
e['corps']=corps(ps[i+1:i+6])+'\n\n'+e['corps'].replace('PRIERE DU SACRAMENTAIRE GALLICAN.','## Prière du sacramentaire gallican')

e=v1['entrees'][ix['index']['T:Adv3-1'][0][1]]; ps=page(f'{H}/3e-semaine-de-l-avent.html')
i=next(k for k,(t,x) in enumerate(ps) if x.startswith("Né d'une mère dans le temps")); j=next(k for k,(t,x) in enumerate(ps) if k>i and t=='h2')
assert e['corps'].endswith(ps[i-1][1][-40:])
b=corps(ps[i:j]); assert b.count('le laissant ferme après')==1
e['corps']+='\n\n'+b.replace('le laissant ferme après','le laissant fermé après')   # d'après le livre

e=v15['entrees'][ix['index']['D:11-08'][0][1]]; T="\n\nLE DIMANCHE APRÈS L'OCTAVE DE LA TOUSSAINT.\n\nLA FÊTE DE LA DÉDICACE DES ÉGLISES.\n\n"
a,b=e['corps'].split(T); e['corps']=a                       # toutes les notes de l'entrée sont celles de la Dédicace
ix['index']['D:11-09'].append([15,len(v15['entrees'])])
v15['entrees'].append({'cle':'D:11-09','titre':'La Fête de la Dédicace des églises','tome':15,'page':0,'corps':b})
ecrire('v01',v1); ecrire('v15',v15); ecrire('index',ix)
