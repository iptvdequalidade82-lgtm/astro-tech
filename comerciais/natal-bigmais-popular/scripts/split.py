from PIL import Image
import numpy as np
from scipy import ndimage
for name in ['bolas','aberto','aberto2']:
    im=Image.open(f'public/obj/{name}.png'); a=np.array(im)
    m=a[...,3]>30
    lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=6))
    sizes=ndimage.sum(m,lab,range(1,n+1))
    idx=[i+1 for i in np.argsort(-sizes)[:4] if sizes[i]>3000]
    for j,i in enumerate(idx):
        b=a.copy(); b[...,3]=np.where(lab==i,b[...,3],0)
        o=Image.fromarray(b); bb=o.getbbox(); o=o.crop(bb)
        o.save(f'public/obj/{name}_{j}.png'); print(name,j,bb,o.size)
