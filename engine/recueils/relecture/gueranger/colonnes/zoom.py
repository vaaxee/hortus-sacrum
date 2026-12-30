import sys; from PIL import Image
# python3 zoom.py sortie n,i,x0,y0,x1,y1 ...
L=[]
for a in sys.argv[2:]:
    n,i,*b=map(int,a.split(',')); L.append(Image.open(f'x{n:02d}/n{i}.jpg').convert('RGB').crop(tuple(b)))
P=Image.new('RGB',(max(z.width for z in L),sum(z.height+8 for z in L)),'blue'); y=0
for z in L: P.paste(z,(0,y)); y+=z.height+8
P.save(sys.argv[1])
