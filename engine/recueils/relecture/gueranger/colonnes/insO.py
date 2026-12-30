import json,sys
p=sys.argv[1]; I=json.load(open('ins.json')); X=json.load(open(f'cas_O{p}.json')); k=0
for l in open(f'dec_O{p}.txt'):
    if l[0]=='#' or not l.strip(): continue
    q,v=l.rstrip('\n').split(' ',1); x=X[int(q)]
    if v=='-': continue
    B=x[8][0]
    ws=[[z,99,2,True,B[4]] for z in v.split(' ')] if v!='=' else x[8]
    if v in('hi : *',): ws=[['hi :',99,2,True,B[4]],['*',99,2,True,B[4]]]
    if len(v.split())==2 and v.split()[1] in (';',':'): ws=[[v,99,2,True,B[4]]]
    I.append(x[:6]+[x[6][-1:]]+[x[7],ws,x[9]]); k+=1
json.dump(I,open('ins.json','w'),ensure_ascii=False); print(k,len(I))
