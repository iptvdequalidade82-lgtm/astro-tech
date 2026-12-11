"""Recorte de produto em fundo branco: preenchimento a partir das bordas + refinamento GrabCut.
Uso: python3 -I scripts/key_white.py entrada.jpg saida.png"""
import sys
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
img = cv2.imread(src)
img = cv2.resize(img, None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4)
h, w = img.shape[:2]
gray = img.min(axis=2).astype(int)
near_white = gray > 238
lab, n = ndimage.label(near_white)
edge_labels = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge_labels))
mask = np.full((h, w), cv2.GC_PR_FGD, np.uint8)
mask[ndimage.binary_erosion(bg, iterations=6)] = cv2.GC_BGD
mask[ndimage.binary_dilation(bg, iterations=6) & ~bg] = cv2.GC_PR_BGD
mask[ndimage.binary_erosion(~bg, iterations=18)] = cv2.GC_FGD
bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(img, mask, None, bgd, fgd, 4, cv2.GC_INIT_WITH_MASK)
fg = (mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)
lab2, n2 = ndimage.label(fg)
sizes = ndimage.sum(fg, lab2, range(1, n2 + 1))
fg = lab2 == (np.argmax(sizes) + 1)
fg = ndimage.binary_fill_holes(fg)
alpha = ndimage.gaussian_filter(fg.astype(float), 1.0)
rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
o = Image.fromarray(np.dstack([rgb, (alpha * 255).astype(np.uint8)]), 'RGBA')
o = o.crop(o.getbbox())
o.save(dst, optimize=True)
print(dst, o.size)
