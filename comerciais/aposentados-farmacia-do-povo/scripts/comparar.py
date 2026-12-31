"""python3 scripts/comparar.py <quadros> <referência S=1> : lista quadros com regiões muito diferentes (peça que sumiu)."""
import sys,os,numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
A,B=sys.argv[1:]
def d(n):
    try:a,b=[np.asarray(Image.open(f'{p}/{n}').convert('RGB').resize((27,48),Image.BOX)).astype(int) for p in(A,B)]
    except FileNotFoundError:return n,-1
    return n,int((abs(a-b).max(2)>45).sum())
if __name__=='__main__':
    L=[x for x in ProcessPoolExecutor(4).map(d,sorted(os.listdir(A))) if x[1]!=0]
    print(' '.join(f'{int(n[:4])}:{v}' for n,v in L))
