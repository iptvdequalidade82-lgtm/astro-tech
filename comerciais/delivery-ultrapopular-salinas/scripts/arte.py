"""Recortes de produtos e da moto (com a logo da loja no baú)."""
from PIL import Image
I, D = "../institucional-ultrapopular/public/img/", "../delivery-multifarma-quatigua/public/produtos/"
for n, f in {"xampu": D+"clear-men.png", "dental": D+"colgate.png", "hidratante": I+"hidratante.png", "curativo": I+"curativo.png"}.items():
    a = Image.open(f).convert("RGBA"); a = a.crop(a.getchannel("A").point(lambda v: 255*(v > 20)).getbbox()); a.thumbnail((900, 1200), Image.LANCZOS)
    a.save(f"public/img/{n}.png"); print(n, a.size)
m = Image.open(I+"moto.png").convert("RGBA").resize((1940, 1394), Image.LANCZOS)
l = Image.open("public/img/logo-letras.png").crop((90, 590, 1920, 1430)); l.thumbnail((400, 400), Image.LANCZOS)
l = l.transform((420, 260), Image.AFFINE, (1, 0, 0, -.03, 1, 0), Image.BICUBIC)
import sys
m.alpha_composite(l, (int(sys.argv[1]) if len(sys.argv) > 1 else 60, int(sys.argv[2]) if len(sys.argv) > 2 else 235))
m.save("public/img/moto.png"); p = Image.new("RGB", m.size, "#c33"); p.paste(m, (0, 0), m); p.resize((970, 697)).save("/tmp/w/moto.png")
