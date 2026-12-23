"""Logo em alta: palavra vetorizada e cápsulas ampliadas 4x com contorno limpo, tudo a partir da arte oficial.
Rodar uma vez: pip install potracer scipy; python3 scripts/prep-logo.py"""
import os
import numpy as np
import potrace
from PIL import Image
from scipy import ndimage as nd
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
IMG = os.path.join(AQUI, 'public', 'img')
arte = Image.open(os.path.join(AQUI, 'assets', 'cliente', 'arte-total-drogarias.jpg')).convert('RGB')

# --- palavra: o fundo é vermelho puro, então o canal verde já é a máscara
K = 8
X0, Y0, LARG, ALT = 231, 774, 1140, 173  # mesma caixa do recorte antigo (wordmark.png)
P = 4  # folga em volta para a curva não encostar na borda
rec = arte.crop((X0 - P, Y0 - P, X0 + LARG + P, Y0 + ALT + P))
g = np.asarray(rec.getchannel('G').resize((rec.width * K, rec.height * K), Image.LANCZOS)).astype(np.float32)
g = nd.gaussian_filter(g, K * 0.22)
curvas = potrace.Bitmap(g <= 122).trace(turdsize=K * K * 6, alphamax=0.85, opttolerance=0.6)
div = 592 - X0  # x que separa Total de Drogarias
partes = {'total': [], 'drogarias': []}
pt = lambda p: f'{p.x / K - P:.2f} {p.y / K - P:.2f}'
for c in curvas:
    d = f'M{pt(c.start_point)}'
    for s in c.segments:
        d += f'L{pt(s.c)}L{pt(s.end_point)}' if s.is_corner else f'C{pt(s.c1)} {pt(s.c2)} {pt(s.end_point)}'
    partes['total' if c.start_point.x / K - P < div else 'drogarias'].append(d + 'Z')
a = np.asarray(arte)
cor = lambda x, y: '#%02X%02X%02X' % tuple(np.median(a[y - 3:y + 4, x - 3:x + 4].reshape(-1, 3), 0).astype(int))
c0, c1 = cor(245, 787), cor(568, 860)
with open(os.path.join(IMG, 'wordmark.svg'), 'w') as fo:
    fo.write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{LARG * 2}" height="{ALT * 2}" viewBox="0 0 {LARG} {ALT}">'
             f'<defs><linearGradient id="c" gradientUnits="userSpaceOnUse" x1="14" y1="0" x2="337" y2="0"><stop offset="0" stop-color="{c0}"/><stop offset="1" stop-color="{c1}"/></linearGradient></defs>'
             f'<path fill="url(#c)" fill-rule="evenodd" d="{"".join(partes["total"])}"/><path fill="#FFFFFF" fill-rule="evenodd" d="{"".join(partes["drogarias"])}"/></svg>')
print('curvas', len(curvas), c0, c1)

# --- cápsulas: cor ampliada, contorno refeito em curva e cor de dentro puxada até a borda (sem franja vermelha)
K = 4
CX, CY = 651, 493  # posição do recorte 303x217 na arte
F = 6
rec = arte.crop((CX - F, CY - F, CX + 303 + F, CY + 217 + F))
# fundo e sombra são vermelho puro (G e B perto de zero); as cápsulas não: a falta de saturação é a máscara
px = np.asarray(rec.resize((rec.width * K, rec.height * K), Image.BICUBIC)).astype(np.float32)
al = 1 - np.clip((px[..., 0] - px[..., 1:].max(-1)) / np.maximum(px[..., 0], 24), 0, 1)
al = np.where(px.max(-1) < 60, 0, al)
marca, n = nd.label(nd.gaussian_filter(al, K * 0.5) > 0.5)
firme = nd.binary_fill_holes(marca == 1 + np.argmax(nd.sum_labels(np.ones_like(marca), marca, range(1, n + 1))))
dist = nd.distance_transform_edt(firme) - nd.distance_transform_edt(~firme)
dist = nd.gaussian_filter(dist, K * 1.2)
alfa = np.clip((dist - K * 0.35) + 0.5, 0, 1)
cor4 = np.asarray(rec.resize((rec.width * K, rec.height * K), Image.LANCZOS)).astype(np.float32)
lisa = np.stack([nd.gaussian_filter(cor4[..., i], K * 0.45) for i in range(3)], -1)
cor4 = np.clip(lisa + 1.1 * (lisa - np.stack([nd.gaussian_filter(lisa[..., i], K * 0.7) for i in range(3)], -1)), 0, 255)
dentro = dist > K * 1.7
ij = nd.distance_transform_edt(~dentro, return_distances=False, return_indices=True)
cor4 = np.where(dentro[..., None], cor4, cor4[ij[0], ij[1]])
im = np.dstack([cor4, alfa * 255]).round().astype(np.uint8)[F * K:-F * K, F * K:-F * K]
Image.fromarray(im, 'RGBA').save(os.path.join(IMG, 'capsulas-4x.png'))
