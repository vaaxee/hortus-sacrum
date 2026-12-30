"""omis_*.json -> ins.json (place vide dans le texte refait, lectures d'accord, mot connu) et cas_O<p>.json (à voir)"""
import json,glob,sys,re,difflib
from fus import kk
P=int(sys.argv[1]); X=[x for f in sorted(glob.glob('omis_*.json')) for x in json.load(open(f))]
INS=json.load(open('ins.json')) if P>1 else []; O=[]
for n,e,i,b,c,lg,q,av,ws,ap in X:
    ok=[];dout=[]; near=[kk(z) for z in av[-2:]+ap[:2]]
    for w,cf,(ag,cv),cn,bx in ws:
        k=kk(w)
        if cv>.45 or not re.search(r'\w',w): continue
        if re.search(r'[A-Z]{4}',w): continue
        if w[-1]=='-' and ap and kk(ap[0]).startswith(k): continue
        if k in near and len(k)>3: continue
        w=w.replace('ae','æ') if lg else w
        if len(k)>3 and any(z and (z in k or k in z) for z in near if len(z)>3): continue
        if len(k)==1 and w[0].isupper() and w[0] not in 'OA': dout.append([w,cf,ag,cn,bx]); continue
        net=re.fullmatch(r"[«(]?[^\W\d_]+(['’-][^\W\d_]+)*[-)]?[.,]?( ?[;:!?»])?",w)
        frag=w[-1]=='-' or (av and av[-1][-1]=='-') or ok and ok[-1][0][-1]=='-'
        bon=net and ag>=1 and cf>=(60 if ag==2 else 85) and (cn or frag and ag==2 or ag==2 and cf>=88) and (len(k)>1 or k in('a','à','e','o','y') and cf>85) and not (w.isupper() and len(k)<4 and len(k)>1) and k not in near
        (ok if bon else dout).append([w,cf,ag,cn,bx])
    if ok and not [d for d in dout if d[1]>=40]: INS.append([n,e,i,b,c,lg,av[-1:],q,ok,ap])
    elif ok or [d for d in dout if d[1]>=30 or d[2]]: 
        pr=[]
        for z in ok+dout:
            u=z[0]; k=kk(u)
            if re.fullmatch(r"[ÿYyŸ][.,:]?|V[.,]",u): u='V/.'
            elif re.fullmatch(r"(R|RH|À|EH|H|K|Fr|P|BR|Hr|Rz|B)[.,]?|Fr",u): u='R/.'
            elif not re.search(r"[^\W\d_]",u) or z[1]<20 or re.search(r'[A-ZÉÈÎ]{2}',u) or len(k)==1 and u not in('a','à','O','A','ô','o'): continue
            if u in('R/.','V/.') and ap and (ap[0][:2] in('R/','V/') or ap[0]=='℟.'): continue
            pr.append([u]+z[1:])
        if pr: O.append([n,e,i,b,c,lg,av,q,pr,ap])
json.dump(INS,open('ins.json','w'),ensure_ascii=False); json.dump(O,open(f'cas_O{P}.json','w'),ensure_ascii=False); print(len(X),len(INS),sum(len(x[8]) for x in INS),len(O))
for x in INS[::7]: print(x[0],x[2],' '.join(x[6]),'<<',' '.join(z[0] for z in x[8]),'>>',' '.join(x[9]))
