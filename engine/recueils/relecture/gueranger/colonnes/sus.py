import json,re,sys
T=set(map(int,sys.argv[1:]))
R=re.compile(r"[■•~<>\\{}|\[\]^_=§£$€@#%©®°±]|(?<= )[*]\.|[a-zéè][A-ZÉ][a-z]|[a-zé]\d|\d[a-zé]{2}|[,;:.!?]{2}(?<!\.\.)|(?<=[a-zé])'(?= )|\"|(?<= )['’,.](?=\w)|[a-zé]!(?=[a-z])| [bcdefghjklmnpqrstuvwxz] (?=[a-zé])|(?m:^[a-zé]{1,2}$)|[a-zéè]- [a-zéè]|\n\n.{1,3}\n\n|[a-z]«|«[ ]?[,.;]|\?[a-z]|(?<=[a-z]) \d(?=[.,;: ])(?! ?[a-z]+ier)|\b[Il1]l?[«\"]")
for x in json.load(open('final.json')):
    if x[0] not in T: continue
    y=x[4].split('### Notes')[0]
    for m in R.finditer(y):
        q=m.start()
        if any(a-300<q<b+300 for _,a,b in x[5]): print(f"{x[0]} {x[1]}  {y[max(0,q-28):m.end()+22]!r}")
