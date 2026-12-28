"""Prepara as fotos da moto (recortes da peça anterior) para o 3D: python3 -I scripts/prep_moto.py ../ideal-farma-10-anos/public/moto public/real
Sangra a cor para fora do recorte (sem halo na borda) e faz a versão com a roda dianteira girando."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ent, sai = sys.argv[1:3]
def preta(a):
    """Pintura preta com verniz: escurece só o cinza (laranja, vermelho e brancos ficam) e reforça o brilho das curvas da foto."""
    p = np.asarray(a).astype(np.float32) / 255; c = p[..., :3]; mx = c.max(-1); sat = (mx - c.min(-1)) / np.maximum(mx, 0.02)
    al = Image.fromarray(np.where(p[..., 3] > 0.9, 255, 0).astype(np.uint8)); L = c.mean(-1); u8 = Image.fromarray((L * 255 * (p[..., 3] > 0.9)).astype(np.uint8))
    med = np.asarray(u8.filter(ImageFilter.BoxBlur(26)), np.float32) / np.maximum(np.asarray(al.filter(ImageFilter.BoxBlur(26)), np.float32), 1)
    f = np.interp(L, [0, 0.2, 0.44, 0.56, 0.66, 0.76, 0.88, 1], [0, 0.06, 0.092, 0.135, 0.26, 0.47, 0.84, 1]) + np.clip(L - med - 0.012, 0, 0.12) * 1.5 * (L > 0.4)
    k = np.clip((sat - 0.22) / 0.2, 0, 1)[..., None] * (mx > 0.3)[..., None]; q = f[..., None] * np.array([0.95, 0.98, 1.06], np.float32)
    o = p.copy(); o[..., :3] = np.clip(c * k + q * (1 - k), 0, 1); return Image.fromarray((o * 255).astype(np.uint8))
def sangra(a):
    al = a.getchannel('A').point([0 if v < 40 else 255 if v > 215 else round((v - 40) * 255 / 175) for v in range(256)])
    cheio = a.getchannel('A').point([255 if v > 235 else 0 for v in range(256)])
    fundo = Image.new('RGB', a.size, (28, 29, 32))
    for r in (24, 8, 3):
        m = cheio.filter(ImageFilter.BoxBlur(r)); s = Image.composite(a.convert('RGB'), Image.new('RGB', a.size), cheio).filter(ImageFilter.BoxBlur(r))
        q = np.asarray(m, np.uint16)[..., None]; c = np.minimum(255, np.asarray(s, np.uint32) * 255 // np.maximum(q, 1)).astype(np.uint8)
        fundo = Image.composite(Image.fromarray(c), fundo, m.point([255 if v > 6 else 0 for v in range(256)]))
    o = Image.composite(a.convert('RGB'), fundo, cheio); o.putalpha(al); return o
for n, s in (('perfil-esq', 'lado'), ('tres-quartos-frente-b', 'f3'), ('tres-quartos-tras', 'tras'), ('frente', 'frente')):
    a = sangra(preta(Image.open(f'{ent}/{n}.png').convert('RGBA'))); a.save(f'{sai}/moto-{s}.png')
    if s != 'lado': continue
    # média ao longo do giro, só com os pixels da roda (fora garfo e para-lama)
    m = Image.new('L', a.size, 255); ImageDraw.Draw(m).polygon([(60, 800), (72, 884), (84, 910), (108, 930), (122, 962), (138, 996), (158, 1005), (172, 1000), (149, 1066), (160, 1081), (180, 1081), (202, 1050), (228, 998), (290, 1000), (320, 1018), (366, 1073), (440, 1110), (440, 800)], fill=0)
    p = np.asarray(a).astype(np.float32); al = p[..., 3:] / 255; pm = np.concatenate([p[..., :3] * al, al], -1); lv = np.asarray(m) > 0
    yy, xx = np.mgrid[860:1243, 0:380]; r = np.hypot((xx - 185) / 182, (yy - 1054) / 185) * 183; ri = np.minimum(r, 259).astype(int); dentro = (r < 181) & lv[860:1243, 0:380]
    v = pm[860:1243, 0:380]; med = np.stack([np.bincount(ri[dentro], v[..., k][dentro], 260) / np.maximum(1, np.bincount(ri[dentro], minlength=260)) for k in range(4)], -1)
    med = np.stack([np.convolve(med[:, k], np.ones(3) / 3, 'same') for k in range(4)], -1)[ri]; borda = np.asarray(m.filter(ImageFilter.GaussianBlur(1.2)), np.float32)[860:1243, 0:380, None] / 255 * (r < 177)[..., None]
    pm[860:1243, 0:380] = v * (1 - borda) + med * borda; o = pm.copy(); o[..., :3] /= np.maximum(o[..., 3:], 1e-3); o[..., 3] *= 255
    Image.fromarray(np.where(pm[..., 3:] > 0.004, np.clip(o, 0, 255), p).astype(np.uint8)).save(f'{sai}/moto-gira.png')
