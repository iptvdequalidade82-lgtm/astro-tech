"""Logo em alta: recorta o disco do print, amplia e reconstrói as bordas projetando cada pixel nas 3 cores da marca."""
import cv2, numpy as np
im = cv2.imread("assets/cliente/logo-recorte.png")[..., ::-1]
sub = im
r = (sub[..., 0] > 140) & (sub[..., 1] < 90) & (sub[..., 2] < 90)
n, lab, st, _ = cv2.connectedComponentsWithStats(r.astype(np.uint8)); i = 1 + st[1:, 4].argmax(); x, y, w, h = st[i, :4]; print("disco", x, y, w, h)
cx, cy, R = x + w / 2, y + h / 2, (w + h) / 4
S = 4; N = 2 * int(R + 2) * S
M = np.float32([[S, 0, N / 2 - cx * S], [0, S, N / 2 - cy * S]])
big = cv2.warpAffine(sub, M, (N, N), flags=cv2.INTER_LANCZOS4).astype(np.float32)
big = cv2.bilateralFilter(big, 9, 40, 5)
RED = np.median(sub[r], 0); print("vermelho", RED)
yy, xx = np.mgrid[:N, :N]; rad = np.hypot(xx - N / 2, yy - N / 2) / S
d = big - RED
amar = np.array([254, 230, 60.]); WH = np.array([255, 255, 255.])
dy, dw = amar - RED, WH - RED
# separa por matiz: no branco o azul sobe junto com o verde; no amarelo, não
branco = cv2.GaussianBlur((d[..., 2] > 0.55 * d[..., 1]).astype(np.float32), (0, 0), 3) > .5
kw = np.clip((d @ dw) / (dw @ dw), 0, 1); ky = np.clip((d @ dy) / (dy @ dy), 0, 1)
k = np.where(branco, kw, ky); k = cv2.GaussianBlur(k.astype(np.float32), (0, 0), 3.2)
a = np.clip((k - .5) / .10 + .5, 0, 1); a[rad > R - 6] = 0
out = np.zeros((N, N, 4), np.float32)
V = np.array([200, 16, 22.])  # vermelho da fachada, mais vivo que o do print comprimido
base = np.where(branco[..., None], WH, np.array([255, 222, 20.]))
out[..., :3] = V * (1 - a[..., None]) + base * a[..., None]; out[..., 3] = 255
cv2.imwrite("public/img/logo-disco.png", cv2.resize(out, (2048, 2048), interpolation=cv2.INTER_AREA)[..., [2, 1, 0, 3]])
al = np.dstack([base, a * 255]).astype(np.float32); cv2.imwrite("public/img/logo-letras.png", cv2.resize(al, (2048, 2048), interpolation=cv2.INTER_AREA)[..., [2, 1, 0, 3]])
