"""motif.py LOT… : dernières coquilles de machine cherchées par motif dans rLOT.json"""
import json,re,sys
for q in sys.argv[1:]:
    for k,v in json.load(open(f'r{q}.json')).items():
        b=v['corps'].split('### Notes')[0]
        for m in re.finditer(r'[a-zà-ÿ][A-ZÉ]|(?<![\d. ])\b1[1l]\b|(?<=\s)[^\W\daàyôOAYIVLXôÔ](?=\s)|(?<!\.)\.,|,\.(?!\.)|\.\. \.|(?<!#)#(?!#)|⟧|¦|[a-zé] \d [?!;,»]|— —|, ;|; ,|[?!]\s*;|\b(\w{2,}) \1\b|[a-z]\. [a-zà-ÿ]{2}|,,| - ',b):
            if m[1] in('nous','vous'): continue
            print(q,k,c:=b[max(0,m.start()-35):m.end()+25].replace('\n','¶'))
        if b.count('«')!=b.count('»'): print(q,k,'GUIL',b.count('«'),b.count('»'))
