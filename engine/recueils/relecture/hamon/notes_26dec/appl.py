"""python3 appl.py fichier : édition contrôlée. K.N a>b ;; c>d | K.N = texte | K.N - | K.N + texte (insère après) | K.N < (joint au précédent)"""
import json,re,sys,glob
B=json.load(open('gel.json'))
T={k:[re.sub(r'\{[^}]*\}','',s) for s,_ in v] for k,v in B.items()}
bad=0;n=0
for f in sorted(glob.glob('ed/*.txt')):
    ins={}
    for l in open(f,encoding='utf8').read().split('\n'):
        if not l.strip(): continue
        m=re.match(r'(\d-\d+)\.(\d+) (.*)$',l)
        if not m: print('??',f,l);bad+=1;continue
        k,i,c=m.group(1),int(m.group(2))-1,m.group(3);n+=1
        v=T.setdefault(k,[])
        try:
            if c[0]=='=' : v[i]=c[1:].strip()
            elif c=='-': v[i]=None
            elif c[0]=='+': ins.setdefault(k,[]).append((i,c[1:].strip()))
            elif c=='<':
                j=i-1
                while v[j] is None: j-=1
                v[j]=(v[j]+' '+v[i]) if not v[j].endswith('-') else v[j][:-1]+v[i];v[i]=None
            else:
                for z in c.split(' ;; '):
                    a,b=z.split('>',1); a=a.replace('§',' '); b=b.replace('§',' ')
                    if v[i].count(a)!=1: print('!!',f,k,i+1,repr(a),v[i].count(a),'|',v[i]);bad+=1;continue
                    v[i]=v[i].replace(a,b)
        except Exception as e: print('XX',f,l,repr(e));bad+=1
    for k,L in ins.items():
        for i,s in sorted(L,key=lambda x:-x[0]): T[k].insert(i+1,s)
# point final effacé au tirage ; doubles espaces
for v in T.values():
    for i,x in enumerate(v):
        if x: v[i]=re.sub(r'  +',' ',x.strip()); v[i]+='.' if v[i][-1].isalnum() else ''
def norme(x):
    x=re.sub(r'(?<=[^\s?!;(])([?!;])',r' \1',x)          # espace devant ? ! ;
    x=re.sub(r'(?<=[a-z])ae\b|(?<=[a-z])ae(?=[a-km-z])','æ',x)  # æ du livre
    x=re.sub(r'\.\)\.$','.)',x); x=re.sub(r'(\d)\)\.$',r'\1.)',x)  # fermeture « .) »
    return x
T={k:[norme(s) if s else s for s in v] for k,v in T.items()}
json.dump({k:[s for s in v if s] for k,v in T.items()},open('final.json','w'),ensure_ascii=False)
print(n,'éditions',bad,'erreurs')
