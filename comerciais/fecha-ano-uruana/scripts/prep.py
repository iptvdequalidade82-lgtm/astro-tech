"""Prepara os elementos da peça: porta de aço (relevo e barra) e recortes no tamanho de uso."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
R = Path(__file__).resolve().parent.parent
FONTE = R.parent / 'institucional-ultrapopular/public/img'
rng = np.random.default_rng(7)
W, H, LAM = 1180, 2000, 80

# relevo das lâminas: branco = luz, preto = sombra, com alfa (vai por cima da tinta e do letreiro)
y = np.arange(H) % LAM / LAM
luz = np.exp(-((y - .22) / .11) ** 2) * 105 + np.exp(-((y - .5) / .28) ** 2) * 14
som = np.clip((y - .55) / .38, 0, 1) ** 1.6 * 120 + (y > .955) * 90 + (y < .03) * 40
v = (luz - som)[:, None] * np.ones((1, W))
x = np.linspace(-1, 1, W)[None]
v = v * (1 - .25 * x ** 2) - 46 * np.abs(x) ** 3
risco = np.repeat(rng.normal(0, 1, (H, W // 60 + 1)), 60, 1)[:, :W]
risco = Image.fromarray(np.clip(128 + risco * 40, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))
v += (np.asarray(risco, np.float32) - 128) * .12 + rng.normal(0, 2.2, (H, W))
cor = np.where(v[..., None] > 0, 255, np.array([40, 0, 4])).astype(np.uint8)
Image.fromarray(np.dstack([cor, np.clip(np.abs(v), 0, 215).astype(np.uint8)])).save(R / 'public/img/porta-relevo.png')

# barra inferior de aço com borracha
h = 92
yy = np.linspace(0, 1, h)
b = 150 + 95 * np.exp(-((yy - .24) / .1) ** 2) - 95 * np.clip((yy - .45) / .4, 0, 1)
b = np.where(yy > .82, 26, b)[:, None] + rng.normal(0, 3, (h, W))
rgb = np.dstack([b, b * .97, b * .95])
Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(R / 'public/img/porta-barra.png')

for nome, alt, origem in [('perfumes', 900, FONTE), ('saude', 700, FONTE), ('cofrinho', 740, FONTE), ('sacola', 1100, None), ('calendario', 1000, None)]:
    p = (origem or R.parent / 'natal-extra-promo-uruana/public/obj') / f'{nome}.png'
    im = Image.open(p).convert('RGBA'); im = im.crop(im.getbbox())
    im.thumbnail((3000, alt), Image.LANCZOS); im.save(R / f'public/obj/{nome}.png'); print(nome, round(im.width / im.height, 4))
# moeda isolada do cofrinho (a da esquerda)
m = Image.open(R / 'public/obj/cofrinho.png').crop((500, 615, 700, 740))
a = np.asarray(m).copy(); yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
a[..., 3] = np.where(((xx - 101) / 97) ** 2 + ((yy - 68) / 57) ** 2 > 1, 0, a[..., 3])
m = Image.fromarray(a); m.crop(m.getbbox()).save(R / 'public/obj/moeda.png')

# raios de luz pré-rasterizados (o conic-gradient ao vivo com máscara deixava o render lento)
S2 = 1300
yy, xx = np.mgrid[:S2, :S2].astype(np.float32) + .5 - S2 / 2
ang = np.degrees(np.arctan2(yy, xx)) % 20
r = np.hypot(xx, yy) / (S2 / 2)
lar = np.clip(np.minimum(ang, 7 - ang) * np.radians(1) * r * S2 / 2 + .5, 0, 1)
masc = np.interp(r, [0, .42, .877], [1, .6, 0])
al = (lar * masc * .55 * 255 + rng.random((S2, S2)) - .5).clip(0, 255).astype(np.uint8)
for nome, c in [('raios-ouro', (255, 228, 140)), ('raios-brancos', (255, 255, 255))]:
    Image.fromarray(np.dstack([np.full((S2, S2), v, np.uint8) for v in c] + [al])).save(R / f'public/img/{nome}.png')
