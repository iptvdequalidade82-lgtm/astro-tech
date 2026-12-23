"""Junta stills em uma folha: python3 scripts/folha.py pasta saida.jpg [colunas]"""
import glob, sys
from PIL import Image, ImageDraw
fs = sorted(glob.glob(sys.argv[1] + '/f*.png')); c = int(sys.argv[3]) if len(sys.argv) > 3 else 8
w, h = 360, 640
im = Image.new('RGB', (c * w, -(-len(fs) // c) * h))
for i, f in enumerate(fs):
    t = Image.open(f).convert('RGB').resize((w, h)); ImageDraw.Draw(t).text((6, 4), f[-8:-4], fill='yellow', stroke_width=2, stroke_fill='black')
    im.paste(t, (i % c * w, i // c * h))
im.save(sys.argv[2], quality=88)
