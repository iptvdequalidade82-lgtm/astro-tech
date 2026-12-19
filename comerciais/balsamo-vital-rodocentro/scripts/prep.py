# Prepara frasco (recorte rembg 3x), logo e fotos de ingredientes.
import sys
from PIL import Image, ImageFilter, ImageOps
import numpy as np
base = sys.argv[1]
# frasco: aparar bbox do alpha + nitidez leve no RGB
f = Image.open(f"{base}/work/frasco-raw.png").convert("RGBA")
a = np.array(f)[:, :, 3]
ys, xs = np.where(a > 8)
f = f.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
rgb = f.convert("RGB").filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=2))
out = rgb.convert("RGBA"); out.putalpha(f.split()[3])
out.save(f"{base}/public/prod/frasco.png"); print("frasco", out.size)
# logo: quadrado original (fundo laranja da marca) em alta
lg = Image.open(f"{base}/assets/cliente/logo-rodocentro.jpg").convert("RGB")
lg.save(f"{base}/public/brand/logo-quadrado.jpg", quality=95)
px = np.array(lg)
print("cantos", px[5,5], px[5,-5], px[-5,5], px[-5,-5], "meio-topo", px[5,540], "meio-base", px[-5,540])
# disco azul: máscara circular (sem o texto curvo)
# fotos: recorte quadrado central 1000px
for n in ["graviola","hibisco","cranberry","chicoria"]:
    im = Image.open(f"{base}/assets/fotos/{n}.jpg").convert("RGB")
    im = ImageOps.fit(im, (1000,1000), Image.LANCZOS, centering=(0.5,0.5))
    im.save(f"{base}/public/fotos/{n}.jpg", quality=92); print(n, im.size)
