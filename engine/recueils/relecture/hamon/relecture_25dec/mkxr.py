"""mkxr.py nom : lit y-<nom>.txt (id=texte ; D: ids → n° ; N: ids → note retirée ; O: ids → gardé ; P: ids → proposition) → xr-<nom>.txt"""
import json,re,sys
n=sys.argv[1]; R=json.load(open(f'r-{n}.json')); out={}
for l in open(f'y-{n}.txt'):
    l=l.rstrip('\n')
    if re.match(r'[DNOP]:',l):
        for i in map(int,l[2:].split()):
            w=R[i]['w']
            if l[0]=='D':
                v=re.sub(r'(?<![\d°])([1-6])[0o]?\.?(?= ?[a-zA-ZÀ-ÿ])(?!°)',r'\1°',w,count=1); v=re.sub(r'°(?=[A-Za-zÀ-ÿ])','° ',v)
                if v==w: print('D inchangé',i,w)
            elif l[0]=='N':
                v=re.sub(r'(?: ?[?!°\d:]+|(?<= )s|,|\.) ?(?=[,;:.!?])','',w,count=1)
                v=re.sub(r'(\w)([;:!?])',r'\1 \2',v)
                if v==w: print('N inchangé',i,w)
            else: v='O' if l[0]=='O' else None
            if v is None: v=(R[i]['new'] or w)
            out[i]=v
    elif '=' in l: a,b=l.split('=',1); out[int(a)]=b
for i,r in enumerate(R):
    v=out.get(i,'?'); 
    if v=='?': print('sans verdict',i,r['w'])
open(f'xr-{n}.txt','w').write('\n'.join(f"{i}={v if v is None or v=='O' else v.replace(chr(10),'¶')}" for i,v in sorted(out.items())))
for i,v in sorted(out.items()):
    if v!='O' : print(i,R[i]['w'].replace('\n','¶'),'⇒',v.replace('\n','¶'))
