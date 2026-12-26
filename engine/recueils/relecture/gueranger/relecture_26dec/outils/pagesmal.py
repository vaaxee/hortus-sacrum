"""pagesmal.py v : pages dont Tesseract et le second témoin s'accordent sur des mots absents de notre texte (part de bigrammes communs aux deux et absents)"""
from lib import *
v=int(sys.argv[1]); T=set();TT=[]
def bg(s):
    s=s.replace('\xad','-'); k=[key(w) for w in re.sub(r"(\w)-\s*\n\s*(?=[a-zà-ÿœæ])",r"\1",s).split()]; k=[x for x in k if x]; return list(zip(k,k[1:]))
for e in json.load(open(W+f'v{v:02d}.json'))['entrees']:
    if not e.get('source'): T|=set(bg(e['corps']))
C=set(bg(open(D+f'cf/{v}/t.txt',errors='replace').read()))
import glob
R=[]
for p in glob.glob(D+f'te/{v}/*.tsv'):
    L=[];last=None
    for l in open(p).read().split('\n')[1:]:
        c=l.split('\t')
        if len(c)<12 or not c[11].strip(): continue
        if last and tuple(c[1:5])!=last: L.append('\n')
        last=tuple(c[1:5]); L.append(c[11])
    B=[b for b in bg(' '.join(L).replace(' \n ','\n')) if b in C]
    if len(B)<40: continue
    m=[b for b in B if b not in T]; r=len(m)/len(B)
    R.append((r,len(m),int(re.findall(r'(\d+)\.tsv',p)[0]),' '.join('_'.join(x) for x in m[:12])))
R.sort(reverse=True); R=[x for x in R if x[0]<.7]
import statistics
print(v,len(R),'médiane',round(statistics.median(x[0] for x in R),3),'>.15:',sum(x[0]>.15 for x in R),'>.10:',sum(x[0]>.10 for x in R))
for x in R[:14]: print('  ',round(x[0],2),*x[1:])
