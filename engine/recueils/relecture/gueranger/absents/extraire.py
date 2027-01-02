"""Textes de L'Année liturgique absents de l'app, repris des transcriptions (domgueranger.net, abbe-pivert.com).
Les pages sont enregistrées d'avance (une par fichier, noms de la colonne « fichier » de PLAN). Chaque texte a été comparé mot à mot à la lecture
automatique du volume imprimé (édition de 1911, archive.org, lanneliturgiquNNgu) ; les écarts réels, tranchés sur l'image, sont dans corrections.tsv.
La messe et les vêpres du Sacré-Cœur, que la transcription omet, sont recopiées des images (t. X, p. 548-561) : sacre_coeur_messe_vepres.txt.

Usage : python3 -I extraire.py <dossier des pages .html> <sortie.json>
        python3 -I extraire.py <dossier des pages .html> --depot <racine du dépôt>   (ajoute les textes en fin de tome)"""
import json, os, re, sys
from html.parser import HTMLParser

BLOCS = {'p','h1','h2','h3','h4','h5','h6','li','div','blockquote','td','tr'}
class Page(HTMLParser):
    def __init__(s):
        super().__init__(); s.o=[]; s.skip=0; s.cur=''; s.tag='p'
    def handle_starttag(s,t,a):
        if t in ('script','style','noscript'): s.skip+=1
        if t in BLOCS: s.fin(); s.tag=t
        if t=='br': s.cur+='\n'
    def handle_endtag(s,t):
        if t in ('script','style','noscript'): s.skip-=1
        if t in BLOCS: s.fin(); s.tag='p'
    def handle_data(s,d):
        if not s.skip: s.cur+=d.replace('\n',' ')
    def fin(s):
        x=s.cur.replace('\u00ad','').replace('\u200b','').replace('\u2011','-').replace('’',"'").replace('‘',"'").replace('–','-')
        x=re.sub(r'[ \t\xa0\u202f]+',' ',x); x=re.sub(r' *\n[ \n]*','\n',x).strip()
        if re.search(r'\w',x): s.o.append((s.tag,x))
        s.cur=''

def page(f):
    h=open(f,encoding='utf-8',errors='replace').read()
    m=re.search(r'<article.*?</article>',h,re.S) or re.search(r'class="entry-content.*',h,re.S)
    p=Page(); p.feed(m.group() if m else h); p.fin()
    return p.o

# ajouts de l'éditeur moderne, absents du livre
MODERNE=re.compile(r"^Introduction\nLes matines|^Haut de page$|Note de l'éditeur|^\[5\] Rappelons que Dom Guéranger|^Ce dimanche est le deuxième dimanche après la Pentecôte\. On le trouvera ici|^Une page de dom Guéranger")
CAP=re.compile(r'^[^a-zà-ÿ]{4,60}$')

def corps(ps):
    txt=[]; notes=[]
    for t,x in ps:
        if MODERNE.search(x): continue
        n=re.match(r'^\[(\d+)\]\s*(.+)$',x,re.S)
        if n: notes.append(f'{n[1]}. {n[2]}'); continue
        if t=='li' and x.endswith('[↩]'): notes.append(f"{len(notes)+1}. {x[:-3].rstrip(' ,')}"); continue
        if t=='li': continue
        seul=re.sub(r'\[\d+\]','',x)
        if t[0]=='h':
            a,_,b=seul.partition('\n'); txt.append('## '+a.strip())
            if b: txt.append(b.strip())
        elif CAP.match(seul.split('(')[0]) and len(seul)<60 and '\n' not in seul and not seul.startswith(('V','R/')): txt.append('## '+seul)
        else: txt.append(seul)
    s='\n\n'.join(txt)
    if notes: s+='\n\n### Notes\n\n'+'\n\n'.join(notes)
    return s

def tranche(ps, debut, fin=None):
    i=next(k for k,(t,x) in enumerate(ps) if t[0]=='h' and re.search(debut,x))
    j=next((k for k,(t,x) in enumerate(ps) if k>i and fin and t[0]=='h' and re.search(fin,x)),len(ps))
    return ps[i+1:j]

A='https://abbe-pivert.com/dom-gueranger-annee-liturgique/'
PLAN=[ # tome, clé, titre, fichier, url, début, fin
 (2,'D:12-25','Le saint jour de Noël','dg-noel','https://www.domgueranger.net/lannee-liturgique-temps-de-noel-i-le-saint-jour-de-noel/',None,None),
 *[(7,f'T:Pasc0-{n}',f'Le {j} de Pâques','semaine-de-paques',A+'semaine-de-paques/',f'^Le {j} de Pâques$',f) for n,j,f in [
   (1,'Lundi','^Le Mardi de'),(2,'Mardi','^Le Mercredi de'),(3,'Mercredi','^Le Jeudi de'),(4,'Jeudi','^Le Vendredi de'),(5,'Vendredi','^Le Samedi de'),(6,'Samedi','^Le Dimanche de')]],
 (7,'T:Pasc1-0','Le Dimanche de Quasimodo','semaine-de-paques',A+'semaine-de-paques/','^Le Dimanche de Quasimodo',None),
 *[(8,f'T:Pasc1-{n}',f'Le {j} de la deuxième semaine après Pâques','2e-semaine-apres-paques',A+'2e-semaine-apres-paques/',f'^{j}$',f) for n,j,f in [
   (1,'Lundi','^Mardi$'),(2,'Mardi','^Mercredi$'),(3,'Mercredi','^Jeudi$'),(4,'Jeudi','^Vendredi$'),(5,'Vendredi','^Samedi$'),(6,'Samedi','^Deuxième dimanche')]],
 (10,'T:Pent01-4','La Fête du Très Saint Sacrement','la-fete-dieu',A+'la-fete-dieu/',"^L'année liturgique",None),
 (10,'T:Pent01-5',"Le Vendredi dans l'octave du Saint-Sacrement",'loctave-de-la-fete-dieu',A+'loctave-de-la-fete-dieu/','^Le vendredi dans','^Le samedi dans'),
 (10,'T:Pent01-6',"Le Samedi dans l'octave du Saint-Sacrement",'loctave-de-la-fete-dieu',A+'loctave-de-la-fete-dieu/','^Le samedi dans','^Dimanche dans'),
 (10,'T:Pent02-0',"Le Dimanche dans l'octave du Saint-Sacrement",'2e-dimanche-apres-la-pentecote',A+'2e-dimanche-apres-la-pentecote/',"^L'Année liturgique",None),
 (10,'T:Pent02-1',"Le Lundi dans l'octave du Saint-Sacrement",'loctave-de-la-fete-dieu',A+'loctave-de-la-fete-dieu/','^Le lundi dans','^Le mardi dans'),
 (10,'T:Pent02-2',"Le Mardi dans l'octave du Saint-Sacrement",'loctave-de-la-fete-dieu',A+'loctave-de-la-fete-dieu/','^Le mardi dans','^Le mercredi dans'),
 (10,'T:Pent02-3',"Le Mercredi dans l'octave du Saint-Sacrement",'loctave-de-la-fete-dieu',A+'loctave-de-la-fete-dieu/','^Le mercredi dans','^Le jeudi octave'),
 (10,'T:Pent02-4','Le Jeudi, octave du Saint-Sacrement','loctave-de-la-fete-dieu',A+'loctave-de-la-fete-dieu/','^Le jeudi octave',None),
 (10,'T:Pent02-5','La Fête du Sacré-Cœur de Jésus','fete-du-sacre-coeur-de-jesus',A+'fete-du-sacre-coeur-de-jesus/',"^L'Année liturgique",None),
 (11,'T:Pent09-0','Le Neuvième Dimanche après la Pentecôte','9e-dimanche-apres-la-pentecote',A+'9e-dimanche-apres-la-pentecote/',"^Dom Guéranger",None),
]
ICI=os.path.dirname(os.path.abspath(__file__))
ROMAIN={1:'I',2:'II',3:'III',7:'VII',8:'VIII',9:'IX',11:'XI',12:'XII',13:'XIII',14:'XIV',15:'XV',16:'XVI',17:'XVII'}
PROPRES={'noël':'Noël','zacharie':'Zacharie','trois enfants':'trois Enfants','laudes':'Laudes','matines':'Matines','vêpres':'Vêpres','messe':'Messe'}

def intitule(t):
    """« LES PREMIÈRES VÊPRES DE NOËL. » → « Les premières Vêpres de Noël » (les capitales sont celles de la mise en page)."""
    a,par,b=t.partition('('); a=a.strip(' .'); a=re.sub(r'^LEÇON\. ','LEÇON ',a)
    rom=re.search(r' ([IVXLC]+)$',a); r=''
    if rom: a,r=a[:rom.start()],' '+rom[1]
    a=a.lower()
    for k,v in PROPRES.items(): a=re.sub(rf'\b{k}\b',v,a)
    a=a[0].upper()+a[1:]
    a=re.sub('^A ','À ',a).replace('Epitre','Épître').replace('Épïtre','Épître').replace('Secrete','Secrète').replace('Graces','Grâces').replace('graces','grâces')
    a=a.replace('Deuxieme','Deuxième').replace('Troisieme','Troisième')
    return a+r+(f' ({b.strip()}' if par else '')

def finir(L):
    table=[l.rstrip('\n').split('\t') for l in open(f'{ICI}/corrections.tsv',encoding='utf-8')][1:]
    for cle,a,b in table:
        e=next(x for x in L if x['cle']==cle)
        assert e['corps'].count(a)==1,(cle,a,e['corps'].count(a))
        e['corps']=e['corps'].replace(a,b)
    for e in L:
        c=re.sub(r'\b(\d+)ème\b(?! Séquence)',lambda m:ROMAIN[int(m[1])]+'e',e['corps'])
        c=c.replace('1ère Séquence','Première Séquence').replace('2ème Séquence','Deuxième Séquence')
        if e['cle']=='D:12-25':
            c=c.replace('Bethléem','Bethléhem')                                  # graphie du livre
            c=re.sub(r',? ?\b(?:page|p\.) \d+(?=[.,;) ])','',c)                  # renvois aux pages d'une autre édition
            c=re.sub(r'^## (.*)$',lambda m:'## '+intitule(m[1]) ,c,flags=re.M)
            c=c.removeprefix('## Le saint jour de Noël\n\n')
            for a,b in (('ANT.','Ant.'),('ANTIENNE DE Magnificat','Antienne de Magnificat'),('BENEDICTIO .','Benedictio.'),('BENEDICTIO.','Benedictio.'),
                        ('BENEDICTION.','Bénédiction.'),('BÉNÉDICTION.','Bénédiction.'),('EVANGELICA lectio','Evangelica lectio'),('ACCORDEZ-NOUS','Accordez-nous')):
                c=c.replace(a,b)
        if e['cle']=='T:Pent02-5':
            x=open(f'{ICI}/sacre_coeur_messe_vepres.txt',encoding='utf-8').read().strip()
            assert c.count('\n\n## Hymnes\n\n')==1
            h,r=c.split('\n\n## Hymnes\n\n'); intro,r=r.split('\n\n',1)          # l'hymne des vêpres passe avant la phrase sur les deux autres
            v,m=r.split('\n\nHymne de Matines\n\n'); v=v.removeprefix('Hymne des vêpres\n\n')
            k=x.index('Antienne de Magnificat.')
            c=f"{h}\n\n{x[:k]}Hymne\n\n{v}\n\n{x[k:]}\n\n{intro}\n\nHymne de Matines\n\n{m}"
        e['corps']=c
    return L

def depot(L,R):
    d=f'{R}/data/recueils/gueranger'; ix=json.load(open(f'{d}/index.json',encoding='utf-8'))
    for v in sorted({e['tome'] for e in L}):
        f=f'{d}/v{v:02d}.json'; brut=open(f,encoding='utf-8').read(); t=json.loads(brut)
        for e in (e for e in L if e['tome']==v):
            assert e['cle'] not in ix['index'],e['cle']
            ix['index'][e['cle']]=[[v,len(t['entrees'])]]; t['entrees'].append(e)
        json.dump(t,open(f,'w',encoding='utf-8'),ensure_ascii=False)
    json.dump(ix,open(f'{d}/index.json','w',encoding='utf-8'),ensure_ascii=False)

if __name__=='__main__':
    D=sys.argv[1]; L=[]
    for tome,cle,titre,f,url,d,fin in PLAN:
        ps=page(f'{D}/{f}.html'); ps=tranche(ps,d,fin) if d else ps
        L.append({'cle':cle,'titre':titre,'tome':tome,'page':0,'corps':corps(ps),'source':url})
    L=finir(L)
    if sys.argv[2]=='--depot': depot(L,sys.argv[3])
    else: json.dump(L,open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
    for e in L: print(e['tome'],e['cle'],len(e['corps']),e['corps'][:60].replace('\n','|'),'…',e['corps'][-60:].replace('\n','|'))
