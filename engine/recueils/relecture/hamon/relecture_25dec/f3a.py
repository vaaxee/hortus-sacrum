import json
Z={z['n']:z for z in json.load(open('sv3.json'))}; a=json.load(open('e3.json')); tr=[]
V=dict(x.split('=') for x in '''1=plaît|5=tout|6=que je|7+=sérieuse|8=il|9=y perdre|14=le|15=ou|16=dîme|17=sera|18=sera|19=intérieur|21=que je|23=toute|24=dû|31=cette|32=et|33-=nous-mêmes|34=tout|36=dussiez-vous|37=plaît|38=toujours|40=pour|41=font|42=pitié|43=orgueil|44=connaît|45=approché|47=abîme|48=que je|49+=exposer|51=abîmé|52=avec aucune|53=de la|56=que|60=complaît|61+=tomberons|64=tous|66=toute|67=ne|69=seul moyen|70=cette|71=nous|73=quittera|75=mort|77=molle|78=le|80=plaît|81+=table|82=cette|83=plaît|84=étrangères|85=il|86-=aspirations|87-=sentiements|88=important|89=nous|90=cette|91=abîmé|92=tellement|93=elles|94=tout|95=surabonde|98=abîmes|99=ciel|100=complaisance|102+=incomparable|103-=n'avons|104=aimable|105=tout|106=plaît|107=ne|108=béni|109=déplaît|112=monstruosité|113=abîmée|114=douce|115+=profiter|117=abîmons|118=ai étendu|120=que je|121=connaître|122=tous|123-=négligerait|124=roi|125=maître|127=cette|130=Jésus|131=ordinaires|135=rien|136=gracieuses|139=ne|140+=circonspection|142=défère|143-=trouvons|144=toujours|145=inférieur|148=vertu|149=que je|150+=dissipent|152=sera|155=aveuglement|156=abîmes|157=bonheur ici|159=souffrent|165=de|167=déplaît|168+=ressuscitée|169+=apprendre|170=sens|171=au|172=docteur|173=aimée|174+=accueillir|175=lutter|176=Il|178=abîme|182+=lâcher|186=cette|188=spirituel|193=seul|194=âmes|196=ciel|197=de|198+=génuflexion|200=lumière|201=força|202+=atteste|203=ne s|204=nous|205-=maîtres|206=assemblée|68-=maîtres'''.split('|'))
import re
W=[]
for k,v in V.items():
    n=int(re.match(r'\d+',k)[0]);z=Z[n];s=a[z['k']];p,q=z['p'],z['q']
    if k[-1]=='+': q=re.compile(r"[\s\-]*[^\W\d_]+").match(s,q).end()
    if k[-1]=='-': p=[m.start() for m in re.finditer(r"[^\W\d_]+(?:'[^\W\d_]+)?",s[:p])][-1]
    if k=='203': q+=1 if s[q-1:q+1]=="s'" else 0; 
    W.append((z['k'],p,q,v,z))
W.sort(key=lambda w:(w[0],-w[1]))
for k,p,q,v,z in W:
    s=a[k];w=s[p:q]
    if z['n']==203: w=s[p:p+3];q=p+3
    print(z['n'],repr(s[p-12:p]+'['+w+'→'+v+']'+s[q:q+10]))
    a[k]=s[:p]+v+s[q:];tr.append((z['cle'],k.split('|')[1],3,z['page'],s[max(0,p-25):q+15],w,v,'image'))
M=[('3-X',"qui seront enmencement du monde","qui seront enceintes ou nourrices en ce temps-là ! Priez que votre fuite n'arrive point durant l'hiver ni au jour du sabbat : car l'affliction terrible qui arrivera pour lors sera telle qu'il n'y en aura point eu de pareille depuis le commencement du monde"),
('',"médi'ation","méditation"),('',"XVII, ll","XVII, 11"),('',"la résolu-tion","la résolution"),('',"comme ci-dessi : s.","comme ci-dessus."),('',"le yu'en dira-t-on","le qu'en dira-t-on"),('',"procédés et des paro'es","procédés et des paroles"),('',"part, a'ure foi","part, d'une foi"),('',"f'out chrétien","Tout chrétien"),('',"fausseté de fa sagesse","fausseté de la sagesse"),('',"une éléva- ; tion de","une élévation de"),('',"a l'ex cueillis l'","a recueillis l'"),('',"implaca- 4 bles","implacables"),('',"guéri son de son fils","guérison de son fils"),('',"s de main : 1° les grands biens qu'elle","s demain : 1° les grands biens qu'elle"),('',"retardements de la grâre","retardements de la grâre")]
E=json.load(open('h0.json'))['entrees']
for _,x,y in M:
    ks=[k for k in a if x in a[k]]
    if len(ks)!=1: print('??',x,ks);continue
    a[ks[0]]=a[ks[0]].replace(x,y)
    if x!=y: tr.append((E[int(ks[0].split('|')[0])]['cle'],ks[0].split('|')[1],3,'',x,x,y,'image'))
json.dump(a,open('g3.json','w'),ensure_ascii=False,indent=0);json.dump(tr,open('trace-g3.json','w'),ensure_ascii=False);print(len(tr))
