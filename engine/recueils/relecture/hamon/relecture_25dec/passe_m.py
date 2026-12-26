import json,re
a=json.load(open('tout8.json'));E=json.load(open('h0.json'))['entrees'];req=json.load(open('sus.json'));fins=json.load(open('fins.json'))
ed={}  # key -> list (p,q,new,preuve)
def R(i,new,pr,rq=req):
    k,p,q=rq[i];ed.setdefault(k,[]).append((p,q,new,pr))
acc='image (salissure ou accent à demi imprimé)'
for i,n in {0:'décret',1:'être',2:'être',3:'être',23:'ténèbres',31:'revers',32:'être',33:'être',35:'traiter',46:'nature',58:'aimons-le',66:'grâces',68:'dû',69:'dû',71:'lâcheté',78:'Eucharistie',87:'durcie',96:'travaillât',102:'connaît',105:'recouvrée',109:'noces',115:'grâce',126:'Esprit-Saint',127:'consolé',133:'Bethléem',134:'Bethléem',168:'épître',169:'épître',171:'imite le bon',172:'nous enseigne',174:'a conçu',175:'a aspiré',176:"que c'est",177:'sur la ',178:'de la terre',179:'milieu des',180:'dans la ',181:'qui ne ',182:'torts ou',185:'comme sur',235:'gêne',289:'même',290:'même',291:'même',306:'plus sûr est'}.items(): R(i,n,acc)
bord='image (lettre perdue au bord de la ligne)'
for i,n in {7:'voulions',86:'heureuse',213:'dans',214:'dans',218:'mais',277:'ensuite',288:'jugés dignes',296:'les anges',307:'élans',311:"entrée aux",335:'les iniquités ',336:'ces grands'}.items(): R(i,n,bord)
im='image'
for i,n in {28:'et',29:'et',100:'magnifique',117:'gagner',114:'Et',186:"l'autre",189:'ma',191:'déplacer',192:'réc',193:'rép',194:'autels',195:'amasse',196:'enivre',197:'Angleterre',198:'apporteraient',199:'parleraient',200:'abord',201:'abaiss',203:'enlèvent',205:'son cheval',207:'content',208:'transformerait',209:'de',211:'âme chr',212:'la',215:'mot',216:'en vue',219:'fait',220:'libre',221:'le monde',222:'terre',253:'Psalmiste',255:'Calvaire',256:"l'imiter",257:"l'imitation",258:"l'imiter",268:"l'imiter",270:"l'imiter",272:"l'avoir",274:'infinie',275:'de cette',278:'saint François',279:'foi vous',280:'Vous m',281:'Notre',282:'nous',292:'ce don',293:'Alors il',294:'poussière',297:'sœurs',298:'voué à',299:'de plaies',300:'le chef',301:'à entrer',302:"s'écrie-t",308:'qui ne',313:'e c',314:'s d',315:'a p',316:'s v',317:'i l',318:'é d',319:'n h',320:'i-m',321:'s p',322:'e à',323:'les enf',324:'voulais le feu',329:'ferais-tu',330:'ferais-tu',332:'la sorte',333:'la volupté',337:'envoient le',340:'tiennent le',342:'ou les péchés',345:'il les aime',348:"l'œil",352:'de Marie',353:' le Saint'}.items(): R(i,n,im)
# ponctuation finale
P={0:'.',1:'.',4:'.',5:'.',8:'.',9:'.',11:' !',12:'.',13:'.',15:'.',16:'.',17:'.',18:'.',19:'.',20:'.',21:'.',22:'.',23:'.',24:'.',25:'.',27:'.',29:'.',30:' !',32:'.',33:' !',34:'.',35:'.',37:' ?',38:'.',39:'.',40:'.',41:'.',42:'.',43:'.',45:'.',46:'.',48:'.',50:'. »',51:'.',52:'.',53:'.',56:'.',57:'.',58:'.',60:'.',61:'.',62:'.',63:'.',64:' ?',65:' !',66:'.',67:' ?',68:'.',70:' !'}
for i,n in P.items():
    k,p,q=fins[i];m=re.compile(r'[ ,;.?—-]*').match(a[k],q)
    if a[k][q:m.end()]!=n: ed.setdefault(k,[]).append((q,m.end(),n,'image (ponctuation finale)'))
k,p,q=fins[59];ed.setdefault(k,[]).append((q,q,' forces.','image (mot perdu à la reprise)'))
def S(k,av,ap,pr=im,n=1):
    assert a[k].count(av)==n,(k,av,a[k].count(av))
    for m in re.finditer(re.escape(av),a[k]): ed.setdefault(k,[]).append((m.start(),m.end(),ap,pr))
S('314|corps',"qui n'celui-ci ou comme celui-là ; ma vie n'a rien de scandaleux ; « on","qui n'ont qu'une moitié de christianisme, et elle nous porte à nous dire : « Je ne suis pas comme celui-ci ou comme celui-là ; ma vie n'a rien de scandaleux ; on",'image (ligne perdue à la reprise)')
i=a['314|sommaire'].rstrip();ed.setdefault('314|sommaire',[]).append((len(i),len(a['314|sommaire'])," ce qu'ont été les saints ! Et notre bouquet spirituel sera la parole de David : Je m'abaisse et je m'abaisserai toujours davantage.",'image (lignes perdues à la reprise)'))
S('351|sommaire','corriger la résolution','corriger son caractère. — Nous prendrons ensuite la résolution','image (ligne perdue à la reprise)')
S('314|corps',"d'être exempt.","d'être exempts.",bord)
S('349|corps','parce qui c','parce que c')
S('50|corps','en : face','en face')
S('97|corps','fond du cour','fond du cœur');S('116|corps','du cour,','du cœur,');S('21|corps','Aux cours biens','Aux cœurs biens')
S('102|corps','ses veux','ses vœux');S('384|corps','des veux','des vœux');S('442|corps','mes veux','mes vœux');S('151|corps','sans meurs','sans mœurs')
S('417|corps','suffit de la vouloir','suffit de le vouloir','image (mot repris à la main sur la page)')
S('175|corps','son do père','son père');S('176|corps',"sur nous d'une mêmes","sur nous-mêmes")
S('77|corps','x',"x",n=a['77|corps'].count('x')) if 0 else None
S('316|corps','les home mes','les hommes') if 'les home mes' in a['316|corps'] else [S(k,'les home mes','les hommes') for k in a if 'les home mes' in a[k]]
[S(k,'con fiances','confiance') for k in a if 'con fiances' in a[k]]
S('387|corps','je vous de a mande','je vous demande')
S('378|corps','ci-dessus. —','ci-dessus.')
for k in a:
    if 'intérêt : du p' in a[k]: S(k,'les intérêt : du p','les intérêts du p')
    if 'er suite' in a[k]: S(k,'er suite','ensuite')
    if 'nous de amande' in a[k]: print('x')
    if 'aussi les on, espaces' in a[k]: S(k,'les on, espaces','les espaces')
    if 'une autre Es de se voix' in a[k]: S(k,'autre Es de se voix','autre voix')
    if 'je vous de a mande' in a[k]: pass
S('5|corps','grande joies,','grande joie,');S('15|corps','quand mêmes.','quand même.');S('83|corps','complétement oubliés ;','complétement oublié ;');S('320|sommaire','en vérités.','en vérité.')
S('358|sommaire','3° paisible —','3° paisible. —');S('308|sommaire','part et sa te cacher','part et va te cacher');S('103|corps','Je-vous ai donné','Je vous ai donné')
S('308|sommaire','bouquet spirituel à','bouquet spirituel.')
b=dict(a);tr=[]
for k,L in ed.items():
    L=sorted(set(L));s=a[k]
    for x,y in zip(L,L[1:]): assert x[1]<=y[0],(k,x,y)
    e=E[int(k.split('|')[0])];o='';c=0
    for p,q,n,pr in L:
        o+=s[c:p]+n;c=q
        if s[p:q]!=n: tr.append([e['cle'],k.split('|')[1],e['tome'],e['page_pdf'],s[max(0,p-25):p]+'['+s[p:q]+']'+s[q:q+15],s[p:q],n,pr])
    b[k]=o+s[c:]
assert 'je vous demande que tous' in b['387|corps']
for k in b:
    if ' ,' in b[k]: print('esp,',k)
b['154|corps']=b['153|corps'] if '154|corps' in b else None
if b['154|corps'] is None: del b['154|corps']
if '154|sommaire' in b: b['154|sommaire']=b['153|sommaire']
json.dump(b,open('tout9.json','w'),ensure_ascii=False);json.dump(tr,open('trace-m.json','w'),ensure_ascii=False)
import collections;print(len(tr),collections.Counter(x[7] for x in tr))
for x in tr: print(x[4].replace('\n','¶'),'=>',x[6][:60])
