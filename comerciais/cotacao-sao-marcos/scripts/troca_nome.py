"""Troca, na narração pronta, as três frases com o nome da loja pelas regravadas (assets/voz-maxi.mp3), sem mudar o tempo do resto.
uso: python scripts/troca_nome.py   (depois de scripts/voz.sh)"""
import librosa, numpy as np, soundfile as sf
SR = 48000; W = 'public/audio/voz.wav'; v, _ = librosa.load(W, sr=SR); n, _ = librosa.load('assets/voz-maxi.mp3', sr=SR)
# (início, fim) no arquivo novo; (início, fim) da frase antiga na narração
for a, b, c, d in ((0, 3.80, 5.25, 9.09), (4.03, 8.05, 20.016, 24.003), (8.20, 12.66, 32.98, 37.52)):
    p = n[int(max(0, a - .03) * SR):int(b * SR)].copy(); antes = v[int(c * SR):int(d * SR)]
    r = lambda x: np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)); g = r(antes) / r(p); k = int(.012 * SR); p *= g; p[:k] *= np.linspace(0, 1, k); p[-4*k:] *= np.linspace(1, 0, 4*k)
    x0, x1 = int((c - .06) * SR), min(len(v), int((d + .06) * SR)); v[x0:x1] = 0; i = int((c - min(a, .03)) * SR); q = min(len(p), len(v) - i); v[i:i+q] = p[:q]; print(f'{c:.2f}: ganho {20*np.log10(g):.1f} dB, fala nova acaba em {c + b - a:.2f}')
sf.write(W, v, SR, subtype='PCM_16')
