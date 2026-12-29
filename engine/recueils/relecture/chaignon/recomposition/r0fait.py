"""r0fait.py : assemble les méditations I-XXVIII (m1.txt transcrit à la main, r7, r8) dans r0.json"""
import json,re
AV="""L’Avent est un temps de prière et de pénitence, établi par l’Église pour préparer ses enfants à célébrer dignement le mystère de la naissance de Jésus-Christ. Ce que le Carême est à Pâques, ce que furent à la venue du Messie les quatre mille ans de l’ancien monde, les quatre semaines de l’Avent le sont à la fête de Noël.

Trois avénements du Fils de Dieu préoccupent l’Eglise en ce saint temps, et doivent attirer notre attention. « Dans le premier, » dit saint Bernard, « Jésus est venu en notre chair et s’est revêtu de nos infirmités ; dans le second, il vient en esprit et en vertu ; dans le troisième, il viendra en gloire et en majesté ! » Pierre de Blois ajoute : « le premier fut humble et caché, le second est mystérieux et plein d’amour, le troisième sera éclatant et terrible pour les pécheurs. »

La méditation, et en général les exercices de piété pendant l’Avent, « doivent porter principalement sur la destruction des obstacles qui s’opposent dans nos cœurs à l’entrée et au règne de Jésus-Christ. L’amour des sens, la cupidité, l’orgueil... doivent être vaincus en nous pour que notre préparation soit suffisante. » Il est très-utile de contempler le Fils de Dieu caché au sein de Marie, nous donnant dans cet état d’abaissement les leçons les plus énergiques de dévouement à la gloire de son Père, d’obéissance aux décrets divins, d’humilité... et aussi le plus éclatant témoignage de son amour pour nous. On déduira facilement de cette considération les motifs et les affections qui nous porteront à briser nos chaînes. Mais si elle ne produisait pas assez d’impression, il serait nécessaire de se représenter Jésus-Christ comme juge, dans tout l’éclat terrible de sa majesté et dans toute la rigueur de ses inévitables vengeances. »"""
NAV=['De Advent. serm. 5.','Dom Guéranger.','Ibid.']
R={}
for b in open('m1.txt').read().split('@@@ ')[1:]:
    L=[x.strip() for x in b.split('\n') if x.strip()];R[L[0]]=dict(num='',titre=L[1],corps='\n\n'.join(L[2:]))
c,n=R['278']['corps'].split('### Notes\n\n');n=[re.sub(r'^\d+\. ','',x) for x in n.split('\n\n')]
R['278']['corps']=AV+'\n\n'+c+'### Notes\n\n'+'\n\n'.join(f'{i}. {x}' for i,x in enumerate(NAV+n,1))
for f in (7,8): R.update(json.load(open(f'r{f}.json')))
c=R['408']['corps'];i=c.index('#° Num. 46');j=c.index('il grand bien.');c=c[:i]+c[j+3:]
c=c.replace('\n\n4° Xavier','\n\n3° Xavier',1);R['408']['corps']=c
R['441']['corps']=R['441']['corps'].replace('quem diligebat Jésus.\n\n','',1)
for e in R.values(): e['corps']=e['corps'].replace('l’immaculée','l’Immaculée')
assert len(R)==28
import os
for f in ('n0.txt',):   # corrections du second regard : « ==ancien<TAB>nouveau »
    for l in (open(f).read().split('\n') if os.path.exists(f) else []):
        if not l.startswith('=='): continue
        a,b=[x.replace('¶','\n') for x in l[2:].split('\t')[:2]];h=[(k,z) for k in R for z in('titre','corps') if a in R[k][z]]
        if len(h)!=1 or R[h[0][0]][h[0][1]].count(a)!=1: print('!!',len(h),a);continue
        k,z=h[0];R[k][z]=R[k][z].replace(a,b)
json.dump({k:R[k] for k in sorted(R,key=int)},open('r0.json','w'),ensure_ascii=False,indent=1)
