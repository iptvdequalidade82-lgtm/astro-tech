"""Recorte de produto em fundo branco: flood fill a partir das bordas (pixels quase brancos e pouco saturados),
borda suavizada, corte no bbox. Uso: python3 scripts/key_flood.py entrada.jpg saida.png [limiar]"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
thr = int(sys.argv[3]) if len(sys.argv) > 3 else 246
im = Image.open(src).convert('RGB')
im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
a = np.asarray(im).astype(np.int16)
mn = a.min(2); mx = a.max(2)
cand = (mn >= thr) & ((mx - mn) <= 12)
lab, n = ndimage.label(cand)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border))
# fecha buracos pequenos do produto
fg = ndimage.binary_fill_holes(~bg)
fg = ndimage.binary_opening(fg, iterations=2)
# mantém o maior componente(s) relevante(s)
lab2, n2 = ndimage.label(fg)
sizes = ndimage.sum(fg, lab2, range(1, n2 + 1))
keep = [i + 1 for i, s in enumerate(sizes) if s > sizes.max() * 0.05]
fg = np.isin(lab2, keep)
alpha = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
out = im.convert('RGBA'); out.putalpha(alpha)
bb = out.getbbox(); out = out.crop(bb)
out.save(dst)
print(dst, out.size)
