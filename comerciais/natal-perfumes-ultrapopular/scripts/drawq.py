import cv2, json, sys, numpy as np
from PIL import Image, ImageDraw
Q=json.load(open(sys.argv[1])); ns=sys.argv[3:] or sorted(Q)
W=300; tiles=[]
for n in ns:
    im=Image.open(f'assets/cliente/bruto/{n}.jpg').convert('RGB'); d=ImageDraw.Draw(im)
    q=[tuple(p) for p in Q[n]]; d.line(q+[q[0]],fill=(0,255,0),width=5)
    # grid
    for x in range(0,im.width,100): d.line([(x,0),(x,im.height)],fill=(255,0,0) if x%500==0 else (255,255,0),width=1)
    for y in range(0,im.height,100): d.line([(0,y),(im.width,y)],fill=(255,0,0) if y%500==0 else (255,255,0),width=1)
    d.text((10,10),n,fill='red'); sc=W/im.width; tiles.append(im.resize((W,int(im.height*sc))))
H=max(t.height for t in tiles); cols=min(6,len(tiles)); rows=(len(tiles)+cols-1)//cols
o=Image.new('RGB',(W*cols,H*rows),'white')
for i,t in enumerate(tiles): o.paste(t,((i%cols)*W,(i//cols)*H))
o.save(sys.argv[2])
