"""Prepara as fotos do vídeo: recortes, muros, sombras e o adesivo da sacola. Uso: python3 -I scripts/arte.py <pasta das fotos originais>
Os recortes *_rgba.png saem do @imgly/background-removal-node (roda na máquina, sem serviço externo)."""
import sys, pathlib
import numpy as np, cv2
S = pathlib.Path(sys.argv[1]); R = pathlib.Path(__file__).resolve().parent.parent; O = R / 'public/img'
rd = lambda n: cv2.imread(str(S / n), cv2.IMREAD_UNCHANGED)
def jpg(n, i, w): cv2.imwrite(str(O / n), cv2.resize(i, (w, round(i.shape[0] * w / i.shape[1])), interpolation=cv2.INTER_AREA), [1, 92])
def png(n, i, k): cv2.imwrite(str(O / n), cv2.resize(i, None, fx=k, fy=k, interpolation=cv2.INTER_AREA), [16, 9])
lum = lambda i: cv2.cvtColor(i[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32)
# muros
def tom(i, alvo, f=.8):  # leva a cor média ao tom da marca sem perder a textura
    i = i.astype(np.float32); return np.clip(i * (np.array(alvo[::-1]) / i.reshape(-1, 3).mean(0) * f + (1 - f)), 0, 255).astype(np.uint8)
v = rd('vermelho.jpg')[0:2300, 700:700 + 1700]; v = tom(v, (206, 14, 22), 1.); jpg('muro-vermelho.jpg', v, 1300)
a = rd('amarelo.jpg')[:, 800:800 + 1500]; a = tom(a, (255, 203, 0), 1.); a = np.clip(a * 1.04 + (0, 2, 4), 0, 255).astype(np.uint8); jpg('muro-amarelo.jpg', a, 1300)
for n, i in (('vermelho', v), ('amarelo', a)):
    l = lum(i); r = l / cv2.GaussianBlur(l, (0, 0), 25); jpg(f'relevo-{n}.jpg', np.clip(238 * (1 + (r - 1) * 1.5), 0, 255).astype(np.uint8), 1300)
# sombra das folhas
f = lum(rd('folhas.jpg')); f = np.clip((f - 40) / (175 - 40), 0, 1); f = cv2.GaussianBlur(f, (0, 0), 3)[..., None]; jpg('folhas.jpg', (np.array([92, 140, 206]) * (1 - f) + 255 * f).astype(np.uint8), 1300)  # sombra quente, não cinza
# mão e chaves separadas
c = rd('chaves_rgba.png'); k = 1.3315
P = np.array([(286,108),(302,110),(324,150),(322,235),(330,262),(380,262),(460,700),(300,790),(150,790),(140,330),(170,262),(248,250),(248,196),(268,196),(275,250),(290,262),(300,215),(302,160)], np.float32) * k + (1150, 450)
m = np.zeros(c.shape[:2], np.uint8); cv2.fillPoly(m, [P.astype(np.int32)], 255); ch = c.copy(); ch[..., 3] = np.minimum(ch[..., 3], cv2.GaussianBlur(m, (0, 0), 1))
png('chaves.png', ch[560:1560, 1250:1850], 1)
h = c.copy(); anel = m.copy(); anel[700:] = 0; h[..., :3] = cv2.inpaint(h[..., :3], cv2.dilate(anel, np.ones((7, 7))), 7, cv2.INPAINT_TELEA)
sk = m.copy(); sk[:690] = 0; h[..., 3] = np.where(cv2.dilate(sk, np.ones((5, 5))) > 0, 0, h[..., 3]); png('mao-chave.png', h[:1100, :1700], 1)
# mão com celular
png('mao-celular.png', rd('maofone_rgba.png')[60:1980, :2060], 1)
# sacola com o adesivo da loja
s = rd('sacola_rgba.png'); n = np.zeros(s.shape[:2], np.uint8)
cv2.fillPoly(n, [((np.array([(590,250),(668,232),(676,282),(596,298)]) - (525, 0)) * 1.3315 * (2400 / 1100) + (600, 700)).astype(np.int32)], 255)
n[(s[..., 3] < 252) & (cv2.dilate(n, np.ones((90, 90))) > 0)] = 255; s[..., :3] = cv2.inpaint(s[..., :3], cv2.dilate(n, np.ones((9, 9))), 9, cv2.INPAINT_TELEA)
L = cv2.imread(str(R.parent / 'delivery-ultrapopular-salinas/public/img/logo-disco.png'), cv2.IMREAD_UNCHANGED); D = 760; L = cv2.resize(L[..., :3], (D, D), interpolation=cv2.INTER_AREA)
q = np.zeros((D, D), np.uint8); cv2.circle(q, (D // 2, D // 2), D // 2 - 4, 255, -1, cv2.LINE_AA); cv2.circle(L, (D // 2, D // 2), D // 2 - 16, (235, 245, 250), 9, cv2.LINE_AA)
M = cv2.getRotationMatrix2D((D / 2, D / 2), 4, 1); cx, cy = 1455, 2130; M[:, 2] += (cx - D / 2, cy - D / 2); hw = (s.shape[1], s.shape[0])
q = cv2.warpAffine(q, M, hw).astype(np.float32)[..., None] / 255; L = cv2.warpAffine(L, M, hw).astype(np.float32); l = lum(s); sh = np.clip(l / cv2.GaussianBlur(l, (0, 0), 160), .6, 1.25)[..., None] ** .85
s[..., :3] = np.clip(s[..., :3] * (1 - q) + L * sh * q, 0, 255); png('sacola.png', s[700:3120, :2120], .62)
# casa
jpg('casa.jpg', rd('casa.jpg')[1380:4100, 60:1760], 1500)
# entregador: moto separada da rua, rua sem a moto
g = rd('motoG.jpg'); z = g.shape[1] / 2800; mo = rd('motoc_rgba.png'); al = cv2.resize(mo[..., 3], None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC)
x0, y0 = round(950 * z), round(1080 * z); H, W = al.shape; re = g[y0:y0 + H, x0:x0 + W]; al = al[:re.shape[0], :re.shape[1]]
al = np.clip((al.astype(np.float32) - 30) / 200, 0, 1); al[:, -8:] = 0; rr = np.clip(re.astype(np.float32) * 1.22 + 6, 0, 255)
hsv = cv2.cvtColor(rr.astype(np.uint8), cv2.COLOR_BGR2HSV); mg = (hsv[..., 0] > 145) & (hsv[..., 1] > 90); hsv[..., 0][mg] = 178; rr = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)  # baú no vermelho da marca
MP = lambda pts: (np.array(pts, np.float32) / 2 + (250, 0)) / .8
fora = np.zeros(al.shape, np.uint8); cv2.fillPoly(fora, [MP([(350,530),(690,530),(775,640),(776,722),(735,738),(684,772),(600,775),(520,768),(440,735),(370,725)]).astype(np.int32)], 255); al *= 1 - cv2.GaussianBlur(fora, (0, 0), 2).astype(np.float32) / 255  # nada de celular na mão pilotando
pele = np.zeros(al.shape, np.uint8); cv2.fillPoly(pele, [MP([(672,335),(752,345),(752,440),(800,452),(790,520),(740,480),(685,460),(665,410)]).astype(np.int32)], 255); pele = cv2.GaussianBlur(pele, (0, 0), 5).astype(np.float32)[..., None] / 255
lp = cv2.cvtColor(rr, cv2.COLOR_BGR2GRAY).astype(np.float32)[..., None]; rr = rr * (1 - pele) + np.clip(lp * (.38, .5, .78), 0, 255) * pele
png('moto.png', np.dstack([rr, al * 255]).astype(np.uint8), .8)
w = np.zeros(g.shape[:2], np.uint8); w[y0:y0 + al.shape[0], x0:x0 + al.shape[1]] = al * 255; w = cv2.dilate(w, np.ones((45, 45))) > 10; b = g.astype(np.float32)
for y in np.where(w.any(1))[0]:
    xs = np.where(w[y])[0]; i, j = max(xs[0] - 1, 0), min(xs[-1] + 1, g.shape[1] - 1); t = np.linspace(0, 1, j - i + 1)[:, None]
    A, B = b[y, max(i - 60, 0):i + 1].mean(0), b[y, j:j + 60].mean(0); b[y, i:j + 1] = A * (1 - t) + B * t
bl = cv2.resize(cv2.GaussianBlur(cv2.resize(b, None, fx=.125, fy=.125, interpolation=cv2.INTER_AREA), (0, 0), sigmaX=60, sigmaY=9), (b.shape[1], b.shape[0]), interpolation=cv2.INTER_CUBIC); wf = cv2.GaussianBlur(w.astype(np.float32), (0, 0), 26)[..., None]; b = b * (1 - wf) + bl * wf
jpg('rua.jpg', np.clip(b[500:3938, 100:3900] * 1.08, 0, 255).astype(np.uint8), 3000)
# prateleira ao fundo, fora de foco
p = rd('prat.jpg')[:, 200:1500]; jpg('prateleira.jpg', cv2.GaussianBlur(p, (0, 0), 17), 1200)
# rolo de tinta: máscara com a borda direita falhada
rng = np.random.default_rng(7); H, W = 960, 2400; e = np.zeros(H)
for esc, amp in ((90, 90), (24, 60), (6, 45), (2, 25)): e += np.interp(np.arange(H), np.arange(0, H + esc, esc), rng.uniform(-1, 1, H // esc + 2)[:len(np.arange(0, H + esc, esc))]) * amp
X = np.arange(W)[None]; d = (W - 330 + e[:, None]) - X; cer = cv2.GaussianBlur(rng.uniform(0, 1, (H, W)).astype(np.float32), (0, 0), sigmaX=40, sigmaY=1.4); cer = (cer - cer.min()) / np.ptp(cer)
al = np.clip((d + (cer - .5) * 420) / 30, 0, 1); al[:, :200] = 1; cv2.imwrite(str(O / 'rolo.png'), np.dstack([np.zeros((H, W, 3)), al * 255]).astype(np.uint8), [16, 9])
