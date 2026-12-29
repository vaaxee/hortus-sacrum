"""ecrire.py : porte les méditations recomposées (r0-r6.json) dans data/recueils/chaignon.json.
En place par numéro ; les méditations sans entrée propre s'ajoutent à la fin."""
import json,re,os,sys
R=os.environ.get('RACINE','/home/user/hortus-sacrum');D=R+'/data/recueils/chaignon.json'
def rom(n):
    o=''
    for v,s in ((100,'C'),(90,'XC'),(50,'L'),(40,'XL'),(10,'X'),(9,'IX'),(5,'V'),(4,'IV'),(1,'I')):
        while n>=v:o+=s;n-=v
    return o
NUM={1:range(29,45),2:range(45,62),3:range(62,79),4:[n for n in range(79,99) if n not in(93,96)],
     5:[99,100,101,105,106,108,109,110,111,112,113,114,115,116,117,118,119,120],6:range(121,134)}
if os.path.exists('r0.json'): NUM[0]=range(1,29)
REF={94:("7e dimanche après la Pentecôte. — Qui facit voluntatem Patris mei, qui in cœlis est, ipse intrabit in regnum cœlorum. — Conformité à la volonté de Dieu : ce que l’âme y trouve",'(T. II, p. 236.)',335),
96:("9e dimanche après la Pentecôte. — Les larmes de Jésus-Christ",'(T. III, p. 22.)',342),
98:("11e dimanche après la Pentecôte. — Bene omnia fecit. Faire bien tout ce que l’on fait",'(T. II, p. 89.)',349),
101:("14e dimanche après la Pentecôte. — Le bon chrétien honore la Providence",'(T. II, p. 55.)',362),
102:("15e dimanche après la Pentecôte. — La mort",'(T. I, p. 231.)',363),
103:("16e dimanche après la Pentecôte. — L’humilité",'(T. II, p. 13.)',363),
104:("17e dimanche après la Pentecôte. — L’amour de Dieu",'(T. II, p. 244.)',363),
105:("18e dimanche après la Pentecôte. — Tiédeur",'(T. I, p. 218.)',363),
107:("20e dimanche après la Pentecôte. — Puissance de la foi",'(T. I, p. 384.)',369),
111:("24e dimanche après la Pentecôte. — Jugement universel",'(T. I, p. 287.)',385),
116:("29 juin. — Saint Pierre. Sa conversion",'(T. I, p. 340.)',413)}
SANS=(91,93)  # renvois sans entrée : le recueil n'en avait pas, rien à lire
M={}
for lot,ns in NUM.items():
    r=json.load(open(f'r{lot}.json'));ks=sorted(r,key=int);assert len(ks)==len(ns),(lot,len(ks),len(ns))
    tome,dec=(2,22) if lot in(0,1) else (3,24)
    for k,n in zip(ks,ns):
        if n in REF or n in SANS: continue
        c=r[k]['corps']
        if n==29: c=open('careme.txt').read().strip()+'\n\n'+c  # introduction de la section (t. II, p. 444-445)
        if n==119: c=c.replace('des pauvres. (Job. 29. 16.)\n\n','',1)
        if n==133:
            c=c.replace('(suite.)\n\n','',1);i=c.index('PRIÈRES Recommandées');c=c[:i]+c[c.index('### Notes'):]
        M[n]=(r[k]['titre'],c.strip(),tome,int(k)-dec)
for n,(t,c,p) in REF.items(): M[n]=(t,f'{t}. {c}',3,p-24)
MANQ={13,17,19,58,68,84,89,91,92,93,115,129,131}
RANG=dict(zip(range(96,216),[n for n in range(1,134) if n not in MANQ]))
d=json.load(open(D));E=d['entrees'];vus=set()
for i,e in enumerate(E):
    if i<96 or e['numero']=='' : continue
    n=RANG.get(i) or next(k for k in M if rom(k)==e['numero'])
    if i in RANG and rom(n)!=e['numero'] and '--ecrire' not in sys.argv: print('chiffre',i,e['numero'],'→',rom(n))
    if n in M: e['titre'],e['corps'],_,e['page']=M[n];e['numero']=rom(n);vus.add(n)
    elif i>=121 or 0 in NUM: print('sans texte',i,e['numero'])
L=max(int(e['cle'][2:]) for e in E if e['cle'].startswith('L:'))
for n in sorted(set(M)-vus):
    L+=1;t,c,tome,p=M[n];E.append(dict(cle=f'L:{L}',titre=t,numero=rom(n),partie='liturgie',tome=tome,page=p,corps=c));print('ajout',L,rom(n),t)
if '--ecrire' in sys.argv:
    brut=open(D).read();ind=len(brut.split('\n')[1])-len(brut.split('\n')[1].lstrip()) if '\n' in brut.strip() else None
    s=json.dumps(d,ensure_ascii=False,indent=ind) if ind else json.dumps(d,ensure_ascii=False)
    s=s.replace('",\n "provenance_interne"','", "provenance_interne"')
    open(D,'w').write(s+('\n' if brut.endswith('\n') else ''))
print(len(E),len(M))
