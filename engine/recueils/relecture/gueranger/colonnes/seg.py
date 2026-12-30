import json,sys
es=set(map(int,sys.argv[2].split(',')));T=int(sys.argv[1]);M=int(sys.argv[3]) if len(sys.argv)>3 else 250
for x in json.load(open('final.json')):
  if x[0]==T and x[1] in es:
    print('=====',x[1],x[3])
    last=0
    for n,a,b in x[5]:
      print('--- n',n); print(x[4][max(last,a-M):b+M]); last=b+M
