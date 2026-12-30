from ref import *
res={}; pg=set(); c=collections.Counter()
for n in map(int,sys.argv[1:]):
    sc=Scan(n);E=json.load(open(R0+f'v{n:02d}.json'))['entrees']
    for e,x in enumerate(E):
        et=etat(sc,e)
        if x.get('source') or not any(m>2 for *_,m in et): continue
        y,info,ote=refaire(sc,e,x['corps'])
        d=sac(x['corps']); d.subtract(sac(y)); d.subtract(sac(''.join(w for _,w in ote)))
        res[(n,e)]=(x['cle'],x['titre'],bool(x.get('source')),info,ote,y,list(jour),list(MAL),list(RESTE))
        c['lectures']+=1;c['src' if x.get('source') else 'ocr']+=1; c['passages']+=len(info); c['otes']+=len(ote)
        for *_,rs,s in info:
            for p,q,m in rs: pg|={(n,i) for i in range(p,q+1)}
pickle.dump((res,pg),open(D+'/res_%s.pkl'%'_'.join(sys.argv[1:]),'wb')); print(c,len(pg))
print(collections.Counter(j[0] for v in res.values() for j in v[6]))
print('abîmées',sum(len(v[7]) for v in res.values()))
print('mots',sum(len(s.split()) for v in res.values() for *_,s in v[3]),'inconnus',sum(len(v[8]) for v in res.values()))
import regles; print('LIG',len(regles.JOUR),regles.JOUR[::9])
import ref; print('GEO',dict(ref.CPT))

print('PERDUS',len(ref.PERD),ref.PERD[::12])

import geom
print('DES',len(geom.DES)); pickle.dump(geom.DES,open('des_'+'_'.join(sys.argv[1:])+'.pkl','wb'))
pickle.dump(ref.HOTE,open('hote_'+'_'.join(sys.argv[1:])+'.pkl','wb'))
print('JOINT',ref.JOINT)
pickle.dump(ref.HORS,open('hors_'+'_'.join(sys.argv[1:])+'.pkl','wb'))

print('DOUBLE',len(ref.DOUBLE)); [print('  ',*x) for x in ref.DOUBLE]

pickle.dump(ref.BLOCS,open('blocs_'+'_'.join(sys.argv[1:])+'.pkl','wb'))

pickle.dump(ref.pose.VUS,open('pose_'+'_'.join(sys.argv[1:])+'.pkl','wb'))

print('INS non posées',len(ref.pose.INSV),ref.pose.INSV[:5])

pickle.dump(ref.pose.JM,open('jm_'+'_'.join(sys.argv[1:])+'.pkl','wb')); print('JM',collections.Counter(x[1] for x in ref.pose.JM))

print('PV',len(ref.pose.PV),ref.pose.PV[:6])
