"""mot.py sortie v:p:regex[:lignes] … : la page autour d'un mot lu par Tesseract"""
from sheet import *
O=[]
for s in sys.argv[2:]:
    v,p,rx=s.split(':')[:3]; v=int(v);p=int(p)
    im=page(v,p); L=[l.rstrip('\n').split('\t') for l in open(D+f'te/{v}/{p}.tsv')][1:]
    W0=int(L[0][8]); k=im.width/W0
    for r in L:
        if len(r)>11 and re.search(rx,r[11]):
            x,y,h=int(r[6])*k,int(r[7])*k,int(r[9])*k
            O.append((s,im.crop((int(max(0,x-420)),int(max(0,y-50)),int(x+520),int(y+h+60))))); break
    else: print('non trouvé',s)
H=sum(i.height+16 for _,i in O); P=Image.new('RGB',(960,H),'white'); d=ImageDraw.Draw(P); y=0
for s,i in O: d.text((2,y),s,fill='blue'); P.paste(i,(0,y+14)); y+=i.height+16
P.save(sys.argv[1])
