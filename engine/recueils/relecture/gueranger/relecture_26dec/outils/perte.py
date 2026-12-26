"""perte.py vols : lettres avant = après + titres courants ôtés, aux corrections près ; et mots longs disparus"""
from lib import *
def L(s): return len(re.sub(r'[\W\d_]','',s))
for v in map(int,sys.argv[1].split(',')):
    A=json.load(open(D+f'avant_ocr/v{v:02d}.json'))['entrees'];B=json.load(open(W+f'v{v:02d}.json'))['entrees']
    O=[l.rstrip('\n').split('\t') for l in open(D+f'otes_{v:02d}.tsv')]; k=0;pire=[];ta=tb=to=0
    for a,b in zip(A,B):
        if a.get('source'): assert a['corps']==b['corps'] or v==12; continue
        o=O[k];k+=1; assert o[1]==a['cle']
        la,lb,lo=L(a['corps']),L(b['corps'].replace('\n\n### Notes\n','')),L(o[3]);ta+=la;tb+=lb;to+=lo
        e=lb+lo-la
        if abs(e)>.006*la+15: pire.append((a['cle'],e,la))
    print(v,'avant',ta,'après',tb,'titres ôtés',to,'écart',tb+to-ta,pire)
