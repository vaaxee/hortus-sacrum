import json,re
o=[]
def S(v,k,p,r,a):
    f=f'essai/v{v:02d}.json';J=json.load(open(f))
    for e in J['entrees']:
        if re.fullmatch(k,e['cle']):
            m=re.search(p,e['corps'],re.S)
            if not m: continue
            e['corps']=e['corps'][:m.start()]+m.expand(r)+e['corps'][m.end():]
            print(v,e['cle'],'ok',repr(e['corps'][max(0,m.start()-30):m.start()+len(r)+30])[:260])
            open(f'manocr_{v}.tsv','a').write('\t'.join((str(v),e['cle'],re.sub(r'\s+',' ',m.group())[:120],re.sub(r'\s+',' ',a),'image','ligne sautée ou brouillée par la numérisation, relue sur la page',re.sub(r'\s+',' ',e['corps'][max(0,m.start()-28):m.start()])+'⟦⟧'))+'\n')
            json.dump(J,open(f,'w'),ensure_ascii=False); return
    print('RATÉ',v,k,p[:40])
P="""Henri crut devoir se contenir quelque temps, en face d'un pape dont il connaissait la droiture ; mais la digue céda enfin sous l'impétuosité du torrent, et l'adversaire du pouvoir spirituel se révéla tout entier. La vente des évêchés et des abbayes recommença au profit de César. Grégoire frappa d'excommunication les simoniaques, et Henri, bravant avec audace les censures de l'Eglise, persista à maintenir sur leurs sièges des hommes résolus à le suivre dans tous ses excès. Grégoire adressa au prince un solennel avertissement, lui enjoignant de rompre avec ces excommuniés, sous peine de voir arriver sur lui-même les foudres de l'Eglise. Henri, qui avait jeté le masque, se promettait de ne tenir aucun compte des menaces du Pontife, lorsque tout à coup la révolte de la Saxe, dont plusieurs des électeurs de l'Empire embrassaient la cause, vient l'inquiéter pour sa couronne. Il sent qu'une rupture avec l'Eglise peut, dans un tel moment, lui devenir fatale. On le voit alors s'adresser en suppliant à Grégoire, solliciter l'absolution, et abjurer sa conduite passée entre les mains de deux légats envoyés en Allemagne par le Pontife. Mais à peine ce monarque félon a-t-il triomphé pour un moment de la révolte saxonne, qu'il recommence la guerre contre l'Eglise. Il ose dans une assemblée d'évêques, dignes de lui, proclamer la déposition de Grégoire. Bientôt l'Italie le voit arriver à la tête de ses troupes, et sa venue donne à une foule de prélats le signal de la révolte contre un pape disposé à ne pas souffrir l'ignominie de leur vie.\n\nC'est alors que Grégoire, dépositaire"""
if __name__=='__main__':
    S(9,'D:05-25',r"Henri crut devoir se contenir.*?C'est alors que Grégoire, dépositaire",P,P)
    S(9,'D:05-24',r"(rage infernale, il)\s.{0,80}?(et dans l'humanité)",r"\1 poursuit l'image de votre divin fils dans l'homme \2","poursuit l'image de votre divin fils dans l'homme")
    S(8,'D:04-24',r"(de saint Fid[èé]le)\s*;?\s+(d[ée]g[ée]n[èé]re pas)",r"\1 ; nous y verrons que l'Eglise ne \2","nous y verrons que l'Eglise ne")
    S(10,'T:Pent01-0',r"per quera quodcumque completur",r"per quem quodcumque fuit, vel erit, vel est, completur","quem quodcumque fuit, vel erit, vel est,")
    S(11,'T:Pent08-0',r"(autour de l'autel ;) \S+\s+iFs la (repoussent)",r"\1 bâtonnant, égorgeant, foulant aux pieds mourants et morts, ils la \2","bâtonnant, égorgeant, foulant aux pieds mourants et morts, ils la")
    S(11,'T:Pent23-0',r"(quand je dis à) (l'autre)",r"\1 l'un : Va là, il y va ; et à \2","l'un : Va là, il y va ; et à")
    S(11,'T:Pent08-0',r"(cinquante\. Ensuite il)\s+(combien devez-vous)",r"\1 dit à un autre : Et vous, \2","dit à un autre : Et vous,")
    S(11,'T:Pent08-0',r"(Les Galiléens, profitant)\s+\S*\s*(d[ée]guisés)",r"\1 de l'ouverture des portes aux pèlerins, s'introduisent \2","de l'ouverture des portes aux pèlerins, s'introduisent")
    S(14,'D:09-11',r"en attenaussi monter",r"en attendant de nous faire nous aussi monter","attendant de nous faire nous aussi")
