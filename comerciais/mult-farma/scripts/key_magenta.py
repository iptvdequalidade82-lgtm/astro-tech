"""Recorte de fundo magenta (#FF00FF) com despill. Uso: python3 scripts/key_magenta.py entrada.jpg saida.png [--green-screen]"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
green_screen = '--green-screen' in sys.argv
im = Image.open(src).convert('RGB')
a = np.array(im).astype(float)
R, G, B = a[..., 0], a[..., 1], a[..., 2]
# "magentice": quanto R e B superam G
mag = np.minimum(R, B) - G
# cor de fundo amostrada nos cantos → chave por distância (funciona com magenta saturado ou lavado)
c = np.concatenate([a[:12, :12].reshape(-1, 3), a[:12, -12:].reshape(-1, 3), a[-12:, :12].reshape(-1, 3), a[-12:, -12:].reshape(-1, 3)])
bgc = np.median(c, axis=0)
d = np.sqrt(((a - bgc) ** 2).sum(axis=2))
alpha = np.clip((d - 45) / 60, 0, 1)
if green_screen:
    grn = G - np.maximum(R, B)
    alpha = np.minimum(alpha, np.clip((90 - grn) / 50, 0, 1))
# só o fundo conectado à borda é removido (protege tons internos)
bgmask = alpha < 0.5
lab, _ = ndimage.label(bgmask)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
if green_screen:
    # a tela verde é um buraco interno: inclui o maior componente verde
    gl, n = ndimage.label(grn > 60)
    if n:
        sizes = ndimage.sum(np.ones_like(grn), gl, range(1, n + 1))
        hole = gl == (np.argmax(sizes) + 1)
        hole = ndimage.binary_dilation(hole, iterations=1)
        alpha[hole] = np.minimum(alpha[hole], np.clip((90 - grn[hole]) / 50, 0, 1))
inner = bgmask & ~np.isin(lab, list(border))
# (buracos internos com magenta puro continuam transparentes, ex.: vão entre os dedos)
if green_screen:
    alpha[hole & (grn > 60)] = 0
# despill
m = np.minimum(R, B)
spill = np.clip(m - G, 0, None)  # despill total: só afeta pixels com R e B acima de G (magenta)
R2 = R - spill
B2 = B - spill
# borda: encolhe 1 px e suaviza (remove o halo rosa)
alpha = ndimage.grey_erosion(alpha, size=(3, 3))
alpha = ndimage.gaussian_filter(alpha, 0.6)
if green_screen:
    gsp = np.clip(G - np.maximum(R, B), 0, None)
    G = G - gsp * 0.95
out = np.dstack([np.clip(R2, 0, 255), np.clip(G, 0, 255), np.clip(B2, 0, 255), alpha * 255]).astype('uint8')
o = Image.fromarray(out, 'RGBA')
o = o if '--nocrop' in sys.argv else o.crop(o.getbbox())
o.save(dst)
print(dst, o.size)
