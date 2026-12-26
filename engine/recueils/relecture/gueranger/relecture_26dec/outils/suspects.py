"""suspects.py : corrections entre deux vrais mots (ou chiffres) que la fréquence des formes dans les textes propres ne confirme pas"""
from lib import *
F=Counter();FL=Counter()
for v in range(1,16):
    for e in json.load(open(D+f'avant_ocr/v{v:02d}.json'))['entrees']:
        if e.get('source'): 
            for w in re.findall(r"[A-Za-zÀ-ÿœæŒÆ]+",e['corps']): F[w.lower()]+=1
for l in open(D+'risque.tsv') if len(sys.argv)<2 else open(sys.argv[1]):
    x=l.rstrip('\n').split('\t'); a,b=[re.findall(r"[A-Za-zÀ-ÿœæŒÆ]+|\d+",norm(q)) for q in x[2:4]]
    if x[4]=='espace_douteux': continue
    da=[q for q in a if q not in b];db=[q for q in b if q not in a]
    fa=min([F[q.lower()] for q in da] or [0]);fb=min([F[q.lower()] for q in db] or [0])
    amb=re.sub('[ft]','t',''.join(a))==re.sub('[ft]','t',''.join(b)) or ''.join(a).replace('I','l')==''.join(b).replace('I','l')
    if (fb<=2*fa and da) or (amb and fb<20*fa) or any(q.isdigit() for q in db) or (fb<2 and x[4]!='hors_lexique' and 'æ' not in ''.join(db)):
        print('|'.join([x[0],x[1],x[2],x[3],x[4][:6],str(fa),str(fb),x[6]]))
