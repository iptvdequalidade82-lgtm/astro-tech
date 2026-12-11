"""Recorte de produto em fundo branco, versão final (bordas limpas).

Uso: python3 scripts/key_pro.py entrada.jpg saida.png [--mode flood|hull] [--thr 248] [--close 6] [--erode 2]

1. Amplia 2x (Lanczos) para trabalhar a borda em subpixel.
2. Máscara: flood fill do fundo quase branco a partir das bordas (flood) ou casco convexo dos pixels não brancos (hull,
   para embalagens convexas com laterais claras).
3. Suaviza o contorno (fechamento + abertura com disco) para tirar serrilhado.
4. Erode alguns pixels e desfoca: a borda fica dentro da embalagem (sem halo branco).
5. Descontamina a borda: pixels semitransparentes recebem a cor do pixel opaco mais próximo.
"""
import argparse
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.spatial import ConvexHull
from PIL import ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('dst')
ap.add_argument('--mode', default='flood')
ap.add_argument('--thr', type=int, default=248)
ap.add_argument('--close', type=int, default=6)
ap.add_argument('--erode', type=int, default=2)
ap.add_argument('--blur', type=float, default=1.1)
ap.add_argument('--margin', type=int, default=0, help='ignora N px (imagem original) junto às bordas: cantos/sujeira de print')
o = ap.parse_args()


def disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


src_img = Image.open(o.src)
src_img = src_img.resize((src_img.width * 2, src_img.height * 2), Image.LANCZOS)
im = src_img.convert('RGB')
a = np.asarray(im).astype(np.int16)
mn, mx = a.min(2), a.max(2)
white = (mn >= o.thr) & ((mx - mn) <= 14)
H, W = white.shape
if o.margin:
    mg = o.margin * 2
    white[:mg] = True; white[-mg:] = True; white[:, :mg] = True; white[:, -mg:] = True

def hull_mask(m):
    ys, xs = np.nonzero(m)
    pts = np.stack([xs, ys], 1)
    hv = pts[ConvexHull(pts).vertices]
    mm = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mm).polygon([tuple(map(float, p)) for p in hv], fill=255)
    return np.asarray(mm) > 127


if o.mode == 'refine':
    # PNG já recortado: só limpa a borda (erosão + descontaminação)
    fg = np.asarray(src_img.convert('RGBA'))[:, :, 3] > 127
elif o.mode == 'hull':
    nonw = ndimage.binary_opening(~white, structure=disk(3))
    lab, n = ndimage.label(nonw)
    sizes = ndimage.sum(nonw, lab, range(1, n + 1))
    big = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > sizes.max() * 0.02])
    ys, xs = np.nonzero(big)
    pts = np.stack([xs, ys], 1)
    hull = pts[ConvexHull(pts).vertices]
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon([tuple(map(float, p)) for p in hull], fill=255)
    fg = np.asarray(m) > 127
elif o.mode == 'profile':
    # contorno por perfis (topo/base por coluna, esquerda/direita por linha), suavizados com mediana:
    # bordas retas e limpas para embalagens claras em fundo branco
    nonw = ndimage.binary_opening(~white, structure=disk(2))
    lab, n = ndimage.label(nonw)
    sizes = ndimage.sum(nonw, lab, range(1, n + 1))
    nonw = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > sizes.max() * 0.02])
    k = o.close * 2 + 1
    def prof(m):
        has = m.any(0)
        top = np.where(has, m.argmax(0), 10**6).astype(float)
        bot = np.where(has, m.shape[0] - 1 - m[::-1].argmax(0), -1).astype(float)
        top = ndimage.median_filter(top, k, mode='nearest'); bot = ndimage.median_filter(bot, k, mode='nearest')
        yy = np.arange(m.shape[0])[:, None]
        return (yy >= top[None]) & (yy <= bot[None])
    fg = prof(nonw) & prof(nonw.T).T
elif o.mode == 'hullcol':
    # casco convexo (laterais) ∩ perfil de topo/base por coluna (bordas côncavas da embalagem)
    nonw = ndimage.binary_opening(~white, structure=disk(2))
    lab, n = ndimage.label(nonw)
    sizes = ndimage.sum(nonw, lab, range(1, n + 1))
    nonw = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > sizes.max() * 0.02])
    k = o.close * 2 + 1
    has = nonw.any(0)
    top = ndimage.median_filter(np.where(has, nonw.argmax(0), 10**6).astype(float), k, mode='nearest')
    bot = ndimage.median_filter(np.where(has, H - 1 - nonw[::-1].argmax(0), -1).astype(float), k, mode='nearest')
    yy = np.arange(H)[:, None]
    fg = hull_mask(nonw) & (yy >= top[None]) & (yy <= bot[None])
else:
    lab, n = ndimage.label(white)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(border))
    fg = ndimage.binary_fill_holes(fg)
    lab2, n2 = ndimage.label(fg)
    sizes = ndimage.sum(fg, lab2, range(1, n2 + 1))
    fg = np.isin(lab2, [i + 1 for i, s in enumerate(sizes) if s > sizes.max() * 0.05])

pad = o.close * 2 + 4
fgp = np.pad(fg, pad)
if o.close:
    fgp = ndimage.binary_closing(fgp, structure=disk(o.close))
    fgp = ndimage.binary_opening(fgp, structure=disk(o.close))
if o.erode:
    fgp = ndimage.binary_erosion(fgp, structure=disk(o.erode))
fg = ndimage.binary_fill_holes(fgp[pad:-pad, pad:-pad])

alpha = ndimage.gaussian_filter(fg.astype(np.float32), o.blur)
alpha = np.clip((alpha - 0.5) * 1.15 + 0.5, 0, 1)  # borda firme, 1-2 px de transição

# descontaminação: cor do pixel totalmente opaco mais próximo nas bordas
solid = alpha > 0.98
_, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
rgb = np.asarray(im).copy()
edge = (alpha > 0) & ~solid
rgb[edge] = rgb[iy[edge], ix[edge]]

out = np.dstack([rgb, (alpha * 255).astype(np.uint8)])
img = Image.fromarray(out, 'RGBA')
img = img.crop(img.getbbox())
img.save(o.dst, optimize=True)
print(o.dst, img.size)
