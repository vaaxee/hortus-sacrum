import json,re,glob,collections,sys
MOT=re.compile(r"[^\W\d_]+['’]?")
LAT=re.compile(r"^[a-zæœ]*(?:[^oaA]um|ibus|orum|arum|æ|[^i]am|[a-z]{2}em|[a-z]{2}(?:atur|itur|etur|erunt|erit|isti|unt)|tibus|que nos)$|^(?:quod|quia|quam|sicut|enim|autem|nobis|vobis|sunt|omnes|omnia|domine|domini|domino|dominus|deus|deum|dei|sancti|sancto|hoc|hæc|illi|nunc|sed|atque|ipse|ejus|cujus|per|cum|ut|ex|ab|ad|jam|nec|non|quem|cui|eis|est)$",re.I)
FRA=re.compile(r"[éèêçàùâîô]|^(?:[ldjnsc]|qu|jusqu|lorsqu)['’]$|^(?:les|des|une|dans|pour|vous|nous|votre|notre|leur|leurs|aux|avec|mais|cette|ces|du|au|le|la|lui|elle|ils|dieu|seigneur|saint|sainte|sur|ses|tout|tous|toute|comme|sans|ont|afin|je|par|et les)$",re.I)
NEUTRE=re.compile(r"^(?:est|per|ad|album|maximum|minimum|parfum|Eum|non|la|sur|adam|abraham|puer)$",re.I)
def score(p,fen=300,ec=60):
    S=[];pv=None
    for m in MOT.finditer(p):
        w=m[0]; f=bool(FRA.search(w)); l='F' if f else 'L' if LAT.search(w) else None
        if NEUTRE.search(w): l=None
        if l:
            if pv and pv[1]!=l and m.start()-pv[0]<ec: S.append(m.start())
            pv=(m.start(),l)
    b=i=0
    for j in range(len(S)):
        while S[j]-S[i]>fen: i+=1
        b=max(b,j-i+1)
    return b
if __name__=='__main__':
    n0=int(sys.argv[1]); fin=[(t,e,x) for t,e,k,ti,x,s in json.load(open('final.json'))]; FK={f[:2] for f in fin}
    src={'orig':[(int(f[-7:-5]),e,x['corps']) for f in sorted(glob.glob('orig/v*.json')) for e,x in enumerate(json.load(open(f))['entrees']) if not x.get('source')],'final':fin}
    for nom in src:
        T=collections.Counter(); K=set()
        for t,e,x in src[nom]:
            for p in x.split('\n\n'):
                s=score(p)
                if s>=n0:
                    T[t]+=1; K.add((t,e))
                    if nom=='final' or (t,e) not in FK: print(nom,t,e,s,p[:230].replace('\n','⏎'))
        print(nom,len(K),len(K&FK),dict(T))
