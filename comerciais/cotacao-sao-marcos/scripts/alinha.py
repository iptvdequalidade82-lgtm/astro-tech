"""Tempo de cada palavra da narração: alinha a voz com uma fala sintética (espeak-ng) por DTW, frase a frase, entre pausas reais.
uso: python scripts/alinha.py assets/voz-original.mp3"""
import sys, subprocess, librosa, numpy as np, tempfile, os
SR = 16000; y, _ = librosa.load(sys.argv[1], sr=SR)
F = [l.split('|') for l in '''0|2.40|Quando a receita tem três ou quatro medicamentos,
2.77|4.99|o que importa é o valor total da compra.
5.25|9.09|E na Super Popular São Marcos, você pode economizar de verdade!
9.29|10.78|Envie sua lista pelo WhatsApp,
11.02|14.21|nossa equipe consulta a disponibilidade e prepara sua cotação.
14.44|16.63|Tudo isso sem precisar sair de casa!
16.80|18.01|Encontrou mais barato?
18.15|19.28|Avise a gente!
19.47|23.45|Aqui na Super Popular, fazemos de tudo para oferecer o melhor preço.
23.66|25.56|Consulte nossas condições e compare!
25.81|26.98|Está com a receita em mãos?
27.21|29.44|Tire uma foto e mande agora pelo WhatsApp.
29.67|31.79|Peça sua cotação e venha economizar!
31.98|36.51|Super Popular São Marcos. Pesquise, compare e economize!'''.split('\n')]
d = tempfile.mkdtemp()
def fala(t):
    p = d + '/a.wav'; subprocess.run(['espeak-ng', '-v', 'pt-br', '-s', '165', '-w', p, t], check=True); a, _ = librosa.load(p, sr=SR); return librosa.effects.trim(a, top_db=40)[0]
H = 160; z = lambda a: a + np.random.default_rng(0).normal(0, 1e-4, len(a)).astype('float32')
def mf(a):
    m = librosa.feature.mfcc(y=z(a), sr=SR, n_mfcc=13, hop_length=H, n_fft=400)[1:]; return (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-6)
for a, b, t in F:
    a, b = float(a), float(b); ws = t.split(); sint = fala(t); ini = [0] + [len(fala(' '.join(ws[:i]))) for i in range(1, len(ws))]
    _, wp = librosa.sequence.dtw(X=mf(sint), Y=mf(y[int(a*SR):int(b*SR)]), metric='cosine', global_constraints=True, band_rad=.2); wp = wp[::-1]
    out = []
    for w, s in zip(ws, ini):
        j = wp[wp[:, 0] >= min(s // H, wp[-1, 0])][0, 1]; out.append(f'{w} {a + j*H/SR:.2f}')
    print(' | '.join(out))
