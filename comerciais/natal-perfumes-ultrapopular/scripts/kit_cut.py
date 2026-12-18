# Recorta packshots oficiais (fundo branco) -> PNG com alfa em public/kit/
# Fundo = região quase branca conectada à borda (flood fill); borda suavizada.
import sys, cv2, numpy as np
from PIL import Image
CORTE_BASE={}  # n -> fração da altura a manter (remove reflexo no chão)
for arg in sys.argv[1:]:
    n,*c=arg.split(':')
    im=cv2.imread(f'assets/oficial/{n}.jpg'); h,w=im.shape[:2]
    if c and float(c[0])<1: im=im[:int(h*float(c[0]))]; h=im.shape[0]
    thr=int(c[1]) if len(c)>1 else 238  # limiar do branco (menor = come sombra cinza do chão)
    near=(im.min(axis=2)>thr).astype(np.uint8)
    ff=near.copy(); mask=np.zeros((h+2,w+2),np.uint8)
    bg=np.zeros((h,w),np.uint8)
    num,lab=cv2.connectedComponents(near)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    for b in border: bg|=(lab==b).astype(np.uint8)
    fg=1-bg
    import os
    rp=f'out/rembg_{n}.png'
    if os.path.exists(rp):
        r=cv2.imread(rp,0)[:h]; fg=np.maximum(fg,(r>12).astype(np.uint8))
    fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    a=cv2.GaussianBlur(fg.astype(np.float32),(0,0),0.8)
    rgb=cv2.cvtColor(im,cv2.COLOR_BGR2RGB).astype(np.float32)
    al=np.clip(a,0,1)[...,None]
    col=np.clip((rgb-(1-al)*255)/np.maximum(al,0.2),0,255)
    out=np.dstack([col,al*255]).astype(np.uint8)
    o=Image.fromarray(out,'RGBA'); o=o.crop(o.getchannel('A').point(lambda v:255 if v>30 else 0).getbbox())
    if o.height>1400: o=o.resize((int(o.width*1400/o.height),1400),Image.LANCZOS)
    o.save(f'public/kit/{n}.png'); print(n,o.size)
