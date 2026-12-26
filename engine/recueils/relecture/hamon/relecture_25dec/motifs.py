import json,re,collections
a=json.load(open('tout3.json'));voc=collections.Counter(w.lower() for s in a.values() for w in re.findall(r"[^\W\d_]+",s))
prop={w for w,c in collections.Counter(w for s in a.values() for w in re.findall(r"(?<![.!?:»«¶\n] )(?<!\n)(?<!— )\b[A-ZÉÈÊÀÂÎÔ]\w+",s)).items()}
bi=collections.Counter((x.lower(),y.lower()) for s in a.values() for x,y in re.findall(r"(?=(?<![\w'’-])([^\W\d_]+) ([^\W\d_]+)\b)",s))
req=[]
def add(k,p,q,c): req.append((k,p,q,c))
P=[(r"Jésus Christ|Notre Seigneur|Saint Esprit(?! )","trait"),(r"[a-zéè]-[A-Z](?!hrist|sprit|ean|aul|arie)(?<!t-J)","maj"),(r"[^\W\d_][.;:!?][^\W\d_]","colle"),(r"\b(?:nous|vous|qui|l'on|on|il|elle|Dieu|Jésus-Christ|Marie|y|en|Seigneur|sainte) à \w+[éiu](?:e?s?)\b","à part"),(r"\ba \w+(?:er|ir)\b","a inf"),
(r", (?:Il|Elle|Nous|Vous|Rien|Le|La|Les|Un|Une|Ce|Cette|C'est|Que|Quel\w*|Qui|Pour|Mais|Et|De|En|On|Si|Je|Son|Sa|Ses|Tout|Notre|Par|Dans|A|Quand|Prions|Remercions|Avons|Est|Examinons|Ainsi|Donc)\b",'virg'),
(r"(?<!\d)(?<!\b[A-Z])(?<!\bS)(?<!\bM)\. [a-zéàêô]\w*",'pt-min'),(r"[^\W\d_]{2,}(?<!-t)- [^\W\d_]| -[^\W\d_]",'tiret'),(r"\w \w'\w(?<! [ldnsmtjcq]'\w)",'apos'),(r"[,;:.!?] ?[,;:]|\( | \)|«\s*»|[.]{2}(?!\.)(?<!\.\.\.)",'ponct'),(r"\b(?:ct|cl|ii|iI|lI|vn|un un|le le|la la|les les|dc|cc|qn'|nc)\b",'frag')]
for k,s in a.items():
    for r,c in P:
        for m in re.finditer(r,s): add(k,m.start(),m.end(),c)
    for m in re.finditer(r"(?=(?<![\w'’-])([^\W\d_]+) ([^\W\d_]+)\b)",s):
        x,y=m.group(1).lower(),m.group(2).lower()
        if voc[x+y]>=2 and bi[x,y]<=2 and (voc[x]<6 or voc[y]<6 or len(x)==1 and x not in 'àayôo'): add(k,m.start(),m.start()+len(x)+len(y)+1,'coupe')
C=collections.defaultdict(list)
for r in req: C[r[3]].append(r)
for c,L in C.items():
    print('##',c,len(L))
    if len(L)<130: print(' ~ '.join(f"{a[k][max(0,p-14):p]}[{a[k][p:q]}]{a[k][q:q+9]}".replace('\n','¶') for k,p,q,_ in L))
json.dump(req,open('motifs.json','w'))
