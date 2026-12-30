"""Média das amostras de cada quadro, em luz linear: vira o borrão de movimento."""
import sys, numpy as np
from multiprocessing import Pool
from PIL import Image
o,a,b,S=sys.argv[1],*map(int,sys.argv[2:5]); LUT=(np.arange(256)/255.)**2.2
def q(f):
    x=[np.asarray(Image.open(f'{o}/s{k}/{f:04d}.jpg')) for k in range(S)]
    if all((np.abs(x[0].astype(int)-y)).max()<3 for y in x[1:]): r=x[0]
    else: r=((sum(LUT[y] for y in x)/S)**(1/2.2)*255+.5).astype(np.uint8)
    Image.fromarray(r).save(f'{o}/{f:04d}.jpg',quality=96,subsampling=0)
if __name__=='__main__':
    with Pool(4) as p: p.map(q,range(a,b+1),8)
