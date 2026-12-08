"""Acabamento de recorte RGBA vindo de remoção de fundo por IA (BiRefNet):
limpa ruído de alfa baixo, descontamina a borda (puxa a cor do pixel sólido mais próximo) e corta no bbox.
Uso: python3 scripts/limpa_alfa.py entrada.png saida.png [--maior]  (--maior: mantém só a maior peça)"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGBA')).copy()
a = im[..., 3].astype(np.float32) / 255
a[a < 0.06] = 0
# remove ilhas pequenas
lab, n = ndimage.label(a > 0.5)
if n:
    sizes = ndimage.sum(np.ones_like(a), lab, range(1, n + 1))
    keep = np.isin(lab, [int(np.argmax(sizes)) + 1] if '--maior' in sys.argv else [i + 1 for i, s in enumerate(sizes) if s > 600])
    a = np.where(ndimage.binary_dilation(keep, iterations=3), a, 0)
solid = a > 0.97
_, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
e = (a > 0) & ~solid
rgb = im[..., :3]
rgb[e] = rgb[iy[e], ix[e]]
out = Image.fromarray(np.dstack([rgb, (a * 255).astype(np.uint8)]), 'RGBA')
bb = out.getbbox(); out = out.crop(bb)
out.save(dst, optimize=True)
print(dst, out.size)
