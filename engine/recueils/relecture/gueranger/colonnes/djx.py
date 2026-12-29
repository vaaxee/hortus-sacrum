"""Lit le djvu.xml : liste de pages -> lignes -> mots (texte, x0,y0,x1,y1), dans l'ordre du fichier."""
import re,pickle,os,html
D=os.path.dirname(os.path.abspath(__file__))
def pages(n):
    p=f'{D}/x{n:02d}/p.pkl'
    if os.path.exists(p): return pickle.load(open(p,'rb'))
    out=[];cur=None;ln=None
    for l in open(f'{D}/x{n:02d}/d.xml',encoding='utf-8',errors='replace'):
        if '<OBJECT' in l:
            m=re.search(r'width="(\d+)" height="(\d+)"',l) or re.search(r'height="(\d+)"[^>]*width="(\d+)"',l)
            a,b=map(int,m.groups()); cur={'w':a,'h':b,'l':[]}; out.append(cur)
        if '<PARAGRAPH' in l: par=True
        if '<LINE' in l: ln=[]; cur['l'].append({'p':par,'m':ln}); par=False
        for m in re.finditer(r'<WORD[^>]*coords="([\d,]+)"[^>]*>(.*?)</WORD>',l):
            c=list(map(int,m.group(1).split(',')))[:4]; x0,y1,x1,y0=c
            ln.append((html.unescape(m.group(2)),x0,min(y0,y1),x1,max(y0,y1)))
    pickle.dump(out,open(p,'wb')); return out
if __name__=='__main__':
    import sys
    P=pages(int(sys.argv[1]))
    for i in map(int,sys.argv[2:]):
        print('==',i,P[i]['w'],P[i]['h'])
        for l in P[i]['l']:
            if l['m']: print('P' if l['p'] else ' ',l['m'][0][1],l['m'][0][2],l['m'][-1][3],' '.join(w[0] for w in l['m']))
