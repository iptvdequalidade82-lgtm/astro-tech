"""Recorte de render do Flow em fundo claro (branco/cinza com degradê).
Uso: python3 -I scripts/key_flow.py entrada.jpg saida.png [--tol 16] [--holes]
- fundo = pixels próximos da cor do fundo estimada localmente (mediana grande da borda), ligados às bordas;
- --holes: também remove "furos" fechados com a cor do fundo (ex.: dentro da argola do chaveiro);
- refino GrabCut, borda suave e descontaminada (sem halo branco)."""
import argparse
import numpy as np, cv2
from PIL import Image
from scipy import ndimage

ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('dst')
ap.add_argument('--tol', type=float, default=16); ap.add_argument('--holes', action='store_true')
ap.add_argument('--minhole', type=int, default=4000)
o = ap.parse_args()
img = cv2.imread(o.src)
img = cv2.resize(img, None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4)
h, w = img.shape[:2]
f = img.astype(np.float32)
# fundo estimado: interpolação bilinear das 4 bordas (cobre degradês suaves)
top, bot = f[:12].mean(0), f[-12:].mean(0)
left, right = f[:, :12].mean(1), f[:, -12:].mean(1)
yy = np.linspace(0, 1, h)[:, None, None]; xx = np.linspace(0, 1, w)[None, :, None]
bgv = (top[None] * (1 - yy) + bot[None] * yy + left[:, None] * (1 - xx) + right[:, None] * xx) / 2
diff = np.abs(f - bgv).max(2)
near = diff < o.tol
lab, n = ndimage.label(near)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
if o.holes:
    sizes = ndimage.sum(near, lab, range(1, n + 1))
    for i, sz in enumerate(sizes, 1):
        if i not in edge and sz > o.minhole:
            reg = lab == i
            if np.abs(f[reg] - bgv[reg]).max(1).mean() < o.tol * 0.45:
                bg |= reg
mask = np.full((h, w), cv2.GC_PR_FGD, np.uint8)
mask[ndimage.binary_erosion(bg, iterations=6)] = cv2.GC_BGD
mask[ndimage.binary_dilation(bg, iterations=5) & ~bg] = cv2.GC_PR_BGD
mask[ndimage.binary_erosion(~bg, iterations=14)] = cv2.GC_FGD
b1, f1 = np.zeros((1, 65)), np.zeros((1, 65))
cv2.grabCut(img, mask, None, b1, f1, 4, cv2.GC_INIT_WITH_MASK)
fg = (mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)
lab2, n2 = ndimage.label(fg)
sz = ndimage.sum(fg, lab2, range(1, n2 + 1))
keep = [i + 1 for i, s in enumerate(sz) if s > sz.max() * 0.02]
fg = np.isin(lab2, keep)
fg = ndimage.binary_opening(fg, iterations=2)
fg = ndimage.binary_erosion(fg, iterations=2)
alpha = ndimage.gaussian_filter(fg.astype(float), 1.3)
rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
# descontamina: borda recebe a cor do pixel sólido mais próximo
solid = alpha > 0.98
_, idx = ndimage.distance_transform_edt(~solid, return_indices=True)
edge_px = (alpha > 0) & ~solid
rgb[edge_px] = rgb[idx[0][edge_px], idx[1][edge_px]]
out = Image.fromarray(np.dstack([rgb, (alpha * 255).astype(np.uint8)]), 'RGBA')
out = out.crop(out.getbbox())
out = out.resize((out.width // 2, out.height // 2), Image.LANCZOS)
out.save(o.dst, optimize=True)
print(o.dst, out.size, out.getbbox())
