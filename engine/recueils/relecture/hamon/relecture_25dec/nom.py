import json,re,sys
a=json.load(open(sys.argv[1]));E=json.load(open('h0.json'))['entrees']
for k,s in a.items():
    if k.endswith('corps'):
        h=re.findall(r'## (\w+)',s)
        if h not in(['Méditation','Premier','Second'],['Méditation','Premier','Second','Troisième'],['Méditation','Premier','Second','Troisième','Quatrième']): print(k,E[int(k.split('|')[0])]['cle'],E[int(k.split('|')[0])]['page_pdf'],h)
