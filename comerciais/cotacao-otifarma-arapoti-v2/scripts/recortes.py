"""Recortes das mãos (papel, iPhone, sacola) a partir de assets/fotos -> public/real/*.png
uso: python scripts/recortes.py [mao-papel] [mao-iphone] [mao-sacola]"""
import sys, cv2, numpy as np
from pymatting import estimate_alpha_cf, estimate_foreground_ml
from PIL import Image
import os
os.makedirs('public/real', exist_ok=True)
def corta(nome, frente, fundo, larg, esc=600, ret=None):
    """frente/fundo: polígonos em frações da foto que são certeza; o resto o GrabCut decide."""
    im = cv2.imread(f'assets/fotos/{nome}.jpg'); H, W = im.shape[:2]
    if W > larg: im = cv2.resize(im, (larg, round(H * larg / W)), interpolation=cv2.INTER_AREA)
    H, W = im.shape[:2]; p = cv2.resize(im, (esc, round(H * esc / W)), interpolation=cv2.INTER_AREA); h, w = p.shape[:2]
    m = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    poly = lambda q: (np.array(q) * [w, h]).astype(np.int32)
    if ret: m[:] = cv2.GC_BGD; cv2.fillPoly(m, [poly(ret)], cv2.GC_PR_FGD)
    for q in fundo: cv2.fillPoly(m, [poly(q)], cv2.GC_BGD)
    for q in frente: cv2.fillPoly(m, [poly(q)], cv2.GC_FGD)
    a, b = np.zeros((1, 65)), np.zeros((1, 65)); cv2.grabCut(p, m, None, a, b, 8, cv2.GC_INIT_WITH_MASK)
    f = ((m == 1) | (m == 3)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(f); f = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
    inv = 1 - f; n, lab, st, _ = cv2.connectedComponentsWithStats(inv)
    for i in range(1, n):
        if st[i, 4] < 60: f[lab == i] = 1
    # matting em resolução média, borda estreita
    e2 = 1400; q = cv2.resize(im, (e2, round(H * e2 / W)), interpolation=cv2.INTER_AREA).astype(np.float64)[..., ::-1] / 255
    F = cv2.resize(f.astype(np.float32), (q.shape[1], q.shape[0]), interpolation=cv2.INTER_LINEAR); F = (F > .5).astype(np.uint8)
    k = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)
    tri = np.full(F.shape, .5); tri[cv2.erode(F, k(5), borderValue=1) > 0] = 1; tri[cv2.dilate(F, k(5)) == 0] = 0
    al = estimate_alpha_cf(q, tri); al = np.clip((al - .08) / .86, 0, 1)
    A = np.clip(cv2.resize(al, (W, H), interpolation=cv2.INTER_CUBIC), 0, 1); im3 = im[..., ::-1].astype(np.float64) / 255
    fg = estimate_foreground_ml(im3, A); out = np.dstack([fg, A]); out = (np.clip(out, 0, 1) * 255).round().astype(np.uint8); out[out[..., 3] == 0] = 0
    Image.fromarray(out).save(f'public/real/{nome}.png', compress_level=6); print(nome, W, H)
q = lambda x, y: (x / 1008, y / 1343)
R = {
 'mao-papel': lambda: corta('mao-papel', [[q(258, 390), q(700, 290), q(826, 930), q(383, 1012)], [q(240, 900), q(330, 860), q(480, 1190), q(440, 1343), q(90, 1343), q(140, 1080)], [q(600, 1050), q(640, 950), q(560, 1100)]], [[q(351, 884), q(357, 912), q(366, 930), q(349, 926), q(341, 912)]], 2000,
   ret=[q(240, 370), q(715, 270), q(850, 945), q(690, 985), q(520, 1210), q(500, 1343), q(0, 1343), q(0, 1300), q(80, 1050), q(180, 860), q(330, 700)]),
 'mao-iphone': lambda: corta('mao-iphone', [[p(300, 332), p(500, 332), p(524, 360), p(525, 830), p(495, 856), p(305, 856), p(279, 830), p(277, 360)], [p(230, 460), p(262, 420), p(262, 800), p(330, 868), p(200, 930), p(130, 850), p(180, 650)],
   [p(0, 905), p(60, 935), p(90, 1050), p(0, 1150)], [p(10, 860), p(40, 830), p(150, 960), p(100, 1050)], [p(532, 490), p(548, 490), p(548, 512), p(532, 515)], [p(532, 575), p(566, 580), p(566, 610), p(532, 615)], [p(530, 655), p(555, 660), p(555, 690), p(530, 695)], [p(532, 720), p(548, 725), p(545, 755), p(532, 765)]],
   [[p(267, 500), p(271, 500), p(271, 590), p(266, 600)]], 3200, ret=[p(255, 372), p(262, 330), p(300, 318), p(510, 318), p(540, 345), p(540, 465), p(570, 480), p(592, 590), p(580, 700), p(566, 770), p(535, 785), p(535, 850), p(505, 872), p(390, 872), p(320, 915), p(180, 990), p(175, 1010), p(100, 1075), p(0, 1175), p(0, 810), p(45, 806), p(120, 750), p(165, 600), p(190, 470), p(235, 380)]),
 'mao-sacola': lambda: corta('mao-sacola', [[b(0, 300), b(270, 255), b(400, 300), b(490, 340), b(510, 410), b(400, 415), b(320, 370), b(100, 460), b(0, 520)], [b(262, 500), b(590, 400), b(620, 700), b(650, 930), b(310, 975), b(260, 660)]], [], 2400,
   ret=[b(0, 268), b(270, 225), b(420, 270), b(500, 310), b(530, 385), b(565, 358), b(615, 385), b(622, 560), b(642, 700), b(680, 945), b(285, 1002), b(290, 900), b(240, 670), b(238, 470), b(350, 425), b(320, 390), b(0, 560)]),
}
p = lambda x, y: (x / 800, y / 1200)
b = lambda x, y: (x / 900, y / 1200)
if __name__ == '__main__':
    for n in sys.argv[1:] or R: R[n]()
