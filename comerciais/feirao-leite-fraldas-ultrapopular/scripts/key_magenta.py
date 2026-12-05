"""Recorte de fundo magenta (Flow) com borda suave, despill e buracos internos preservados.
Uso: python3 -I scripts/key_magenta.py entrada.jpg saida.png [--keep-all]"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
keep_all = '--keep-all' in sys.argv
im = Image.open(src).convert('RGB')
im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
a = np.array(im).astype(float)
R, G, B = a[..., 0], a[..., 1], a[..., 2]
d = np.minimum(R, B) - G
border = np.concatenate([d[:8].ravel(), d[-8:].ravel(), d[:, :8].ravel(), d[:, -8:].ravel()])
bg = np.median(border)
if bg < 60:  # borda não é magenta (ex.: papel com furo): mede o fundo no centro
    h, w = d.shape
    bg = np.median(d[h // 2 - 40:h // 2 + 40, w // 2 - 40:w // 2 + 40])
lo, hi = bg * 0.32, bg * 0.80
alpha = 1 - np.clip((d - lo) / (hi - lo), 0, 1)
solid = alpha > 0.9
if not keep_all:
    lab, n = ndimage.label(solid)
    sizes = ndimage.sum(solid, lab, range(1, n + 1))
    big = max(sizes)
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > big * 0.01])
    filled = ndimage.binary_fill_holes(keep)
    # dentro do objeto (boca, olhos) só reabre o que for magenta forte (bolsões de fundo)
    alpha = np.where(filled & (d < hi), 1.0, alpha)
    near = ndimage.binary_dilation(filled, iterations=8)
    alpha = np.where(near, alpha, 0.0)
alpha = ndimage.gaussian_filter(alpha, 0.6)
spill = np.clip(np.minimum(R, B) - G, 0, None)
out = np.dstack([np.clip(R - spill, 0, 255), G, np.clip(B - spill, 0, 255), np.clip(alpha, 0, 1) * 255]).astype('uint8')
o = Image.fromarray(out, 'RGBA')
if not keep_all:
    o = o.crop(o.getbbox())
o.save(dst, optimize=True)
print(dst, o.size, 'bg d=%.0f' % bg)
