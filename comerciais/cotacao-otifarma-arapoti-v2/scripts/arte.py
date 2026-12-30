"""Trata as fotos: papel branco com a sombra real, dedos por cima do papel, sacola com a logo, etiqueta kraft e fundos (nítido + arrasto).
uso: python scripts/arte.py   (depois de scripts/recortes.py)"""
import cv2, numpy as np, os
from PIL import Image, ImageFilter
R = 'public/real/'; os.makedirs(R, exist_ok=True)
ler = lambda n: np.asarray(Image.open(R + n + '.png').convert('RGBA')).astype(np.float32) / 255
def grava(a, n, w=None):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).round().astype(np.uint8)); 
    if w: im = im.convert('RGBa').resize((w, round(im.height * w / im.width)), Image.LANCZOS).convert('RGBA')
    im.save(R + n + '.png', compress_level=6); print(n, im.size)
def poli(shape, pts, s=1.2):
    m = np.zeros(shape[:2], np.uint8); cv2.fillPoly(m, [np.array(pts, np.float32).round().astype(np.int32)], 255, cv2.LINE_AA)
    return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), s)

# ---------- mão com o papel
a = ler('mao-papel'); H, W = a.shape[:2]; k = W / 1008
Q = np.array([(256, 387), (701, 286), (831, 935), (381, 1017)], np.float32) * k
a[..., 3] *= 1 - poli(a.shape, np.array([(349, 868), (357, 906), (366, 934), (352, 929), (341, 915), (338, 902), (345, 888)]) * k, 1.6)
hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV); pele = ((hsv[..., 1] > .2) & (hsv[..., 0] < 45)).astype(np.float32)
pele = cv2.morphologyEx(pele, cv2.MORPH_OPEN, np.ones((5, 5))); pele = cv2.morphologyEx(pele, cv2.MORPH_CLOSE, np.ones((21, 21))); pele = cv2.GaussianBlur(pele, (0, 0), 1.4)
papel = poli(a.shape, Q + np.array([(-6, -6), (6, -6), (6, 6), (-6, 6)]), .8)
P = papel * (1 - pele); L = a[..., :3].mean(-1)
base = np.percentile(L[P > .95], 82)
luz = cv2.GaussianBlur(L, (0, 0), 1); som = np.clip(luz / base, 0, 1.03)[..., None]
branco = som ** 1.15 * np.array([.985, .98, .965], np.float32) + (L[..., None] - luz[..., None]) * .8
mao = np.clip(a[..., :3], 0, 1) ** .84 * np.array([1.05, 1.0, .95], np.float32)      # mão mais clara e quente
rgb = mao * (1 - P[..., None]) + branco * P[..., None]
grava(np.dstack([rgb, a[..., 3]]), 'papel-mao', 1500); dedos = np.dstack([mao, a[..., 3] * papel * pele]); grava(dedos, 'papel-dedos', 1500)
print('papel', (Q * 1500 / W).round(1).tolist(), 1500, round(H * 1500 / W))

# ---------- iPhone: tela furada (o conteúdo entra ao vivo por baixo)
a = ler('mao-iphone'); a[..., :3] = np.clip(a[..., :3], 0, 1) ** .95 * np.array([1.03, 1., .96], np.float32)
c = [(1129, 1340), (2081, 1336), (2077, 3424), (1116, 3409)]
n, b = 40, []
M = cv2.getPerspectiveTransform(np.float32([(0, 0), (393, 0), (393, 852), (0, 852)]), np.float32(c)); r = 57
for cx, cy, t0 in [(r, r, np.pi), (393 - r, r, 1.5 * np.pi), (393 - r, 852 - r, 0), (r, 852 - r, .5 * np.pi)]:
    for t in np.linspace(t0, t0 + np.pi / 2, n):  # canto contínuo (superelipse) como no aparelho
        cs, sn = np.cos(t), np.sin(t); q = 2.35; b.append((cx + r * np.sign(cs) * abs(cs) ** (2 / q), cy + r * np.sign(sn) * abs(sn) ** (2 / q)))
b = cv2.perspectiveTransform(np.float32(b)[None], M)[0]
a[..., 3] *= 1 - poli(a.shape, b, 1.3); grava(a, 'iphone-mao', 2400); print('tela', (np.array(c) * .75).tolist())

# ---------- sacola: tira o número escrito, imprime a logo
a = ler('mao-sacola'); H, W = a.shape[:2]; k = W / 900; rgb = (a[..., :3] * 255).astype(np.uint8)
m = np.zeros((H, W), np.uint8); x0, y0, x1, y1 = [int(v * k) for v in (254, 448, 334, 496)]
reg = cv2.cvtColor(rgb[y0:y1, x0:x1], cv2.COLOR_RGB2GRAY); m[y0:y1, x0:x1] = cv2.dilate((reg < 150).astype(np.uint8), np.ones((15, 15))) * 255
fix = cv2.inpaint(rgb, m, 7, cv2.INPAINT_TELEA).astype(np.float32); rng = np.random.default_rng(1)
fix += cv2.GaussianBlur(rng.normal(0, 14, (H, W)), (0, 0), 1.1)[..., None].astype(np.float32) * (m[..., None] > 0); rgb = np.clip(fix / 255, 0, 1)
rgb = np.clip(rgb ** .92 * np.array([1.03, 1, .97], np.float32), 0, 1)
lg = Image.open('public/img/logo-circulo.png').convert('RGBA'); s = 900; lg = np.asarray(lg.resize((s, s), Image.LANCZOS)).astype(np.float32) / 255
D = np.float32([(322, 612), (584, 588), (606, 848), (344, 876)]) * k
M = cv2.getPerspectiveTransform(np.float32([(0, 0), (s, 0), (s, s), (0, s)]), D); pre = lg.copy(); pre[..., :3] *= pre[..., 3:]
w = cv2.warpPerspective(pre, M, (W, H), flags=cv2.INTER_AREA); al = w[..., 3:]; cor = w[..., :3] / np.maximum(al, 1e-3)
Lm = rgb.mean(-1); som = (cv2.GaussianBlur(Lm, (0, 0), 1) / np.median(Lm[al[..., 0] > .9]))[..., None]
imp = np.clip(cor * np.clip(som, .55, 1.35) * .96 + (Lm - cv2.GaussianBlur(Lm, (0, 0), 3))[..., None] * .5, 0, 1); rgb = rgb * (1 - al * .97) + imp * al * .97
grava(np.dstack([rgb, a[..., 3]]), 'sacola-mao', 1800)

# ---------- etiqueta kraft com barbante
im = cv2.imread('assets/fotos/etiqueta.jpg')[..., ::-1].astype(np.float32) / 255; k = im.shape[1] / 1008
im = im[:int(500 * k), int(370 * k):int(505 * k)]; ox = int(370 * k) / k; pt = lambda x, y: ((x - ox) * k, y * k)
g = (im * 255).astype(np.uint8)[..., ::-1].copy(); m = np.full(im.shape[:2], cv2.GC_BGD, np.uint8)
cv2.fillPoly(m, [np.int32([pt(426, -5), pt(448, -5), pt(450, 300), pt(424, 300)])], cv2.GC_PR_BGD)
cv2.polylines(m, [np.int32([pt(436, 0), pt(436, 100), pt(437, 200), pt(437, 290)])], False, cv2.GC_FGD, int(5 * k))
T = [(405, 278), (462, 278), (486.5, 300.5), (487.5, 480), (387.500, 480), (387.5, 300.500)]
# o barbante é tão claro quanto a parede: vale a distância à linha central, com serrilha do fio
yy, xx = np.mgrid[:im.shape[0], :im.shape[1]]; det = cv2.GaussianBlur(np.abs(im.mean(-1) - cv2.GaussianBlur(im.mean(-1), (0, 0), 9)), (0, 0), 3)
cx = np.zeros(im.shape[0])
for y in range(im.shape[0]):
    f = det[y, int((426 - ox) * k):int((448 - ox) * k)]; f = f - f.min(); cx[y] = (f * np.arange(len(f))).sum() / max(f.sum(), 1e-6) + (426 - ox) * k
cx = cv2.GaussianBlur(cx[:, None].astype(np.float32), (0, 0), 14)[:, 0]; meia = 5.7 * k + .35 * k * np.sin(yy[:, 0] / (5.2 * k) * np.pi)
fio = np.clip(meia[:, None] - np.abs(xx - cx[:, None]) + .5, 0, 1) * (yy < 300 * k)
al = np.maximum(poli(im.shape, [pt(*p) for p in T], .9), fio.astype(np.float32)); grava(np.dstack([im ** .95, al]), 'etiqueta'); print('etiqueta furo', pt(437, 300), 'corpo', pt(386, 276), pt(489, 482))

# ---------- fundos 1080x1920+ : nítido, profundidade de campo e arrasto horizontal
def fundo(n, src, cx, cy, larg, desf=0, gama=1., sat=1.08, w=1440, ganho=(1, 1, 1), pre=None, arr=170):
    """recorte 9:16 de largura `larg` (fração) centrado em cx,cy; sai com 1440x2560 de sobra para a câmera."""
    im = cv2.imread(f'assets/fotos/{src}.jpg')[..., ::-1]; 
    if pre is not None: im = pre(im.copy())
    H, W = im.shape[:2]; lw = larg * W; lh = lw * 16 / 9; x = np.clip(cx * W - lw / 2, 0, W - lw); y = np.clip(cy * H - lh / 2, 0, max(0, H - lh))
    c = im[int(y):int(y + lh), int(x):int(x + lw)]; c = cv2.resize(c, (w, w * 16 // 9), interpolation=cv2.INTER_AREA if lw > w else cv2.INTER_CUBIC).astype(np.float32) / 255
    g = c.mean(-1, keepdims=True); c = np.clip(g + (c - g) * sat, 0, 1) ** gama * np.array(ganho, np.float32)
    if desf:  # desfoque de lente em luz linear, com brilho nos pontos claros
        l = np.clip(c, 0, 1) ** 2.2; l = l * (1 + 1.1 * np.clip((l.mean(-1, keepdims=True) - .7) / .25, 0, 1)); kk = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * desf + 1,) * 2).astype(np.float32); c = np.clip(cv2.filter2D(l, -1, kk / kk.sum()), 0, 1) ** (1 / 2.2)
    s = lambda c, n: (Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save(f'{R}{n}.jpg', quality=93, subsampling=0), print(n))
    s(c, n)
    if arr: q = cv2.resize(c, (w // 2, w * 8 // 9)); s(cv2.GaussianBlur(q, (0, 0), sigmaX=arr / 2, sigmaY=.8), n + '-arrasto')
def borra(im, x0, y0, x1, y1, s):
    H, W = im.shape[:2]; m = np.zeros((H, W), np.float32); m[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = 1; m = cv2.GaussianBlur(m, (0, 0), s * .6)[..., None]
    return (im * (1 - m) + cv2.GaussianBlur(im, (0, 0), s) * m).astype(np.uint8)
fundo('f-cruz', 'cruz', .62, .30, .74, 5, .88)
fundo('f-verde', 'fach1', .73, .73, .55, 5, .8)
fundo('f-madeira', 'fach2', .55, .44, .62, 5, .82, 1.0, pre=lambda i: borra(i, .74, .24, .92, .30, 22))
fundo('f-equipe', 'farmaceutica', .50, .5, .375, 0, .94, 1.05, pre=lambda i: borra(i, .728, .20, .795, .33, 9), arr=170)
fundo('f-porta', 'porta', .52, .39, .62, 4, .72, 1.1)
fundo('f-luz', 'luz', .5, .62, 1., 0, .9, .5, arr=170)
fundo('f-folhas', 'folhas', .5, .5, .75, 0, 1., .6, arr=0)
fundo('f-mesa', 'madeira', .5, .5, 1., 0, .86, 1.1, arr=170)
fundo('f-equipe-desf', 'farmaceutica', .87, .62, .25, 15, .86, 1.05, arr=170)
fundo('f-prateleira', 'farmaceutica', .80, .5, .375, 13, .92, 1.15, pre=lambda i: borra(i, .70, .15, 1, .35, 14), arr=170)
# farmacêutica: a foto inteira, para a câmera correr do rosto até a caixinha
im = cv2.imread('assets/fotos/farmaceutica.jpg')[..., ::-1]; im = borra(im, .725, .18, .80, .345, 11)
c = (im / 255.) ** .9 * np.array([.985, 1., 1.03]); Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).resize((3240, 2160), Image.LANCZOS).save(R + 'equipe-larga.jpg', quality=93)
# arrasto vertical para a câmera que desce até a mesa
for n in ('f-folhas', 'f-mesa'):
    q = np.asarray(Image.open(R + n + '.jpg').resize((720, 1280))).astype(np.float32); Image.fromarray(cv2.GaussianBlur(q, (0, 0), sigmaX=.8, sigmaY=80).astype(np.uint8)).save(R + n + '-arrasto-v.jpg', quality=90)
# folha solta: o mesmo papel da mão, visto de cima
p = np.asarray(Image.open('assets/fotos/mao-papel.jpg').convert('RGB')).astype(np.float32) / 255; kk = p.shape[1] / 1008
q = np.float32([(262, 392), (697, 292), (826, 930), (385, 1010)]) * kk; w = cv2.warpPerspective(p, cv2.getPerspectiveTransform(q, np.float32([(0, 0), (1000, 0), (1000, 1412), (0, 1412)])), (1000, 1412), flags=cv2.INTER_AREA).mean(-1)
g = w - cv2.GaussianBlur(w, (0, 0), 12); g[900:, :160] = np.roll(g, 400, 1)[900:, :160]; g[1220:, 400:760] = g[800:992, 400:760]
yy, xx = np.mgrid[:1412, :1000]; lz = .965 + .03 * (xx / 1000 - yy / 1412) - .035 * np.exp(-((yy - 706) / 5.) ** 2) + .015 * np.exp(-((yy - 716) / 9.) ** 2)
Image.fromarray((np.clip((lz + g * .9)[..., None] * np.array([1, .995, .98]), 0, 1) * 255).astype(np.uint8)).save(R + 'papel-plano.jpg', quality=94)
# sombras macias dos recortes (projetadas no que está atrás)
for n, s in (('papel-mao', 34), ('iphone-mao', 46), ('sacola-mao', 40), ('etiqueta', 14)):
    al = Image.open(R + n + '.png').split()[3]; 
    if n == 'iphone-mao': x = np.asarray(al).copy(); x[1010:2550, 860:1545] = 255; al = Image.fromarray(x)
    f = 4; pad = s * 3; t = Image.new('L', (al.width + 2 * pad, al.height + 2 * pad), 0); t.paste(al, (pad, pad)); t = t.resize((t.width // f, t.height // f), Image.BOX).filter(ImageFilter.GaussianBlur(s / f))
    o = Image.new('RGBA', t.size, (12, 16, 28, 0)); o.putalpha(t); o.save(R + n + '-sombra.png')
# arrasto horizontal da parede clara
q = np.asarray(Image.open(R + 'f-folhas.jpg').resize((720, 1280))).astype(np.float32); Image.fromarray(cv2.GaussianBlur(q, (0, 0), sigmaX=60, sigmaY=.8).astype(np.uint8)).save(R + 'f-folhas-arrasto.jpg', quality=92)
