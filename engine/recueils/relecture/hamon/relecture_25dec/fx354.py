import json,re
g=json.load(open('b3g.json'))['353|corps']; a=json.load(open('b3f.json')); s=g[g.index('SEIZIÈME SAMEDI'):]
som=s[s.index('Nous méd'):s.index(' MÉDITATION POUR')]; c='## Méditation pour le matin\n\n'+s[s.index('Adorons'):]
def r(t,*P):
    for x,y in P:
        assert t.count(x)==1,(x,t.count(x)); t=t.replace(x,y)
    return t
som=r(som,('moins. Nous','moins. — Nous'),('pour, voir','pour voir'))
c=r(c,('PREMIER POINT.','## Premier point'),("contradic-'tion",'contradiction'),('[ls','Ils'),('notre, histoire','notre histoire'),('fantômes ? ;','fantômes ?'),('in sinue','insinue'),('perdus. Mais','perdus. — Mais'),("qu'ons'étudie","qu'on s'étudie"),('Comment done','Comment donc'),('Asseyez-vous À','Asseyez-vous à'))
b=json.load(open('b3f.json')); o={}
for k,v in b.items():
    o[k]=v
    if k=='353|corps': o['354|sommaire']=som;o['354|corps']=c
json.dump(o,open('b3h.json','w'),ensure_ascii=False,indent=0)
