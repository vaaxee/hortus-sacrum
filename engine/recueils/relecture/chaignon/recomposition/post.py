# post.py lot : après bati, applique cLOT.txt : « #N phrase » = point N° en alinéa devant la phrase ; « ==ancien<TAB>nouveau » (¶ = saut de ligne)
import json,re,sys
lot=sys.argv[1];r=json.load(open(f'r{lot}.json'))
def ded(c):
    # guillemet répété en tête de ligne dans une citation ouverte
    o=0;out=[];i=0
    for part in re.split('([«»])',c):
        if part=='«':
            if o: out.append('\0');continue
            o=1
        elif part=='»': o=0
        out.append(part)
    return re.sub(r' ?\0 ',' ',''.join(out)).replace('\0','')
for k,x in r.items():
    c,_,n=x['corps'].partition('### Notes')
    bl=c.split('\n\n');c='\n\n'.join(bl)
    x['corps']=c+_+n
for l in open(f'c{lot}.txt'):
    l=l.rstrip('\n')
    if not l or l.startswith('//') or l.startswith('=!'): continue
    if l[0]=='#':
        n,ph=l[1:].split(' ',1);p=None
        if '@' in n: n,p=n.split('@')
        rx=re.compile(r'\s*(?:\S{0,2}°\s*)?(?:(?<=\s)\d\s)?'+re.escape(ph));h=[(k,m) for k,x in r.items() if p in(None,k) for m in rx.finditer(x['corps'])]
        if len(h)!=1: print('!! point',len(h),l);continue
        k,m=h[0];c=r[k]['corps'];r[k]['corps']=c[:m.start()]+('' if m.start()==0 else '\n\n')+f'{n}° '+ph+c[m.end():]
    else:
        a,b=l[2:].split('\t')[:2];a=a.replace('¶','\n');b=b.replace('¶','\n');h=[k for k in r if a in r[k]['corps']]
        if len(h)!=1 or r[h[0]]['corps'].count(a)!=1: print('!! retouche',len(h),[r[z]['corps'].count(a) for z in h],l);continue
        r[h[0]]['corps']=r[h[0]]['corps'].replace(a,b)
for k,x in r.items():
    c,_,n=x['corps'].partition('### Notes');d=ded(c)
    if d!=c: print('guillemets de tête de ligne ôtés',k,c.count('«')-d.count('«'))
    x['corps']=re.sub(r'\n{3,}','\n\n',d+_+n).strip()
for l in open(f'c{lot}.txt'):
    # « =!ancien<TAB>nouveau » : retouche appliquée après le retrait des guillemets répétés
    if l[:2]!='=!': continue
    a,b=[x.replace('¶','\n') for x in l.rstrip('\n')[2:].split('\t')[:2]];h=[k for k in r if r[k]['corps'].count(a)==1]
    if len(h)!=1: print('!! après',l);continue
    r[h[0]]['corps']=r[h[0]]['corps'].replace(a,b)
json.dump(r,open(f'r{lot}.json','w'),ensure_ascii=False,indent=1)
