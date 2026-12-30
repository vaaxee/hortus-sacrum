"""lat.py : anomalies dans les alinéas latins et leurs voisins (hors ### Notes)"""
import json,re,sys
L=re.compile(r"\b(et|in|est|qui|quæ|cum|non|ad|ut|per|tuæ?|nos|ejus|sunt|Deus|Domine|Dominum|quæsumus|ex|sed|nobis)\b")
F_=re.compile(r"\b(le|la|les|de|du|des|est|que|une?|vous|nous|dans|qui|pour)\b")
n=0
for x in json.load(open('final.json')):
    if len(sys.argv)>1 and x[0]!=int(sys.argv[1]): continue
    y=x[4].split('### Notes')[0]; P=y.split('\n\n'); la=[len(L.findall(p))>=2 and len(L.findall(p))>len(F_.findall(p)) for p in P]
    for i,p in enumerate(P):
        if not any(la[max(0,i-1):i+2]): continue
        if re.match(r"\d\. ",p): continue
        a=[]
        for r,nom in ((r"[\\^|<>{}~_■•«»]{2,}|[\\^|<>{}~_■•$£§°=]",'signe'),(r"[A-Za-zé]\d|\d[A-Za-z](?<!\de)",'chiffre'),(r"^(?!br\.)[a-zæéèà]",'minuscule'),(r"[a-zéèæœ]- ",'tiret'),(r" [,.] | [!?;:] ?[,.;:]",'ponct'),(r"\b(?!V/|R/)[b-df-hj-km-np-rt-xz]\b(?!['’.])",'lettre'),(r"[a-z][A-Z]",'casse'),(r"(?m)[a-zæéè]\n*$",'fin')):
            for m in re.finditer(r,p): a.append((nom,m.start()))
        for nom,q in a[:3]: n+=1; print(x[0],x[1],nom,'|',p[max(0,q-45):q+45].replace('\n','⏎'))
print(n)
