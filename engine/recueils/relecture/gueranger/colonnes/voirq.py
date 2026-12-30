import pickle,sys,glob
S,X=pickle.load(open('cas_M.pkl','rb')); BL={}
for f in glob.glob('blocs_*.pkl'):
    for b in pickle.load(open(f,'rb')): BL[b[0],b[2],b[3],b[4]]=b
from PIL import Image
L=[]
for a in sys.argv[1:]:
    q=int(a); x=X[q][0]; M=BL[x[0],x[2],x[3],x[4]][6]; K=[k for k,m in enumerate(M) if m[1]==x[8] and x[11][0] in m[0]]; k=K[0] if K else 0
    print(q,x[0],x[2],x[8],'|'.join(m[0] for m in M[max(0,k-6):k+12])); B=x[8]
    L.append(Image.open(f'x{x[0]:02d}/n{B[0]}.jpg').convert('RGB').crop((B[1]-600,B[2]-60,B[1]+450,B[2]+115)))
P=Image.new('RGB',(2130,178*((len(L)+1)//2)),'blue')
for i,z in enumerate(L): P.paste(z,(i%2*1065,i//2*178))
P.save('z.png')
