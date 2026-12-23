"""Gera os fundos da peça (vermelho, noite, claro) em public/img/. Rodar uma vez: python3 scripts/prep-fundos.py
Tamanho com sobra (1240x2160) para a deriva por transform nunca mostrar borda. JPEG 4:4:4 com ruído fino, para não criar faixas."""
import os
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'img')
W, H = 1240, 2160
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
x, y = X / W, Y / H
def cor(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
def mancha(cx, cy, rx, ry, p=2.0): return np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) ** (p / 2))
def mix(a, h, m): return a + (cor(h) - a) * np.clip(m, 0, 1)[..., None]
def salva(nome, a, ruido):
    r = np.random.default_rng(7)
    a = a + r.normal(0, ruido, (H, W))[..., None]
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(os.path.join(OUT, nome), quality=93, subsampling=0)
base = np.ones((H, W, 3), np.float32)

# vermelho: como a arte da marca (clarão rosado no alto à esquerda e embaixo, canto direito alto e lateral esquerda baixa escuros)
v = base * cor('#C60405')
v = mix(v, '#F8070B', mancha(.14, .16, .62, .30))
v = mix(v, '#F8070B', .95 * mancha(.62, .97, .70, .24))
v = mix(v, '#6E0304', .92 * mancha(1.08, .10, .42, .42))
v = mix(v, '#7D0506', .80 * mancha(-.10, .74, .34, .26))
v = mix(v, '#8E0506', .45 * mancha(1.06, .72, .30, .22))
v = mix(v, '#FF6A6A', .62 * mancha(.20, .055, .27, .085))
v = mix(v, '#FF6A6A', .50 * mancha(.66, 1.0, .30, .07))
salva('fundo-vermelho.jpg', v, 2.2)

# noite: quase preto avermelhado, com volume (brasa no alto, base mais funda)
n = base * cor('#240203')
n = mix(n, '#5E0608', .75 * mancha(.42, .30, .60, .30))
n = mix(n, '#4A0507', .55 * mancha(.80, .98, .55, .18))
n = mix(n, '#0E0102', .85 * mancha(1.10, .02, .45, .30))
n = mix(n, '#0E0102', .80 * mancha(-.10, .88, .45, .30))
salva('fundo-noite.jpg', n, 1.5)

# claro: papel quente com luz no alto e sombra rosada nos cantos
c = base * cor('#FFF3F0')
c = mix(c, '#FFFFFF', .95 * mancha(.40, .30, .55, .30))
c = mix(c, '#F6CFCB', .85 * mancha(1.10, .06, .42, .26))
c = mix(c, '#F3C4C0', .80 * mancha(-.10, .96, .50, .26))
c = mix(c, '#FFFFFF', .60 * mancha(.80, .92, .30, .10))
salva('fundo-claro.jpg', c, 1.2)
