import json,sys
F=json.load(open('final.json')); T,E=int(sys.argv[1]),int(sys.argv[2])
t=[x for x in F if x[0]==T and x[1]==E][0][4]; i=t.find(sys.argv[3]); assert i>=0
print(t[i:i+int(sys.argv[4])])
