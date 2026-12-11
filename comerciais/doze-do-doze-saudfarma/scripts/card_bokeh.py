"""Foto de produto na mão -> card com o fundo ainda mais desfocado (some etiqueta de preço da gôndola).
Uso: python3 -I scripts/card_bokeh.py entrada.jpg saida.jpg x0 y0 x1 y1  (caixa do produto+mão, px da foto)"""
import sys, numpy as np, cv2
from scipy import ndimage
src, dst = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = map(int, sys.argv[3:7])
img = cv2.imread(src); h, w = img.shape[:2]
mask = np.zeros((h, w), np.uint8)
b1, f1 = np.zeros((1, 65)), np.zeros((1, 65))
cv2.grabCut(img, mask, (x0, y0, x1 - x0, y1 - y0), b1, f1, 6, cv2.GC_INIT_WITH_RECT)
fg = (mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)
lab, n = ndimage.label(fg); sz = ndimage.sum(fg, lab, range(1, n + 1))
fg = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > sz.max() * 0.05])
fg = ndimage.binary_fill_holes(ndimage.binary_closing(fg, iterations=4))
a = ndimage.gaussian_filter(fg.astype(np.float32), 3.0)[..., None]
bg = cv2.GaussianBlur(img, (0, 0), 22).astype(np.float32) * 0.9
out = img.astype(np.float32) * a + bg * (1 - a)
cv2.imwrite(dst, out.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
cv2.imwrite(dst.replace('.jpg', '-mask.png'), (fg * 255).astype(np.uint8))
print(dst)
