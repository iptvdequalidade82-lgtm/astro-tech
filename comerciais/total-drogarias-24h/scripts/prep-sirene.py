"""PNG de luz extra da sirene: feixe com raios, névoa e risco de lente. Rodar uma vez: python3 scripts/prep-sirene.py"""
import os
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'img')
rng = np.random.default_rng(7)
def salva(nome, cor, a):
    a = np.clip(a, 0, 1)
    im = np.zeros((*a.shape, 4), np.uint8)
    im[..., :3] = cor
    im[..., 3] = np.clip(a * 255 + rng.random(a.shape) - .5, 0, 255).astype(np.uint8)
    Image.fromarray(im).save(os.path.join(OUT, nome), optimize=True)
def ruido(h, w, oitavas):
    s = np.zeros((h, w), np.float32); amp = 1; t = 0
    for gx, gy in oitavas:
        g = Image.fromarray((rng.random((gy, gx)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        s += amp * np.asarray(g, np.float32) / 255; t += amp; amp *= .55
    return s / t
CORES = (('vermelho', (255, 40, 32)), ('ciano', (0, 214, 255)), ('branco', (255, 255, 255)))
# feixe volumétrico: cone largo + miolo + raios finos por dentro
N = 1600
y, x = np.mgrid[0:N, 0:N].astype(np.float32)
dx, dy = x - N / 2, y - N / 2
r = np.sqrt(dx * dx + dy * dy) / (N / 2)
ang = np.degrees(np.arctan2(dy, dx))
raios = np.interp(ang, np.linspace(-40, 40, 90), .72 + .56 * np.convolve(rng.random(94), np.ones(5) / 5, 'valid'))
cone = .62 * np.exp(-(ang / 15) ** 2) * raios + .5 * np.exp(-(ang / 5) ** 2) * (.8 + .2 * raios)
queda = np.clip(1 - r, 0, 1) ** 1.05 * np.clip(r / .05, 0, 1)
for n, c in CORES:
    salva(f'sirene-feixe-{n}.png', c, cone * queda)
# névoa iluminada, meia tela
H, W = 1200, 900
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
nv = np.clip((ruido(H, W, [(4, 6), (8, 11), (16, 22), (32, 44)]) - .34) * 2.2, 0, 1)
borda = np.clip(np.sin(np.pi * yy / H), 0, 1) ** .8 * np.clip(np.sin(np.pi * xx / W), 0, 1) ** .8
for n, c in CORES[:2]:
    salva(f'sirene-nevoa-{n}.png', c, nv * borda * .8)
# risco horizontal de lente
H, W = 160, 1600
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
u = np.abs(xx - W / 2) / (W / 2); v = np.abs(yy - H / 2) / (H / 2)
risco = np.exp(-(v / .035) ** 2) * (1 - u) ** 1.6 + .35 * np.exp(-(v / .22) ** 2) * (1 - u) ** 3
risco *= np.clip(1 - v, 0, 1)
for n, c in CORES:
    salva(f'sirene-risco-{n}.png', c, risco)
