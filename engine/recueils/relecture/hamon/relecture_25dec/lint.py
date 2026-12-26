"""lint.py <fichier> <tome> : anomalies restantes du texte assemblé"""
import json,re,sys,collections
from ops_util import connu as _c
import pickle
t=sys.argv[2]; a=json.load(open(sys.argv[1]));E=json.load(open('h0.json'))['entrees']
V=[collections.Counter(x[0].lower() for x in pickle.load(open(f'flux-{t}-{q}.pkl','rb'))[0]) for q in 'ab']
P=[('sig',r"[>|*<}{®©•&$%=+_~^@\\\"“”\[\]#](?<!#)"),('ponct',r"[,;:.!?] ?[,;:.!?](?<!\.\.)|[,;:] ?»|\.\.(?!\.)(?<!\.\.\.)"),('min',r"(?<!\.)\. [a-zà-ÿ]"),('tiret',r"\w ?-+ \w|\w -\w| - |-—|\w—|—\w"),('chif',r"(?<![\dIVXLC,] )(?<!\d)\d+(?!\d)(?!°)"),('deg',r"(?<!\d)°|° ?°|[0-9]{2}°|4°"),('seul',r"(?<![\w'’])[b-xzB-NP-Z](?![\w'’.])"),('ligat',r"\b[Cc](?:our|oeur)s?\b|\boe|\bail\b|veux? de\b.{0}(?!x)"),('apos',r"\w' | '|'[ ,.;]"),('non',r"[^\x20-\x7eÀ-ÿœŒ«»—…’°\nŸ]"),('titre',r"[A-ZÉÈÊ]{4,}"),('esp',r"[a-z][A-ZÉ]"),('maj',r", [A-ZÉ][a-zé]+")]
n=collections.Counter();L=[]
seen=collections.Counter()
for k,s in a.items():
    i=int(k.split('|')[0])
    for m in re.finditer(r"[A-Za-zÀ-ÖØ-öø-ÿœŒæÆ]+",s):
        w=m.group().lower()
        if len(w)>1 and not _c(w) and min(V[0][w],V[1][w])<2: L.append((k,'mot',m.start(),m.end()))
    for q,p in P:
        for m in re.finditer(p,s):
            if q=='sig' and re.match('#',m.group()) : continue
            L.append((k,q,m.start(),m.end()))
L.sort(key=lambda x:(int(x[0].split('|')[0]),x[0],x[2]))
f=sys.argv[3].split(',') if len(sys.argv)>3 else None
for k,q,p,e in L:
    n[q]+=1
    if f is None or q in f: 
        s=a[k]; print(E[int(k.split('|')[0])]['cle'],k.split('|')[1][0],q,'|',s[max(0,p-24):p].replace('\n','¶')+'⟦'+s[p:e]+'⟧'+s[e:e+22].replace('\n','¶'))
print(n)
