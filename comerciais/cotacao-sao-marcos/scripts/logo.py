"""Redesenha o logo Maxi Farma em vetor a partir da captura do post (assets/refs). Unidade: px da captura x5.
Trocar pelo arquivo original se ele chegar. uso: python scripts/logo.py"""
import json, subprocess, math, os, re, numpy as np
from PIL import Image, ImageFilter
from fontTools.svgLib.path.parser import parse_path
from fontTools.pens.recordingPen import RecordingPen
im = Image.open('assets/refs/sao-marcos-post-horarios-ano-novo.png').convert('RGB').crop((318, 34, 634, 174)); K = 20
g = np.asarray(im.resize((316*K, 140*K), Image.LANCZOS).filter(ImageFilter.GaussianBlur(17))).astype(float)
br = lambda a, c0: 1 - np.clip(((a - c0) * (np.array([255, 255, 255]) - c0)).sum(2) / ((255 - c0) ** 2).sum(), 0, 1)
def traca(c0, x0, y0, x1, y1):
    m = br(g, np.array(c0, float)) > .5; q = np.zeros_like(m); q[y0*K//5:y1*K//5, x0*K//5:x1*K//5] = 1; Image.fromarray(((~(m & q)) * 255).astype('uint8')).convert('1').save('/tmp/l.bmp')
    subprocess.run(['potrace', '-s', '-a', '1.15', '-O', '1.2', '-t', '400', '-o', '/tmp/l.svg', '/tmp/l.bmp'], check=True); s = open('/tmp/l.svg').read(); H = 140 * K; out = ''
    n = lambda p: f'{p[0]*.1*5/K:.1f} {(H - p[1]*.1)*5/K:.1f}'
    for d in re.findall(r' d="([^"]+)"', s):
        p = RecordingPen(); parse_path(d, p)
        for o, a in p.value: out += {'moveTo': 'M', 'lineTo': 'L', 'curveTo': 'C', 'closePath': 'Z', 'endPath': 'Z'}[o] + ' '.join(n(x) for x in a)
    return out
def tri(p, r):
    o = ''
    for i, b in enumerate(p):
        a, d = p[i-1], p[(i+1) % len(p)]; u = [(q[0]-b[0], q[1]-b[1]) for q in (a, d)]; e = [(b[0]+v[0]/math.hypot(*v)*r[i], b[1]+v[1]/math.hypot(*v)*r[i]) for v in u]; c = [(z[0]+(b[0]-z[0])*.62, z[1]+(b[1]-z[1])*.62) for z in e]
        o += f"{'L' if o else 'M'}{e[0][0]:.1f} {e[0][1]:.1f}C{c[0][0]:.1f} {c[0][1]:.1f} {c[1][0]:.1f} {c[1][1]:.1f} {e[1][0]:.1f} {e[1][1]:.1f}"
    return o + 'Z'
def fonte(tx, arq, x0, y0, x1, y1):
    from fontTools.ttLib import TTFont; from fontTools.pens.cu2quPen import Cu2QuPen; from fontTools.pens.qu2cuPen import Qu2CuPen; from fontTools.pens.transformPen import TransformPen; from fontTools.pens.boundsPen import BoundsPen
    f = TTFont(arq); gs, cm = f.getGlyphSet(), f.getBestCmap(); h = f['OS/2'].sCapHeight; x = 0; pos = []
    for c in tx: pos.append((cm[ord(c)], x)); x += gs[cm[ord(c)]].width - 18
    lsb = BoundsPen(gs); gs[pos[0][0]].draw(lsb); ub = BoundsPen(gs); gs[pos[-1][0]].draw(ub); a, b = lsb.bounds[0], pos[-1][1] + ub.bounds[2]; sx, sy = (x1 - x0) / (b - a), (y1 - y0) / h; out = ''
    for gn, gx in pos:
        r = RecordingPen(); q = Qu2CuPen(r, 1.0, all_cubic=True); gs[gn].draw(TransformPen(q, (1, 0, 0, 1, gx, 0))); n = lambda p: f'{x0 + (p[0] - a) * sx:.2f} {y1 - p[1] * sy:.2f}'
        for o, v in r.value: out += {'moveTo': 'M', 'lineTo': 'L', 'curveTo': 'C', 'closePath': 'Z'}[o] + ' '.join(n(z) for z in v)
    return out
cx, cy, R, w, t = 317, 316, 165, 70, 62  # pétalas: base reta para fora, ponta para o centro
base = [(-65, -R), (65, -R), (65, -R + 38), (0, -t), (-65, -R + 38)]; rot = lambda p, k: [(cx + x*math.cos(k*math.pi/2) - y*math.sin(k*math.pi/2), cy + x*math.sin(k*math.pi/2) + y*math.cos(k*math.pi/2)) for x, y in p]
L = {'petalas': [tri(rot(base, k), (18, 18, 18, 18, 18)) for k in range(4)], 'maxi': traca((0, 18, 105), 500, 130, 1450, 490), 'farma': fonte('FARMA', 'tex/figtree-900.ttf', 1083, 504, 1421, 574)}
json.dump(L, open('tex/logo.json', 'w')); print({k: len(v) for k, v in L.items()})
open('src/logoPaths.ts', 'w').write('/** Gerado por scripts/logo.py. */\nexport const LOGO = ' + json.dumps(L) + ';\n')
