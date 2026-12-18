# Recorte v2 dos packshots -> public/kit/<n>.png
# alfa = fundo branco por flood-fill (borda nítida), limitado à região que o rembg (isnet) reconhece como objeto
# (corta sombra/reflexo do chão longe do produto), + corte de base opcional, borda 1px erodida e cor descontaminada do branco.
# uso: n[:corte_base[:limiar[:modo]]]   modo: combo (padrão) | flood | rembg | alpha (PNG com transparência própria)
import sys, os, cv2, numpy as np
from PIL import Image
for arg in sys.argv[1:]:
    p = arg.split(':')
    n = p[0]; corte = float(p[1]) if len(p) > 1 and p[1] else 1.0
    thr = int(p[2]) if len(p) > 2 and p[2] else 238
    modo = p[3] if len(p) > 3 else 'combo'
    if modo == 'alpha':
        im = np.array(Image.open(f'assets/oficial/{n}.png').convert('RGBA'))
        h = int(im.shape[0] * corte); im = im[:h]
        rgb = im[..., :3].astype(np.float32); a = im[..., 3].astype(np.float32) / 255
    else:
        bgr = cv2.imread(f'assets/oficial/{n}.jpg'); h0 = bgr.shape[0]
        h = int(h0 * corte); bgr = bgr[:h]; w = bgr.shape[1]
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
        near = (bgr.min(axis=2) > thr).astype(np.uint8)
        num, lab = cv2.connectedComponents(near)
        border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        bg = np.isin(lab, list(border)).astype(np.uint8)
        F = 1 - bg
        R = cv2.imread(f'out/rembg_{n}.png', 0)[:h].astype(np.float32) / 255
        if modo == 'rembg':
            fg = (R > 0.5).astype(np.uint8)
        elif modo == 'flood':
            fg = F
        else:
            reg = cv2.dilate((R > 0.35).astype(np.uint8), np.ones((9, 9), np.uint8))
            fg = F & reg
            fg = np.maximum(fg, (R > 0.92).astype(np.uint8))  # partes claras que o flood comeu (caixa branca)
        fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        # tapa buracos internos (vidro claro, letras brancas)
        cnts, _ = cv2.findContours(fg, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        cnts = [c for c in cnts if cv2.contourArea(c) > 0.002 * h * w]
        fill = np.zeros_like(fg); cv2.drawContours(fill, cnts, -1, 1, -1)
        fg = cv2.erode(fill, np.ones((3, 3), np.uint8))
        a = cv2.GaussianBlur(fg.astype(np.float32), (0, 0), 0.9)
    al = np.clip(a, 0, 1)[..., None]
    col = np.clip((rgb - (1 - al) * 255) / np.maximum(al, 0.25), 0, 255) if modo != 'alpha' else rgb
    out = np.dstack([col, al * 255]).astype(np.uint8)
    o = Image.fromarray(out, 'RGBA')
    o = o.crop(o.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox())
    if o.height > 1400: o = o.resize((int(o.width * 1400 / o.height), 1400), Image.LANCZOS)
    o.save(f'public/kit/{n}.png'); print(n, modo, o.size)
