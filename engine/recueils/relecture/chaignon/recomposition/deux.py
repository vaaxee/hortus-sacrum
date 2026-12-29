import sys
from PIL import Image
for f in sys.argv[1:]:
    I=Image.open(f).convert('L');h=(I.height+136)//137//2*137+0
    n=round(I.height/137); 
    H=-(-I.height//2)
    # coupe sur une bande blanche proche
    import numpy as np
    a=np.asarray(I);c=min(range(H-160,H+160),key=lambda y:(0 if a[y].min()>250 else 1,abs(y-H)))
    O=Image.new('L',(I.width*2+10,max(c,I.height-c)),255);O.paste(I.crop((0,0,I.width,c)),(0,0));O.paste(I.crop((0,c,I.width,I.height)),(I.width+10,0));O.save(f)
