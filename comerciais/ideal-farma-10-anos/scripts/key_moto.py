"""Recorte por diferença de cor (fundo magenta) com borda suave e sem franja.
Uso: python3 scripts/key_moto.py entrada.png saida.png"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)  # upscale ANTES do key: bordas mais suaves
a = np.array(im).astype(float)
R, G, B = a[..., 0], a[..., 1], a[..., 2]
d = np.minimum(R, B) - G  # "magentice" absoluta: fundo ≈ 200+, pneu/preto ≈ 0
alpha = 1 - np.clip((d - 55) / (165 - 55), 0, 1)
solid = alpha > 0.85
lab, n = ndimage.label(solid)
sizes = ndimage.sum(solid, lab, range(1, n + 1))
main = lab == (np.argmax(sizes) + 1)
ys, xs = np.where(main)
y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
keep = np.zeros_like(main)
for i, sz in enumerate(sizes, 1):  # peças soltas (retrovisores) dentro do bbox do corpo; descarta rótulos A/B/C
    if sz < 40:
        continue
    yy, xx = np.where(lab == i)
    if xx.min() >= x0 - 30 and xx.max() <= x1 + 30 and yy.min() >= y0 - 200 and yy.max() <= y1 + 10:
        keep |= lab == i
# borda suave só junto do objeto (evita sombra de chão vazada como névoa)
near = ndimage.binary_dilation(keep, iterations=6)
alpha = np.where(near, alpha, 0) * 1.0
alpha = np.where(keep, np.maximum(alpha, 0.0), alpha)
alpha = ndimage.gaussian_filter(alpha, 0.5)
# despill: remove o magenta das bordas semitransparentes
spill = np.clip(np.minimum(R, B) - G, 0, None)
R2 = R - spill
B2 = B - spill
out = np.dstack([np.clip(R2, 0, 255), G, np.clip(B2, 0, 255), np.clip(alpha, 0, 1) * 255]).astype('uint8')
o = Image.fromarray(out, 'RGBA')
o = o.crop(o.getbbox())
o.save(dst)
print(dst, o.size)
