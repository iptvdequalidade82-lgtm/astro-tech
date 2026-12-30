"""Redesenha em vetor a logo da Otifarma a partir do print do WhatsApp (nome inteiro visível; só a base do círculo estava coberta)."""
import sys, numpy as np, potrace
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').crop((55, 310, 830, 526))
K = 6
im = im.resize((im.width * K, im.height * K), Image.LANCZOS)
a = np.asarray(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
lum = a.mean(-1); sat = a.max(-1) - a.min(-1)
H, W = lum.shape; yy, xx = np.mgrid[0:H, 0:W]
preto = (lum < 72) & (yy < 73 * K)
verde = (g - b > 14) & (g - r > 45) & (yy > 70 * K)
branco = (r > 158) & (yy > 70 * K) & (yy < 214 * K)
par = xx < (418 * K - (yy - 76 * K) * 0.36)   # parte do paralelogramo
soma = {'preto': preto, 'verde': (r < 150) & (xx > 173.5 * K) & (xx < 412 * K - (yy - 76 * K) * 0.366) & (yy > 80 * K) & (yy < 208 * K), 'farma': branco & ~par, 'placa': (branco | verde) & par}
def liso(m, s): return np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(s))) > 127
def path(m, s=4, td=60):
    d = ''
    for c in potrace.Bitmap(~liso(m, s)).trace(turdsize=td * K, alphamax=1.0, opttolerance=0.6):
        f = lambda p: f'{p.x / K + 55:.2f} {p.y / K + 310:.2f}'
        d += 'M' + f(c.start_point)
        for q in c.segments: d += ('L' + f(q.c) + 'L' + f(q.end_point)) if q.is_corner else ('C' + f(q.c1) + ' ' + f(q.c2) + ' ' + f(q.end_point))
        d += 'Z'
    return d
D = {k: path(m) for k, m in soma.items()}
import re
# placa e cruz são formas retas: desenhadas à mão nas medidas do print, para as quinas não arredondarem
PLACA = 'M122 385.5L472 385.5L421 523.5L69 523.5Z'
CRUZ = 'M134 385.5H181V435H226V477H181V523.5H134V477H87L103 435H134Z'
nome = f'''<path fill="#FFFFFF" fill-rule="evenodd" d="{PLACA}"/><path fill="#3FA878" d="{CRUZ}"/><path fill="#3FA878" fill-rule="evenodd" d="{D['verde']}"/><path fill="#FFFFFF" fill-rule="evenodd" d="{D['farma']}"/><path fill="#050505" fill-rule="evenodd" d="{D['preto']}"/>'''
sombra = '<filter id="s" x="-5%" y="-5%" width="112%" height="120%"><feDropShadow dx="3" dy="5" stdDeviation="3" flood-color="#0B2C66" flood-opacity=".45"/></filter>'
circ = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 6 860 860"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4190E8"/><stop offset=".52" stop-color="#3E8DE6"/><stop offset="1" stop-color="#1F5CB4"/></linearGradient>{sombra}</defs><circle cx="432" cy="436" r="429" fill="url(#g)"/><circle cx="432" cy="436" r="415" fill="none" stroke="#fff" stroke-width="4.5"/><g filter="url(#s)">{nome}</g></svg>'''
open(out + '/logo-circulo.svg', 'w').write(circ)
open(out + '/logo-nome.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 312 750 220">{nome}</svg>')
