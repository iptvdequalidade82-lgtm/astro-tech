"""Recorte de objeto gerado sobre fundo cinza liso: flood fill do cinza a partir das bordas (preserva os furos da espiral),
borda suavizada e descontaminada. Uso: python3 scripts/key_cinza.py entrada.png saida.png [tolerancia] [sombra]
(sombra = quanto mais escuro que o fundo um cinza neutro ainda conta como sombra de contato a remover; 0 = mantém)"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
tol = float(sys.argv[3]) if len(sys.argv) > 3 else 14
shadow = float(sys.argv[4]) if len(sys.argv) > 4 else 0
im = Image.open(src).convert('RGB')
a = np.asarray(im).astype(np.float32)
border = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)])
bgc = np.median(border, 0)
near = np.linalg.norm(a - bgc, axis=2) < tol
lab, n = ndimage.label(near)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
if shadow > 0:
    # sombra de contato: cinza neutro (baixa saturação) mais escuro que o fundo, ligado ao fundo
    lum = a.mean(2); chroma = a.max(2) - a.min(2)
    cand = ((chroma < 15) & (lum > bgc.mean() - shadow) & (lum < bgc.mean() + 24)) | bg
    lab3, _ = ndimage.label(cand)
    edge3 = set(np.unique(np.concatenate([lab3[0], lab3[-1], lab3[:, 0], lab3[:, -1]]))) - {0}
    bg = np.isin(lab3, list(edge3))
fg = ~bg
fg = ndimage.binary_opening(fg, iterations=1)
lab2, n2 = ndimage.label(fg)
sizes = ndimage.sum(fg, lab2, range(1, n2 + 1))
fg = np.isin(lab2, [i + 1 for i, s in enumerate(sizes) if s > 400])
fg = ndimage.binary_erosion(fg, iterations=1)
alpha = ndimage.gaussian_filter(fg.astype(np.float32), 0.9)
alpha = np.clip((alpha - 0.5) * 1.2 + 0.5, 0, 1)
solid = alpha > 0.98
_, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
rgb = np.asarray(im).copy()
e = (alpha > 0) & ~solid
rgb[e] = rgb[iy[e], ix[e]]
out = Image.fromarray(np.dstack([rgb, (alpha * 255).astype(np.uint8)]), 'RGBA')
bb = out.getbbox(); out = out.crop(bb)
out.save(dst, optimize=True)
print(dst, out.size, 'bbox', bb, 'bg', bgc)
