import pickle,glob,re,collections,sys
import json
D=[(t,e,[(g[0],y[g[1]:g[2]]) for g in sg]) for t,e,c,ti,y,sg in json.load(open('final.json'))]
C=collections.Counter(); ex=collections.defaultdict(list); N=0
P={'tiret suivi espace':r"\w- \w+",'tiret fin par':r"\w-(?=\n|$)",'parasite':r"[^\w\s.,;:!?'’«»()\-*/—℣℟†&°\"]\S*",'court':r"(?:^|\n\n)(.{1,9})(?=\n\n)",'point minuscule':r"[a-zéèæœ]\. [a-zéèàæœ]+",'doublon':r"\b(\w{2,}),? \1\b",'lettres espacées':r"(?:\b\w ){3,}",'titre courant':r"(LE TEMPS|TEMPS PASCAL|PENTEC\S+|T\. II).{0,10}",'ponct double':r"[;:!?,.] ?[;:,.](?!\.)",'chiffre collé':r"[a-zé]\d|\d[a-zé]",'V/R dedans':r"(?<![\n ])[VR]/\.",'seule':r"(?<=[ \n])[b-df-hj-npq-xzA-HJ-NP-U](?=[ \n,])",'guill':r"\w- ?[«»]"}
for t_,e_,sg in D:
  k=(t_,e_)
  if 1:
    for pg,s in sg:
        N+=len(s.split())
        for n,p in P.items():
            for m in re.finditer(p,s): C[n]+=1; ex[n].append((k[0],k[1],pg,s[max(0,m.start()-40):m.end()+30].replace('\n','⏎')))
print(N,C); S=sys.argv[1:]
for n in ex:
    if S and n not in S: continue
    kk_=int(S[1]) if len(S)>1 else 9
    print('##',n); [print('  ',*e) for e in ex[n][::max(1,len(ex[n])//kk_)]]
