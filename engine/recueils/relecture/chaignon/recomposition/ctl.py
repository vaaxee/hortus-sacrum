
import json,re,sys,subprocess
from rb import LX
lat=set(open('/dev/null').read().split())
o=json.load(open(sys.argv[1]+'.json'));allw={}
for p,x in o.items():
    c=x['corps'].split('### Notes')[0]
    for m in re.finditer(r"[^\W\d_]+",c):
        w=m[0]
        if max(LX[w],LX[w.lower()])<6: allw.setdefault(w,[]).append((p,c[max(0,m.start()-22):m.end()+14].replace('\n','¶')))
bad=set(subprocess.run(['hunspell','-d','fr','-l'],input='\n'.join(allw),text=True,capture_output=True).stdout.split())
P={}
for w in allw:
    if w in bad or any(b in w and len(b)>=2 for b in bad): 
        for p,z in allw[w][:2]: P.setdefault(p,[]).append(z)
for p,x in o.items():
    c=x['corps'].split('### Notes')[0]
    k=len(re.findall(r'(?m)^I[IeV]*[er]*( et I+e)? P\.',c));s=len(re.findall(r'(?m)^## ',c));Q=P.setdefault(p,[])
    Q.insert(0,f'[points {k}/{s}]' if k!=s else '')
    for m in re.finditer(r"[^\w\s.,;:!?«»’()\-—°¶œŒ]|\s[.,)]|(?<!Ep)(?<!Cor)(?<!\.)\. [a-zà-ÿ]|[\wà-ÿ,;-]\n\n(?!#)|(?<=[\w:,;])\n\n(?=###)|\d(?!\d*°)|[a-z][A-Z]|’ |\n\n(?!#)[a-zà-ÿ,.;:]|[.,]\w|- |\bdés\b|\blés\b|\b[Ll]e quel|\b(?:ie|mème|Ie|ct|cl)\b|[!?] [!?]|\bà (?:été|eu|fait|dit|donné|voulu|pu|reçu)\b|\ba (?:Dieu|Jésus|vous|nous|cette|ces|lui|moi|toi|soi)\b",c+'\n'): 
        if '#' in m[0] or re.search(r'\n\n## [^\n]*$',c[:m.start()]): continue
        l=c.rfind('(',0,m.start());
        if m[0][0].isdigit() and l>=0 and ')' not in c[l:m.start()]: continue
        Q.append('~'+c[max(0,m.start()-22):m.end()+12].replace('\n','¶'))
    for m in re.finditer(r', (?:« )?([A-ZÉÈÀÊ][a-zà-ÿ]*)',c):
        w=m[1]
        if w in('Dieu','Jésus','Seigneur','Père','Fils','Ciel','Eglise','Église') : continue
        if LX[w.lower()]>LX[w]*.7 or LX[w.lower()]>800: Q.append('≈'+c[max(0,m.start()-22):m.end()+12].replace('\n','¶'))
    Q=[q for q in Q if q]
    if Q: print('##',p,' ▪ '.join(Q))
