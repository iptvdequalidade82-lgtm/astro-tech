import sys
from PIL import Image, ImageDraw
W=450; tiles=[]
for n in sys.argv[2:]:
    im=Image.open(f'assets/cliente/bruto/{n}.jpg').convert('RGB'); d=ImageDraw.Draw(im)
    for x in range(0,im.width,50):
        d.line([(x,0),(x,im.height)],fill=(255,0,0) if x%100==0 else (255,255,0),width=2 if x%100==0 else 1)
        if x%100==0: d.text((x+3,5),str(x),fill=(255,255,255),stroke_width=2,stroke_fill=(0,0,0),font_size=26)
    for y in range(0,im.height,50):
        d.line([(0,y),(im.width,y)],fill=(255,0,0) if y%100==0 else (255,255,0),width=2 if y%100==0 else 1)
        if y%100==0: d.text((5,y+3),str(y),fill=(255,255,255),stroke_width=2,stroke_fill=(0,0,0),font_size=26)
    sc=W/im.width; tiles.append(im.resize((W,int(im.height*sc))))
H=max(t.height for t in tiles); o=Image.new('RGB',(W*len(tiles),H),'white')
for i,t in enumerate(tiles): o.paste(t,(i*W,0))
o.save(sys.argv[1])
