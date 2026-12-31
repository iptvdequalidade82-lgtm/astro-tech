"""Texturas próprias: receituário, cupom, rótulos. Nenhum remédio, preço, médico ou número real."""
import math, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = os.environ.get('FONTES', '/tmp/fnt/ttf')
f = lambda n, s: ImageFont.truetype(f'{F}/{n}.ttf', s)
def grao(im, k):
    a = np.asarray(im).astype(float); r = np.random.default_rng(3); n = r.normal(0, k, a.shape[:2]); a += n[..., None]; return Image.fromarray(a.clip(0, 255).astype('uint8'))
def rabisco(d, x, y, w, h, cor, seed, larg=6):
    """Letra de médico: traço contínuo ilegível, de propósito."""
    r = random.Random(seed); pts = []; n = int(w / (h * .32)); fase = 0
    for i in range(n * 14):
        t = i / 14; k = int(t); r2 = random.Random(seed * 99 + k); amp = r2.choice([.28, .3, .34, .8, .3, .95, .3]); e = r2.choice([-1, 1, 1])
        a = (t - k) * 2 * math.pi
        pts.append((x + (t + .34 * math.sin(a)) * h * .32, y - amp * h * (1 - math.cos(a)) / 2 * e + .05 * h * math.sin(t * .7)))
    for i in range(len(pts) - 1): d.line([pts[i], pts[i + 1]], fill=cor, width=int(larg * (0.75 + .4 * math.sin(i * .21) ** 2)), joint='curve')
def receita():
    W, H = 1500, 2100; im = Image.new('RGB', (W, H), '#FBFAF6'); d = ImageDraw.Draw(im); az = '#1C3F94'; ti = '#1d2b57'
    d.rectangle([110, 118, 150, 238], fill='#C4141B'); d.rectangle([70, 158, 190, 198], fill='#C4141B')
    d.text((240, 108), 'RECEITUÁRIO', font=f('fig9', 96), fill='#24304f'); d.text((244, 214), 'Uso oral · Via do paciente', font=f('fig5', 40), fill='#6b7488')
    d.line([70, 300, W - 70, 300], fill='#C4141B', width=7)
    d.text((70, 350), 'Paciente:', font=f('fig7', 42), fill='#6b7488'); d.line([270, 398, W - 70, 398], fill='#c9cdd6', width=3); rabisco(d, 300, 388, 620, 60, az, 5, 6)
    for i in range(4):
        y = 560 + i * 285; d.text((78, y - 72), f'{i+1})', font=f('homemade', 74), fill=az); rabisco(d, 215, y, 640 + 70 * (i % 2), 92, az, 11 + i * 7, 8)
        for q in range(9 - i % 2): d.line([960 + q * 34, y, 976 + q * 34, y], fill=az, width=6)
        d.text((1285, y - 78), ['1 cx', '2 cx', '1 cx', '1 fr'][i], font=f('homemade', 62), fill=az)
        rabisco(d, 260, y + 108, 500 + 60 * (i % 3), 56, az, 31 + i * 5, 6); d.line([215, y + 150, W - 90, y + 150], fill='#e3e5ea', width=3)
    d.line([820, 1890, W - 90, 1890], fill='#8b93a5', width=4); rabisco(d, 880, 1880, 440, 130, az, 77, 8); d.text((985, 1910), 'Assinatura', font=f('fig5', 40), fill='#6b7488')
    grao(im, 2.2).save(A + '/tex/receita.png')
def cupom(titulo='SUA RECEITA', saida='cupom', cor='#C4060A'):
    """Fita comprida; só TOTAL se lê, e o valor fica em aberto."""
    W, H = 1000, 3000; im = Image.new('RGB', (W, H), '#FAF8F3'); d = ImageDraw.Draw(im); t = '#23211f'
    r = random.Random(4); y = 90
    def lin(e, dd, s=54, b=False, yy=None):
        fo = f('monob' if b else 'mono', s); d.text((70, yy or y), e, font=fo, fill=t); d.text((W - 70 - d.textlength(dd, font=fo), yy or y), dd, font=fo, fill=t)
    n = 0; d.text((70, y), titulo, font=f('fig9', 92), fill=t); y += 170
    while n < 4:
        n += 1; lin(f'{n:03d} MEDICAMENTO', 'R$ --,--'); y += 74; lin(f'    {r.choice([1,1,2])} CX x 30 COMP', '', 44); y += 92
        if n == 4: lin('- ' * 22, '', 50); y += 84
    d.line([60, y + 30, W - 60, y + 30], fill=t, width=8); d.line([60, y + 48, W - 60, y + 48], fill=t, width=8)
    d.text((62, y + 90), 'TOTAL', font=f('fig9', 268), fill=t); d.text((66, y + 380), 'DA COMPRA', font=f('fig9', 124), fill=t)
    d.text((66, y + 560), 'R$', font=f('fig9', 200), fill=cor); d.text((400, y + 480), '?', font=f('fig9', 360), fill=cor)
    d.line([60, y + 930, W - 60, y + 930], fill=t, width=8)
    im = im.crop((0, 0, W, y + 1020)); print('cupom', im.size); grao(im, 2).save(f'{A}/tex/{saida}.png')
def rotulo(nome, cor, cor2, l1, l2, l3):
    W, H = 2400, 1100; im = Image.new('RGB', (W, H), '#FFFFFF'); d = ImageDraw.Draw(im)
    for o in (0, 1200):
        d.rectangle([o, 0, o + 1200, 250], fill=cor); d.rectangle([o, 250, o + 1200, 282], fill=cor2)
        d.rounded_rectangle([o + 572, 40, o + 628, 210], 12, fill='#fff'); d.rounded_rectangle([o + 515, 97, o + 685, 153], 12, fill='#fff')
        g = ImageFont.truetype(f'{F}/fig9.ttf', 200); d.text((o + 600, 440), l1, font=g, fill=cor, anchor='mm'); d.text((o + 600, 610), l2, font=f('fig9', 104), fill='#26272b', anchor='mm')
        d.line([o + 270, 700, o + 930, 700], fill='#d9d9dc', width=5); d.text((o + 600, 780), l3, font=f('fig7', 74), fill='#55575f', anchor='mm'); d.rectangle([o, 960, o + 1200, H], fill=cor)
    im.save(f'{A}/tex/rotulo-{nome}.png')
def etiqueta_preco():
    W, H = 1500, 2160; im = Image.new('RGB', (W, H), '#FFFDF8'); d = ImageDraw.Draw(im); c = '#C4060A'
    d.rounded_rectangle([90, 430, W - 90, H - 90], 60, outline=c, width=14)
    d.text((W / 2, 640), 'PREÇO', font=f('fig9', 210), fill='#23211f', anchor='mm'); d.line([260, 800, W - 260, 800], fill='#d8d2c6', width=8)
    d.text((W / 2 - 250, 1330), 'R$', font=f('fig9', 360), fill=c, anchor='mm'); d.text((W / 2 + 320, 1300), '?', font=f('fig9', 800), fill=c, anchor='mm')
    d.text((W / 2, 1880), 'compare antes de comprar', font=f('fig7', 84), fill='#6d675d', anchor='mm'); grao(im, 2).save(A + '/tex/etiqueta-preco.png')
if __name__ == '__main__':
    receita(); cupom(); cupom('OUTRA COTAÇÃO', 'cupom-outra', '#5d5850'); cupom('NOSSA COTAÇÃO', 'cupom-nossa'); etiqueta_preco(); rotulo('capsulas', '#C4060A', '#E5AE2B', '30', 'CÁPSULAS', 'USO ORAL'); rotulo('comprimidos', '#0E4FA8', '#5BB8F0', '60', 'COMPRIMIDOS', 'USO ORAL'); rotulo('xarope', '#D98200', '#8A2F00', '120 ml', 'XAROPE', 'USO ORAL')
