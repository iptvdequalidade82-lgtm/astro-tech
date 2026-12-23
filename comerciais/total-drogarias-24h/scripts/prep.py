"""Gera os PNG de luz (feixes e clarões) usados pela sirene. Rodar uma vez: python3 scripts/prep.py"""
import os
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'img')
N = 1200
y, x = np.mgrid[0:N, 0:N].astype(np.float32)
dx, dy = x - N / 2, y - N / 2
r = np.sqrt(dx * dx + dy * dy) / (N / 2)
ang = np.degrees(np.arctan2(dy, dx))
def salva(nome, cor, a):
    a = np.clip(a, 0, 1) + (np.random.default_rng(1).random(a.shape) - .5) / 255
    im = np.zeros((*a.shape, 4), np.uint8); im[..., :3] = cor; im[..., 3] = np.clip(a * 255, 0, 255).astype(np.uint8)
    Image.fromarray(im).save(os.path.join(OUT, nome))
def lobo(c, w):
    d = (ang - c + 180) % 360 - 180
    return np.exp(-(d / w) ** 2)
queda = np.clip(1 - r, 0, 1) ** 1.3
for nome, cor in (('vermelho', (255, 36, 30)), ('ciano', (0, 214, 255)), ('branco', (255, 255, 255))):
    salva(f'feixe-{nome}.png', cor, (lobo(0, 11) + .55 * lobo(0, 4)) * queda)       # um feixe, saindo do centro para a direita
    salva(f'clarao-{nome}.png', cor, np.clip(1 - r, 0, 1) ** 2.2)                    # mancha de luz redonda
