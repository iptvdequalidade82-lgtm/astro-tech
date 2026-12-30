#!/bin/bash
# Folha de contato: scripts/folha.sh saida.jpg 0.1 1.2 ... (segundos). SCALE e COLS opcionais.
o=$1; shift; d=$(mktemp -d); node scripts/stills.mjs $d "$@" 2>&1 | grep -v '^ok' | head -20
python3 - $o $d ${COLS:-6} <<'P'
import sys,glob
from PIL import Image,ImageDraw
o,d,c=sys.argv[1:]; c=int(c); f=sorted(glob.glob(d+'/*.png')); im=[Image.open(x).convert('RGB') for x in f]; w,h=im[0].size; r=-(-len(im)//c); s=Image.new('RGB',(w*min(c,len(im)),h*r))
for i,(x,n) in enumerate(zip(im,f)): ImageDraw.Draw(x).text((6,6),n[-9:-4],fill=(255,0,0)); s.paste(x,(i%c*w,i//c*h))
s.save(o,quality=88)
P
