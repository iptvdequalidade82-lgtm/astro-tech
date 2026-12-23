"""Gera todos os recortes de public/img e public/obj a partir de assets/.
Uso: python scripts/arte.py [sofa] [mulher] [logo] [objetos] [produtos]   (sem argumento = tudo)
Coordenadas dos polígonos: pixels da foto original."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

RAIZ = Path(__file__).resolve().parent.parent
FOTOS, IMG, OBJ = RAIZ / 'assets/fotos', RAIZ / 'public/img', RAIZ / 'public/obj'


def blur(a, s):
    return nd.gaussian_filter(a.astype(np.float32), s)


def poligono(tam, pts, suave=1.0):
    """Máscara 0..1 de um polígono, com borda antisserrilhada."""
    m = Image.new('L', tam, 0)
    ImageDraw.Draw(m).polygon([tuple(p) for p in pts], fill=255)
    return blur(np.asarray(m), suave) / 255


def rampa(v, xs, cores):
    """Mapeia a luminância v (0..255) numa rampa de cores."""
    return np.stack([np.interp(v, xs, [c[k] for c in cores]) for k in range(3)], -1).astype(np.float32)


def salva(rgb, a, destino, larg=None, qual=None):
    im = np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 1) * 255]).round().astype(np.uint8)
    im[im[..., 3] == 0] = 0
    im = Image.fromarray(im, 'RGBA')
    if larg:
        im = reduz(im, larg)
    im.save(destino, optimize=False, compress_level=7)
    print(destino.relative_to(RAIZ), im.size)
    return im


def reduz(im, larg):
    return im.convert('RGBa').resize((larg, round(im.height * larg / im.width)), Image.LANCZOS).convert('RGBA')


# ------------------------------------------------------------------ sofá
SX0, SY0, SX1, SY1 = 181, 243, 3233, 1268  # moldura do sofá na foto
SW, SH = SX1 - SX0, SY1 - SY0
INCLINA = 18  # a foto tem o sofá levemente torto: o lado direito desce isto
ALMOFADA_ESQ = [(245, 458), (262, 449), (290, 436), (318, 427), (340, 422), (339, 410), (350, 406), (395, 400), (418, 406), (440, 415), (500, 446), (550, 480), (612, 520),
                (650, 555), (675, 590), (690, 630), (697, 680), (696, 750), (684, 768), (674, 808), (666, 813), (656, 808), (640, 798), (600, 785),
                (540, 764), (480, 733), (440, 700), (400, 654), (360, 607), (320, 568), (290, 530), (265, 486)]
# costura da frente do assento: o que fica abaixo dela passa na frente da mulher, que assim afunda na almofada
COSTURA = [(312, 824), (420, 823), (700, 818), (850, 812), (1050, 808), (1210, 810), (1232, 815), (1262, 816), (1350, 806), (1500, 802), (1750, 799), (2100, 797),
           (2146, 803), (2164, 803), (2200, 797), (2450, 791), (2800, 795), (3062, 800)]


def sofa():
    src = np.asarray(Image.open(FOTOS / 'src_sofaC.jpg').convert('RGB')).astype(np.float32)
    a = np.asarray(Image.open(FOTOS / 'mask_sofaC.png')).astype(np.float32) / 255
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w]
    src = np.stack([blur(src[..., k], 0.7) for k in range(3)], -1)
    mx, mn = src.max(-1), src.min(-1)
    azul = src[..., 2] - src[..., 0]

    # frestas entre os encostos: mar aparecendo -> fundo escuro do sofá
    for x0, x1, y0, y1 in [(1240, 1268, 440, 570), (2010, 2040, 420, 560)]:
        z = (xx > x0) & (xx < x1) & (yy > y0) & (yy < y1)
        mar = nd.binary_dilation(z & ((azul > -25) | (a < 0.6)), iterations=2) & z
        k = np.clip(blur(mar, 1.8) * 1.25, 0, 1)[..., None]
        src = src * (1 - k) + np.array([34, 3, 5], np.float32) * k
        a = np.maximum(a, blur(nd.binary_dilation(z, iterations=1), .6) * (blur(mar, 2) > .02))

    # tecido: rampa própria, do sombreado ao vermelho da marca
    lum = src[..., 0] * .8 + src[..., 1] * .1 + src[..., 2] * .1
    tecido = rampa(lum, [0, 18, 60, 105, 140, 165, 200, 255],
                   [(18, 0, 2), (34, 1, 3), (104, 3, 8), (172, 4, 11), (218, 7, 14), (238, 22, 24), (250, 62, 56), (255, 120, 110)])
    croma = (mx - mn) / np.maximum(mx, 1)
    e_metal = np.maximum(poligono((w, h), [(3150, 594), (3212, 594), (3236, 1290), (3164, 1290)], .8),
                         poligono((w, h), [(150, 628), (238, 628), (238, 1100), (150, 1100)], .8)) * (croma < .45)
    e_metal = blur(nd.binary_opening(e_metal > .5, iterations=2), 1.0)
    metal = np.repeat((mx * .5 + mn * .5)[..., None], 3, -1) * np.array([1.12, 1.10, 1.08]) * 1.38
    cor = tecido * (1 - e_metal[..., None]) + metal * e_metal[..., None]

    # borda para dentro, some a franja azul do mar
    a = np.clip((blur(a, 1.0) - .45) / .45, 0, 1)

    # endireita
    dy = INCLINA * (xx - SX0) / SW
    def endireita(m):
        return nd.map_coordinates(m, [yy - dy, xx], order=1, mode='nearest')
    a = endireita(a)
    cor = np.stack([endireita(cor[..., k]) for k in range(3)], -1)

    # pés: placa da direita é real; os outros três saem dela
    chao = SY1
    a[1000:, :3100] = 0
    a[(yy > 975 + 8) & (xx < 3140)] = 0
    a[(yy > 969) & (xx > 2935) & (xx < 3062)] = 0
    y_t, y_b = 640, 1262
    n = y_b - y_t
    ys = np.arange(n)
    tira = np.stack([[np.interp(np.linspace(0, 1, 60) * 38 + 3167 + (y / 672) * 21, np.arange(w), cor[y_t + y, :, k]) for k in range(3)] for y in ys])
    tira = tira.transpose(0, 2, 1)[:, ::-1]  # espelhada

    def pe(x0, x1, y0, y1, luz, sombra_topo):
        L, A = x1 - x0, y1 - y0
        t = np.asarray(Image.fromarray(np.clip(tira, 0, 255).astype(np.uint8)).resize((L, A), Image.LANCZOS)).astype(np.float32) * luz
        if sombra_topo:
            t *= np.interp(np.arange(A), [0, sombra_topo], [.35, 1])[:, None, None]
        t[:, :3] *= .82
        t[:, -3:] *= .78
        return t

    base = np.zeros((h, w, 3), np.float32); ba = np.zeros((h, w), np.float32)
    for x0, x1, luz in [(343, 391, .62), (2996, 3044, .62)]:
        base[940:chao, x0:x1] = pe(x0, x1, 940, chao, luz, 110)
        ba[940:chao, x0:x1] = 1
    cor = cor * a[..., None] + base * (1 - a[..., None])
    a = np.maximum(a, ba)
    cor[632:chao, 189:238] = pe(189, 238, 632, chao, 1.0, 0)
    a[632:chao, 189:238] = 1
    a[612:, 3157:] = 0
    cor[612:chao, 3157:3207] = pe(3157, 3207, 612, chao, 1.0, 0)
    a[612:chao, 3157:3207] = 1
    a[640:chao, :189] = 0
    a[:, :184] = 0

    # luz de recorte: fio claro no contorno de cima, para soltar do fundo vermelho
    topo = np.clip(a - np.roll(blur(a, 2.5), 7, 0), 0, 1) * (yy < 700)
    fio = blur(topo, 1.5)[..., None] * .55 * np.clip(1 - e_metal[..., None], 0, 1)
    cor = cor * (1 - fio) + np.array([255, 118, 96], np.float32) * fio

    rec = (slice(SY0, SY1), slice(SX0, SX1))
    base_im = salva(cor[rec], a[rec], IMG / 'sofa.png', 2700)

    # frente: almofada solta + braço esquerdo + borda do assento
    almof = endireita(poligono((w, h), ALMOFADA_ESQ, .8))
    almof = np.clip((almof - .5) / .5, 0, 1)
    lip = endireita(poligono((w, h), COSTURA + [(3062, 990), (312, 990)], .8))
    braco = endireita(poligono((w, h), [(150, 560), (240, 574), (315, 576), (331, 586), (338, 640), (349, 770), (318, 800), (312, 830), (312, 990), (150, 990)], .8))
    frente = np.maximum.reduce([almof, lip, braco]) * a
    salva(cor[rec], frente[rec], IMG / 'sofa-frente.png', 2700)
    sombras(base_im.getchannel('A'))


# folga da moldura da sombra em relação à do sofá (fração da largura e da altura)
FOLGA_X, FOLGA_Y = .1, .22


def sombras(alfa):
    """Sombra no chão (moldura do sofá + folga) e sombra do sofá na parede."""
    L = 1350; H = round(L * SH / SW)
    al = np.asarray(alfa.resize((L, H), Image.LANCZOS)).astype(np.float32) / 255
    px, py = round(L * FOLGA_X), round(H * FOLGA_Y)
    W2, H2 = L + 2 * px, H + py
    yy, xx = np.mgrid[0:H2, 0:W2]
    chao = H
    cx = W2 / 2
    s = np.zeros((H2, W2), np.float32)
    # o vão embaixo do sofá é escuro lá atrás e clareia até passar dos pés
    fundo = H * .64
    v = np.clip((yy - fundo) / (H * .50), 0, 1)
    lado = np.clip((L * .53 - np.abs(xx - cx)) / (L * .07), 0, 1)
    s = .50 * (1 - v * v * (3 - 2 * v)) * (lado * lado * (3 - 2 * lado)) * (yy > fundo)
    s = blur(s, 9)
    # contato nos quatro pés
    for x in (213, 367, 3020, 3202):
        X = px + (x - SX0) / SW * L
        s += .5 * np.exp(-(((xx - X) / 26) ** 2 + ((yy - chao) / 7) ** 2))
    s = np.clip(s, 0, .82)
    s *= np.clip((H2 - 2 - yy) / 20, 0, 1)
    salva(np.broadcast_to(np.array([44, 8, 2], np.float32), (H2, W2, 3)), s, IMG / 'sofa-sombra.png')

    m = 140
    g = np.zeros((H + 2 * m, L + 2 * m), np.float32)
    g[m:m + H, m:m + L] = al
    g[m + int(H * .7):, :] = 0
    g = np.clip(blur(g, 34) * 1.1, 0, 1)
    salva(np.broadcast_to(np.array([60, 6, 0], np.float32), g.shape + (3,)), g * .5, IMG / 'parede-sombra.png')


# ------------------------------------------------------------------ mulher
OURO = ([0, 25, 55, 85, 120, 160, 210, 255],
        [(48, 24, 0), (96, 56, 2), (158, 104, 8), (205, 148, 16), (232, 184, 32), (244, 203, 62), (252, 224, 120), (255, 240, 180)])


def carrega(chave):
    rgb = np.asarray(Image.open(FOTOS / f'src_{chave}.jpg').convert('RGB'))
    a = np.asarray(Image.open(FOTOS / f'mask_{chave}.png').convert('L'))
    return rgb, a


def cor_quente(c):
    """Tira o véu azulado: ponto preto por canal, leve ganho quente e curva em S suave. Igual em todas as poses."""
    pr, br = np.array([9, 22, 34], np.float32), np.array([238, 240, 240], np.float32)
    v = np.clip((c - pr) / (br - pr), 0, 1.06)
    v = v * np.array([1.02, 1.0, .965], np.float32)
    v = np.clip(v, 0, 1)
    v = v * .72 + (v * v * (3 - 2 * v)) * .28
    v = v ** .93
    l = v @ np.array([.3, .59, .11], np.float32)
    v = l[..., None] + (v - l[..., None]) * 1.1
    return np.clip(v, 0, 1) * 255


def sem_franja(rgb, a):
    """Cor de primeiro plano estimada na borda, para não trazer o tijolo cinza da foto."""
    from pymatting import estimate_foreground_ml
    return estimate_foreground_ml(rgb.astype(np.float64) / 255, a.astype(np.float64), n_big_iterations=3).astype(np.float32) * 255


# contorno do cabelo na foto: ali a máscara folgada dá lugar a um recorte fio a fio (o resto do contorno só entra 2 px)
CABELO = {
    'susto': [(1300, 200), (2700, 200), (2700, 940), (2490, 985), (2300, 1000), (1700, 1040), (1490, 1030), (1300, 1000)],
    'rindo': [(1560, 330), (2560, 330), (2560, 975), (1960, 975), (1960, 640), (1720, 540), (1665, 478), (1560, 478)],
    'celular': [(1900, 370), (2900, 370), (2900, 975), (2300, 975), (2300, 700), (2100, 580), (2010, 532), (1900, 532)],
}


def fios(rgb, al, pts, dentro=46, fora=34):
    """Alfa por fio de cabelo dentro do polígono, resolvido na foto a partir de uma faixa de dúvida em volta da borda."""
    from pymatting import estimate_alpha_cf
    H, W = al.shape
    zona = poligono((W, H), pts, 5)
    x0, x1 = max(0, min(x for x, _ in pts)), min(W, max(x for x, _ in pts))
    y0, y1 = max(0, min(y for _, y in pts)), min(H, max(y for _, y in pts))
    c = (slice(y0, y1), slice(x0, x1))
    m = al[c] > .5
    d = nd.distance_transform_edt(np.pad(m, 1, mode='edge'))[1:-1, 1:-1]
    e = nd.distance_transform_edt(~m)
    tri = np.where(m, np.where(d > dentro, 1., .5), np.where(e > fora, 0., .5))
    tri[(zona[c] < .02)] = np.clip(np.round(al[c][zona[c] < .02]), 0, 1)
    novo = estimate_alpha_cf(rgb[c].astype(np.float64) / 255, tri).astype(np.float32)
    novo = np.clip((novo - .16) / .76, 0, 1) * np.clip((24 - e) / 12, 0, 1)  # junta de tijolo longe do cabelo não é fio
    al = al.copy()
    z = zona[c]
    al[c] = al[c] * (1 - z) + novo * z
    return al


def para_ouro(rgb):
    lum = rgb @ np.array([.2, .7, .1], np.float32)
    return rampa(lum * 1.12, *OURO)


def almofada_ouro(larg, espelha=True):
    """A almofada solta do próprio sofá, em ouro, para ela se apoiar."""
    src = np.asarray(Image.open(FOTOS / 'src_sofaC.jpg').convert('RGB')).astype(np.float32)
    sem_aba = [k for k in ALMOFADA_ESQ if k not in ((318, 427), (340, 422), (339, 410), (350, 406))]
    al = np.clip((poligono((src.shape[1], src.shape[0]), sem_aba, .8) - .5) / .5, 0, 1)
    rec = (slice(395, 818), slice(240, 702))
    src, al = src[rec], al[rec]
    lum = blur(src[..., 0], .8)
    cor = rampa(lum, [0, 40, 90, 130, 165, 185, 220], [(60, 30, 0), (104, 62, 3), (172, 116, 10), (216, 162, 22), (235, 189, 38), (244, 204, 66), (255, 232, 140)])
    im = Image.fromarray(np.dstack([cor, al * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    if espelha:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    return reduz(im, larg)


# caixa = recorte na foto; assento = linha da foto que encosta na costura do sofá
POSES = {
    'pernas-pro-alto': dict(chave='OAjLIjuuwX0', caixa=(540, 215, 2940, 2030), assento=1962, larg=2400,
                            tira=[[(1795, 1440), (1862, 1440), (1868, 1475), (1880, 1500), (1868, 1520), (1795, 1520)]],
                            zona=[(2270, 2035), (2282, 2003), (2310, 1974), (2320, 1953), (2332, 1920), (2345, 1878), (2352, 1828), (2362, 1803), (2378, 1774), (2407, 1740), (2453, 1723), (2499, 1704), (2549, 1679), (2587, 1639), (2641, 1597), (2680, 1573), (2712, 1556), (2762, 1547), (2788, 1522), (2795, 1480), (2870, 1470), (2890, 1800), (2500, 2040)],
                            almofada=[(2280, 2012), (2330, 1880), (2500, 1740), (2700, 1600), (2852, 1590), (2862, 1690), (2838, 1790), (2770, 1890), (2660, 1975), (2520, 2030), (2280, 2030)]),
    'deitada': dict(chave='0j2sFmCGhY4', caixa=(180, 920, 2880, 1850), assento=1782, larg=2400,
                    tira=[[(1735, 1262), (1752, 1262), (1790, 1303), (1735, 1310)]],
                    zona=[(2205, 1860), (2209, 1826), (2247, 1789), (2257, 1759), (2272, 1726), (2282, 1688), (2292, 1647), (2303, 1618), (2322, 1590), (2347, 1573), (2388, 1570), (2407, 1558), (2426, 1539), (2451, 1518), (2476, 1498), (2513, 1475), (2538, 1452), (2563, 1424), (2597, 1399), (2626, 1382), (2651, 1367), (2684, 1357), (2699, 1322), (2697, 1290), (2715, 1262), (2800, 1262), (2810, 1600), (2500, 1860)],
                    almofada=[(2210, 1830), (2280, 1690), (2500, 1520), (2700, 1420), (2775, 1400), (2790, 1500), (2770, 1610), (2700, 1715), (2590, 1800), (2440, 1850), (2210, 1850)]),
    'celular': dict(chave='5IDx9CG_mqM', caixa=(0, 360, 2960, 1890), assento=1824, larg=2400, tira=[[(2646, 1215), (2700, 1215), (2700, 1390), (2632, 1390)],
                                                                       [(2280, 1640), (2298, 1652), (2330, 1655), (2330, 1695), (2262, 1695)]],
                    sem_verde=[(2150, 1536), (2173, 1550), (2199, 1563), (2216, 1580), (2239, 1600), (2253, 1614), (2273, 1634), (2293, 1654), (2307, 1669), (2330, 1680), (2330, 1880), (1992, 1880), (1998, 1790), (2001, 1757), (2009, 1720), (2014, 1691), (2024, 1666), (2047, 1634), (2073, 1606), (2099, 1580), (2127, 1557)], ouro=(1968, 1225, 830),
                    remenda=[(590, 1690), (740, 1690), (740, 1750), (590, 1750)]),
    'rindo': dict(chave='zD80D_--jJ0', caixa=(0, 360, 2560, 1900), assento=1830, larg=2400, tira=[[(1920, 1616), (1940, 1628), (1968, 1633), (1968, 1675), (1905, 1675)]],
                  sem_verde=[(1810, 1521), (1829, 1527), (1849, 1543), (1877, 1556), (1891, 1580), (1906, 1601), (1917, 1611), (1931, 1626), (1944, 1641), (1970, 1660), (1970, 1880), (1608, 1880), (1611, 1823), (1616, 1800), (1627, 1774), (1626, 1749), (1629, 1723), (1636, 1691), (1651, 1663), (1674, 1637), (1703, 1606), (1731, 1580), (1763, 1556), (1791, 1534)], ouro=(1598, 1235, 830),
                  remenda=[(215, 1700), (285, 1700), (285, 1755), (215, 1755)]),
}


def recorta(nome, p):
    rgb, a = carrega(p['chave'])
    h, w = a.shape
    x0, y0, x1, y1 = p['caixa']
    W, H = x1 - x0, y1 - y0
    img = np.zeros((H, W, 3), np.uint8); al = np.zeros((H, W), np.float32)
    sx, sy = min(x1, w) - x0, min(y1, h) - y0
    img[:sy, :sx] = rgb[y0:y0 + sy, x0:x0 + sx]
    al[:sy, :sx] = a[y0:y0 + sy, x0:x0 + sx] / 255
    del rgb, a

    def loc(pts):
        return [(x - x0, y - y0) for x, y in pts]
    for t in p['tira']:
        al *= 1 - poligono((W, H), loc(t), 1)
    if 'remenda' in p:
        # resto da manta clara aparecendo entre as pernas
        z = poligono((W, H), loc(p['remenda']), 1)
        claro = nd.binary_dilation((z > .5) & ((img.max(-1) > 78) | (al < .95)), iterations=7)
        idx = nd.distance_transform_edt(claro, return_distances=False, return_indices=True)
        k = blur(claro, 2)[..., None]
        img = (img * (1 - k) + blur(img[tuple(idx)].astype(np.float32), (3, 3, 0)) * k).astype(np.uint8)
        al = np.maximum(al, nd.binary_dilation(claro, iterations=2))
    if p.get('sem_verde'):
        # a almofada verde sai inteira: outra, em ouro, entra por trás
        al = al * (1 - poligono((W, H), loc(p['sem_verde']), 1.2))
    # maior peça só: some com ciscos
    rot, n = nd.label(al > .4)
    if n > 1:
        t = nd.sum(al > .4, rot, range(1, n + 1))
        bom = np.isin(rot, 1 + np.flatnonzero(t > 6000))
        al *= nd.binary_dilation(bom, iterations=3)
    al = np.where(nd.binary_fill_holes(al > .5) & (al < 1) & (nd.binary_erosion(nd.binary_fill_holes(al > .5), iterations=8)), 1, al) if nome in ('celular', 'rindo') else al
    justa = np.clip((blur(al, 1.3) - .55) / .4, 0, 1)
    al = fios(img, justa, loc(CABELO[nome]), 52 if nome == 'susto' else 46) if nome in CABELO else justa
    cor = sem_franja(img, al)
    return cor, al, loc, (W, H)


def monta(nome, p):
    cor, al, loc, (W, H) = recorta(nome, p)
    q = cor_quente(cor)
    yy, xx = np.mgrid[0:H, 0:W]
    if 'almofada' in p:
        zona = np.clip((poligono((W, H), loc(p['almofada']), 16) - .5) * 12 + .5, 0, 1)
        gv = poligono((W, H), loc(p['zona']), 1.4)
        ouro = para_ouro(cor)
        # completa a parte de baixo que a manta escondia
        so = (gv > .9) & (al > .95)
        so = nd.binary_erosion(so, iterations=6)
        idx = nd.distance_transform_edt(~so, return_distances=False, return_indices=True)
        ext = np.stack([blur(ouro[..., k][tuple(idx)], 14) for k in range(3)], -1)
        yb = np.interp(xx[0], [q_[0] - x0_(p) for q_ in p['almofada'][5:]][::-1], [q_[1] - p['caixa'][1] for q_ in p['almofada'][5:]][::-1])
        esc = np.clip((yb[None] - yy) / 130, 0, 1) ** .8
        grao = np.random.default_rng(7).normal(0, 2.2, (H, W)).astype(np.float32)
        ext = ext * (.5 + .5 * esc)[..., None] + blur(grao, .7)[..., None] * 2
        q = q * (1 - gv[..., None]) + ouro * gv[..., None]
        # emenda larga entre o tecido real e o completado
        d = nd.distance_transform_edt(nd.binary_erosion((al > .97), iterations=3))
        miolo = nd.distance_transform_edt(zona > .5)
        real = np.clip(d / 26, 0, 1)
        real = real * real * (3 - 2 * real)
        w_ = np.where((gv > .5) | (al < .97), np.clip(miolo / 12, 0, 1), 0)
        w_ = blur(w_, 2)
        real = al * (1 - w_) + np.minimum(real, al) * w_
        q = q * real[..., None] + ext * (1 - real[..., None])
        al = np.maximum(al, zona)
    if 'ouro' in p:
        gx, gy, gl = p['ouro']
        im = np.asarray(almofada_ouro(gl)).astype(np.float32)
        c2 = np.zeros((H, W, 3), np.float32); a2 = np.zeros((H, W), np.float32)
        X, Y = gx - p['caixa'][0], gy - p['caixa'][1]
        hh, ww = min(im.shape[0], H - Y), min(im.shape[1], W - X)
        c2[Y:Y + hh, X:X + ww] = im[:hh, :ww, :3]
        a2[Y:Y + hh, X:X + ww] = im[:hh, :ww, 3] / 255
        # sombra dela na almofada
        s = blur(np.roll(np.roll(al, 16, 0), 20, 1), 22) * .62
        s = 1 - (1 - s) * (1 - blur(np.roll(al, 9, 0), 8) * .5)
        c2 = c2 * (1 - s[..., None]) + np.array([70, 34, 0], np.float32) * s[..., None]
        q = q * al[..., None] + c2 * (1 - al[..., None])
        al = np.maximum(al, a2)
    return q, al, (W, H)


def x0_(p):
    return p['caixa'][0]


def sombra_no_sofa(al, assento):
    """Contato no assento + sombra leve no encosto, já dentro do recorte."""
    H, W = al.shape
    yy = np.arange(H, dtype=np.float32)[:, None]
    contato = blur(np.roll(al, 26, 0), 26) * np.interp(yy, [assento - 190, assento - 40], [0, .78])
    curto = blur(np.roll(al, 10, 0), 9) * np.interp(yy, [assento - 120, assento - 30], [0, .5])
    encosto = blur(np.roll(np.roll(al, 22, 0), 26, 1), 24) * np.interp(yy, [assento - 560, assento - 430, assento - 150], [0, .34, .34])
    s = 1 - (1 - contato) * (1 - curto) * (1 - encosto)
    borda = np.minimum(np.minimum(np.arange(W), W - 1 - np.arange(W)) / 40, 1)[None]
    return np.clip(s * borda, 0, .86)


def com_sombra(q, al, s):
    a = al + s * (1 - al)
    c = (q * al[..., None] + np.array([40, 0, 2], np.float32) * (s * (1 - al))[..., None]) / np.maximum(a, 1e-4)[..., None]
    return c, a


JOELHO = (1490, 1150)
CANELA = [(900, 200), (1140, 200), (1200, 600), (1560, 1000), (1640, 1090), (1640, 1240), (1430, 1240), (1290, 1160), (1100, 860), (980, 700), (880, 660)]


def mulher(so=None):
    for nome, p in POSES.items():
        if so and nome not in so:
            continue
        q, al, (W, H) = monta(nome, p)
        x0, y0 = p['caixa'][:2]
        s = sombra_no_sofa(al, p['assento'] - y0)
        if nome == 'pernas-pro-alto':
            yy, xx = np.mgrid[0:H, 0:W]
            jx, jy = JOELHO[0] - x0, JOELHO[1] - y0
            loc = [(x - x0, y - y0) for x, y in CANELA]
            # contorno de cima da perna da frente
            pf = [(1180, 1190), (1250, 1168), (1290, 1154), (1330, 1136), (1390, 1118), (1435, 1112), (1490, 1130), (1530, 1165), (1556, 1217), (1562, 1235)]
            frente_y = np.interp(xx[0] + x0, [k[0] for k in pf], [k[1] for k in pf]) - y0
            na_frente = blur((yy > frente_y[None]) & (xx + x0 < 1562), 1.0)
            eixo = np.array([1100 - 1490, 700 - 1150], np.float32); eixo /= np.hypot(*eixo)
            d = (xx - jx) * eixo[0] + (yy - jy) * eixo[1]
            folga = blur((yy > frente_y[None] - 10) & (xx + x0 < 1574), 1.0)
            canela = poligono((W, H), loc, 1.0) * (1 - folga) * al
            inteira = poligono((W, H), loc, 1.0) * al
            # por baixo da perna da frente a canela continua, para não abrir fresta no giro
            dura = nd.binary_erosion(canela > .95, iterations=5)
            idx = nd.distance_transform_edt(~dura, return_distances=False, return_indices=True)
            ext = np.stack([blur(q[..., k][tuple(idx)], 5) for k in range(3)], -1)
            sob = poligono((W, H), [(x - x0, y - y0) for x, y in [(1296, 1128), (1400, 1085), (1500, 1090), (1590, 1150), (1595, 1230), (1430, 1230)]], 1.5) * folga
            c1 = q * (1 - sob[..., None]) + ext * sob[..., None]
            a1 = np.clip(canela + sob, 0, 1) * np.clip((d + 62) / 40, 0, 1)
            salva(c1, a1, IMG / f'{nome}-perna.png', p['larg'])
            # corpo: a canela sai, com passagem suave em cima do joelho
            passa = np.clip((d - 8) / 46, 0, 1)
            passa = passa * passa * (3 - 2 * passa)
            tira = blur(nd.binary_dilation(inteira > .02, iterations=3), .8) * passa * (1 - na_frente)
            al = al * (1 - tira)
        if nome == 'deitada':
            # sem a sombra do sofá, para a queda no ar
            salva(q, al, IMG / 'deitada-solta.png', p['larg'])
        c, a = com_sombra(q, al, s)
        salva(c, a, IMG / f'{nome}.png', p['larg'])
        print('   proporcao', round(W / H, 4), 'assento a', round((H - (p['assento'] - y0)) / W, 4), 'da largura acima da base')
    for nome, chave, caixa in [('susto', '3eutJ-zj2Ns', (720, 240, 3340, 2138)), ('caneca', 'tB76yZqD9TA', (0, 340, 3800, 2138))]:
        p = dict(chave=chave, caixa=caixa, tira=[])
        cor, al, loc, (W, H) = recorta(nome, p)
        q = cor_quente(cor)
        salva(q, al, IMG / f'{nome}.png', 2400)
        print('   proporcao', round(W / H, 4))


# ------------------------------------------------------------------ logo
def contornos(m, nivel=.5):
    """Marching squares: contornos fechados (x, y) da cobertura m na altura `nivel`, com precisão de subpixel."""
    m = np.pad(m, 1)
    H, W = m.shape
    liga = {}

    def aresta(y0, x0, y1, x1):
        a, b = m[y0, x0], m[y1, x1]
        t = (nivel - a) / (b - a)
        return (x0 + (x1 - x0) * t - .5, y0 + (y1 - y0) * t - .5)
    for y, x in zip(*np.nonzero(nd.maximum_filter(m, 3)[:-1, :-1] > nivel)):
        c = [m[y, x] > nivel, m[y, x + 1] > nivel, m[y + 1, x + 1] > nivel, m[y + 1, x] > nivel]
        if all(c) or not any(c):
            continue
        ar = [(y, x, y, x + 1), (y, x + 1, y + 1, x + 1), (y + 1, x, y + 1, x + 1), (y, x, y + 1, x)]
        cruza = [k for k in range(4) if c[k] != c[(k + 1) % 4]]
        pares = [cruza] if len(cruza) == 2 else ([(0, 1), (2, 3)] if m[y:y + 2, x:x + 2].mean() > nivel and c[0] else [(3, 0), (1, 2)])
        for a, b in pares:
            liga.setdefault(ar[a], []).append(ar[b])
            liga.setdefault(ar[b], []).append(ar[a])
    saida = []
    while liga:
        ini = next(iter(liga)); ant = None; k = ini; cam = []
        while True:
            cam.append(k)
            viz = liga.pop(k)
            prox = [v for v in viz if v != ant and v in liga]
            if not prox:
                break
            ant, k = k, prox[0]
        if len(cam) > 8:
            saida.append(np.array([aresta(*k) for k in cam]))
    return saida


def cobertura(p, caixa, sub=16):
    """Quanto de cada pixel de `caixa` (x0, y0, x1, y1) o polígono p cobre."""
    x0, y0, x1, y1 = caixa
    t = Image.new('L', ((x1 - x0) * sub, (y1 - y0) * sub))
    ImageDraw.Draw(t).polygon([tuple(v) for v in np.round((p - (x0, y0)) * sub - .5).tolist()], fill=1)
    return np.asarray(t).reshape(y1 - y0, sub, x1 - x0, sub).mean((1, 3))


# curvas miúdas que parecem canto (px do recorte do logo)
CURVAS = [(204.4, 74.6), (193.7, 58), (188.4, 65), (680, 213.5), (615, 213), (733, 81.5)]


def firma(c, m, passo=.25):
    """Alisa o contorno e devolve o canto vivo onde ele existe na arte: só fica o canto que aproxima o desenho da imagem m."""
    f = np.vstack([c, c[:1]])
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(f, axis=0).T))]
    n = max(24, int(s[-1] / passo))
    u = np.linspace(0, s[-1], n, endpoint=False)
    p = np.stack([np.interp(u, s, f[:, k]) for k in (0, 1)], -1)
    p = nd.gaussian_filter1d(p, .5 / passo, axis=0, mode='wrap')
    longe, perto = round(3.4 / passo), round(1.4 / passo)
    i = np.arange(n)
    e, d = p[(i - perto) % n] - p[(i - longe) % n], p[(i + longe) % n] - p[(i + perto) % n]
    ang = np.degrees(np.abs(np.arctan2(e[:, 0] * d[:, 1] - e[:, 1] * d[:, 0], (e * d).sum(1))))

    def reta(ix):
        q = p[ix % n]; o = q.mean(0)
        return o, np.linalg.svd(q - o)[2][0]
    novo, cantos = p.copy(), []
    for k in np.flatnonzero((ang > 32) & (ang >= nd.maximum_filter1d(ang, round(2 / passo), mode='wrap'))):
        oe, de = reta(np.arange(k - longe, k - perto + 1)); od, dd = reta(np.arange(k + perto, k + longe + 1))
        det = de[0] * dd[1] - de[1] * dd[0]
        if abs(det) < .3:
            continue
        q = oe + de * (((od[0] - oe[0]) * dd[1] - (od[1] - oe[1]) * dd[0]) / det)
        if np.hypot(*(q - p[k])) > 1.6 or min(np.hypot(*(q - v)) for v in CURVAS) < 2.2:
            continue
        ix = np.arange(k - perto, k + perto + 1)
        a, b = p[ix[0] % n], p[ix[-1] % n]
        v = np.linspace(0, 1, len(ix))[:, None]
        t = novo.copy()
        t[ix % n] = np.where(v < .5, a + (q - a) * v * 2, q + (b - q) * (v * 2 - 1))
        cx, cy = np.floor(p[k]).astype(int)
        cxa = (max(cx - 3, 0), max(cy - 3, 0), min(cx + 4, m.shape[1]), min(cy + 4, m.shape[0]))
        alvo = m[cxa[1]:cxa[3], cxa[0]:cxa[2]]
        if (alvo.shape[0] == 0) or (alvo.shape[1] == 0):
            continue
        # contorno interno (vazado) cobre o que na imagem é vazio
        dentro = np.corrcoef(cobertura(novo, cxa).ravel(), alvo.ravel())[0, 1] > 0
        alvo = alvo if dentro else 1 - alvo
        erro = lambda g: np.square(blur(cobertura(g, cxa), .35) - alvo).sum()
        # letra grande: ângulo basta; miúda: a curva fechada engana, então a imagem decide
        grande = np.ptp(c[:, 1]) > 30 or (np.ptp(c[:, 1]) > 17 and np.ptp(c[:, 0]) < 23)
        if ang[k] > 64 if grande else (ang[k] > 72 and np.hypot(*(q - p[k])) < 1.15 and erro(t) < erro(novo) * 1.15):
            novo = t; cantos.append(int((k) % n))
    # entre um canto e outro a curva é alisada, sem encolher
    def lisa(q, modo):
        g = lambda z: nd.gaussian_filter1d(z, 1.25 / passo, axis=0, mode=modo)
        return 2 * g(q) - g(g(q))
    if not cantos:
        return lisa(novo, 'wrap')
    cantos.sort()
    partes = []
    for a, b in zip(cantos, cantos[1:] + [cantos[0] + n]):
        q = novo[np.arange(a, b + 1) % n]
        if len(q) > 6:
            r = np.vstack([2 * q[0] - q[:0:-1], q, 2 * q[-1] - q[-2::-1]])  # espelho ímpar: o canto não sai do lugar
            q = lisa(r, 'nearest')[len(q) - 1:2 * len(q) - 1]
        partes.append(q[:-1])
    return np.vstack(partes)


def logo():
    """Logo do arquivo enviado (1080 px) redesenhado em curvas: contorno em subpixel, cantos vivos, cruz em cinco quadrados exatos."""
    x0, y0, w, h, z, ss = 165, 421, 750, 245, 4, 8
    im = Image.open(RAIZ / 'assets/cliente/logo-original-multifarma-quatigua.jpg').convert('RGB').crop((x0, y0, x0 + w, y0 + h))
    a = np.asarray(im).astype(np.float32)
    yy, xx = np.mgrid[0:h, 0:w]
    cruz = (xx + x0 < 260) | ((xx + x0 < 302) & (yy + y0 < 515))
    cob = np.where(cruz, (247 - a[..., 2]) / (247 - 32), (247 - a @ np.array([.299, .587, .114], np.float32)) / 176).clip(0, 1)  # vermelho pela luminância: no JPEG só ela tem a nitidez inteira
    k = z * ss

    def desenha(polis):
        # par-ímpar: o miolo das letras fica vazado
        m = np.zeros((h * k, w * k), bool)
        for q in polis:
            t = Image.new('1', (w * k, h * k)); ImageDraw.Draw(t).polygon([tuple(v) for v in np.round(q * k - .5).tolist()], fill=1)
            m ^= np.asarray(t)
        return m.reshape(h * z, ss, w * z, ss).mean((1, 3)).astype(np.float32)
    letra = cob * ~cruz
    fina = np.asarray(Image.fromarray(letra).resize((w * 3, h * 3), Image.BICUBIC))
    texto = desenha([firma(c / 3, letra) for c in contornos(fina)])
    folha = Image.new('L', (w * k, h * k)); dr = ImageDraw.Draw(folha)
    for c in contornos(cob * cruz):
        (cx0, cy0), (cx1, cy1) = np.percentile(c, 4, axis=0), np.percentile(c, 96, axis=0)
        dr.rounded_rectangle([round(cx0 * k), round(cy0 * k), round(cx1 * k) - 1, round(cy1 * k) - 1], round(4.2 * k), fill=255)
    ouro = (np.asarray(folha).reshape(h * z, ss, w * z, ss).mean((1, 3)) / 255).astype(np.float32)
    total = np.maximum(ouro, texto)
    for nome, cor in (('logo', (225, 4, 11)), ('logo-branco', (255, 255, 255))):
        rgb = np.where((ouro > texto)[..., None], np.array([232, 185, 32], np.float32), np.array(cor, np.float32))
        salva(rgb, total, IMG / f'{nome}.png')


# ------------------------------------------------------------------ objetos
JAQUETA = [(249, 99), (258, 102), (275, 109), (290, 118), (299, 130), (293, 140), (296, 160), (299, 185), (303, 198), (340, 201), (347, 204), (346, 236), (338, 241), (295, 241),
           (291, 262), (285, 272), (270, 271), (250, 280), (200, 281), (187, 281), (187, 255), (193, 225), (200, 193), (207, 170), (217, 142), (230, 122), (242, 111), (245, 101)]
BAU = [(0, 166), (4, 158), (160, 157), (170, 160), (179, 167), (179, 300), (168, 305), (160, 310), (5, 310), (0, 300)]


def objetos():
    # moto: jaqueta e baú nas cores da marca, no dobro do tamanho
    z = 2
    im = Image.open(RAIZ / 'assets/objetos/moto.png').convert('RGBA')
    im = im.convert('RGBa').resize((im.width * z, im.height * z), Image.LANCZOS).convert('RGBA').filter(ImageFilter.UnsharpMask(1.6, 60, 2))
    d = np.asarray(im).astype(np.float32)
    c, a = d[..., :3].copy(), d[..., 3] / 255
    H, W = a.shape
    yy, xx = np.mgrid[0:H, 0:W] / z

    def pol(pts, s=1.2):
        return poligono((W, H), [(x * z, y * z) for x, y in pts], s)
    # emblema do fabricante no escudo
    e = blur(pol([(462, 277), (475, 277), (475, 297), (462, 297)], .5) > .5, 2)[..., None]
    borda = np.stack([nd.median_filter(c[520:640, 900:980, k], 41) for k in range(3)], -1)
    c[520:640, 900:980] = c[520:640, 900:980] * (1 - e[520:640, 900:980]) + borda * e[520:640, 900:980]
    # vermelho da moto mais vivo
    verm = np.clip((c[..., 0] - np.maximum(c[..., 1], c[..., 2]) - 70) / 50, 0, 1) * (1 - pol([(255, 0), (345, 0), (345, 120), (255, 120)]))
    c = c * (1 - verm[..., None]) + (c * np.array([1.1, .86, .84], np.float32)).clip(0, 255) * verm[..., None]

    lum = c @ np.array([.3, .5, .2], np.float32)
    # jaqueta
    j = pol(JAQUETA, 1.0) * np.clip((c[..., 1] - c[..., 0] * .72) / 12, 0, 1)
    j = np.maximum(j, nd.binary_erosion(pol(JAQUETA) > .9, iterations=4)) 
    tom = rampa(blur(lum, .8), [0, 25, 50, 80, 110, 140, 180], [(48, 0, 3), (92, 2, 6), (158, 3, 9), (212, 6, 13), (236, 34, 34), (247, 86, 78), (255, 150, 138)])
    c = c * (1 - blur(j, .7)[..., None]) + tom * blur(j, .7)[..., None]
    # baú: some a cruz da arte anterior; tampa amarela, corpo vermelho
    b = pol(BAU, .8)
    lb = lum.copy()
    cruz = pol([(45, 204), (121, 204), (121, 282), (45, 282)], .5) > .5
    lb[cruz] = np.interp(yy[cruz], [204, 282], [104, 103])
    lb = np.where(xx < 158, blur(lb, 3), blur(lb, 1.2))
    vinco = np.clip((nd.median_filter(lum, 9) - lum - 5) / 20, 0, 1) * (np.abs(yy - 181.5) < 3)
    corpo = rampa(lb, [30, 60, 85, 104, 125, 150], [(70, 0, 4), (138, 2, 8), (192, 3, 10), (222, 5, 12), (244, 48, 46), (252, 110, 100)])
    tampa = rampa(lb, [30, 60, 85, 104, 125, 150], [(110, 66, 0), (176, 118, 0), (232, 172, 2), (255, 204, 10), (255, 220, 78), (255, 236, 150)])
    linha = np.interp(xx, [0, 163, 178], [181, 181, 183.5])
    k = np.clip((linha - yy) * z + .5, 0, 1)[..., None]
    caixa = (tampa * k + corpo * (1 - k)) * (1 - .6 * vinco[..., None])
    c = c * (1 - b[..., None]) + caixa * b[..., None]
    im = Image.fromarray(np.dstack([c, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    marca = reduz(Image.open(IMG / 'logo-branco.png'), 144 * z)
    im.alpha_composite(marca, (round((82 - 72) * z), round(245 * z - marca.height / 2)))
    im.save(OBJ / 'moto.png'); print('public/obj/moto.png', im.size)

    # sacola: logo impresso no papel, acompanhando dobras e luz
    im = Image.open(RAIZ / 'assets/objetos/sacola-frente.png').convert('RGBA')
    im = im.convert('RGBa').resize((im.width * z, im.height * z), Image.LANCZOS).convert('RGBA')
    d = np.asarray(im).astype(np.float32)
    H, W = d.shape[:2]
    papel = d[..., :3].mean(-1)
    folha = Image.new('RGBA', (W, H))
    marca = reduz(Image.open(IMG / 'logo.png'), 468 * z)
    folha.alpha_composite(marca, ((W - marca.width) // 2, round(395 * z)))
    f = np.asarray(folha.convert('RGBa')).astype(np.float32)
    gy, gx = np.gradient(blur(papel, 7))
    yy, xx = np.mgrid[0:H, 0:W]
    f = np.stack([nd.map_coordinates(f[..., k], [yy + gy * 5, xx + gx * 5], order=1) for k in range(4)], -1)
    ma = f[..., 3:] / 255
    luz = np.clip(papel / 226, 0, 1.12)[..., None]
    d[..., :3] = np.clip(d[..., :3] * 1.05, 0, 255) * (1 - ma * .97) + f[..., :3] * luz * .97
    salva(d[..., :3], d[..., 3] / 255, OBJ / 'sacola-frente.png')


def produtos():
    """Tira do rótulo do Listerine a tarja de promoção do fabricante, que pareceria oferta da farmácia."""
    arq = RAIZ / 'public/produtos/listerine.png'
    d = np.asarray(Image.open(arq).convert('RGBA')).astype(np.float32)
    c = d[..., :3]
    H, W = d.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    tarja = poligono((W, H), [(100, 640), (172, 553), (748, 553), (818, 640)], .5) > .5
    selo = (xx - 224) ** 2 + (yy - 684) ** 2 < 97 ** 2
    amarelo = (c[..., 0] > 190) & (c[..., 2] < 150) & (c[..., 1] > 130)
    if (amarelo & tarja).sum() < 2000:
        return
    faixa = nd.binary_dilation(amarelo & tarja, iterations=5) | (tarja & (xx > 326) & (xx < 770) & (yy < 633))
    faixa &= ~selo & (yy < 640)
    rosa = np.median(c[640:660, 700:760].reshape(-1, 3), 0)
    k = blur(faixa, .9)[..., None]
    d[..., :3] = c * (1 - k) + rosa * k
    Image.fromarray(d.clip(0, 255).astype(np.uint8), 'RGBA').save(arq); print('public/produtos/listerine.png')


if __name__ == '__main__':
    passos = sys.argv[1:] or ['sofa', 'mulher', 'logo', 'objetos', 'produtos']
    for p in passos:
        globals()[p]()
