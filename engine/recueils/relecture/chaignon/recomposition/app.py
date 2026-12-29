import sys
N,L=sys.argv[1:3];s=open(f'd{N}.txt').read().rstrip('\n').split('\n');k=0
for l in open(f'mt/corr{L}.txt').read().split('\n'):
    if not l.startswith('=='): continue
    p=l.split('\t');p=p if len(p)>2 else p+['']
    if 'tranformer' in p[1]: continue
    m='\t'.join(p[:2])
    if m not in s: s.append(m);k+=1
open(f'd{N}.txt','w').write('\n'.join(s)+'\n');print(k)
