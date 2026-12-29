# remap.py bN : après regel, renumérote dN.txt d'après l'ancien gel (bN.old.json)
import re,sys,subprocess,difflib,shutil
b=sys.argv[1]
def par(f): 
    t=subprocess.run(['python3','lc.py',f],capture_output=True,text=True).stdout
    return {int(m[1]):(m[2].strip(),m[3]) for m in re.finditer(r'(?:^|▪ |## \d+ )(\d+) …([^▪\n]*?)\[([^\]\n]*)\]',t,re.M)}
old,new=par(b+'.old'),par(b);ko,kn=sorted(old),sorted(new);mp={}
s=difflib.SequenceMatcher(None,[old[k] for k in ko],[new[k] for k in kn],autojunk=False)
for op,a,c,d,e in s.get_opcodes():
    if op=='equal': mp.update(zip(ko[a:c],kn[d:e]))
    else: print(op,[(k,old[k]) for k in ko[a:c]],[(k,new[k]) for k in kn[d:e]])
out=[];f='d'+b[1:]+'.txt'
for l in open(f).read().split('\n'):
    m=re.match(r'^(\d+)=(.*)$',l)
    if m:
        if int(m[1]) not in mp: print('perdu',l);continue
        l=f'{mp[int(m[1])]}={m[2]}'
    out.append(l)
open(f,'w').write('\n'.join(out))
