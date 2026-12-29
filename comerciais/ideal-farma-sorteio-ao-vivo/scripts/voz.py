"""Narração da v3: troca "Fabiano" por "Fabiano Churrasco!" (o nome do locutor) e corta "churrasco e" da festa. Depois de "pipoca" nada muda de lugar.
uso: python3 scripts/voz.py VOZ_V2.wav NOME.wav   (wav mono 48 kHz) -> public/audio/voz.wav e src/envoltoria.ts"""
import os, sys, wave
import numpy as np
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def le(p):
    w = wave.open(p); assert (w.getframerate(), w.getnchannels()) == (48000, 1); return np.frombuffer(w.readframes(-1), '<i2').astype(float)
SR, v, n = 48000, le(sys.argv[1]), le(sys.argv[2])
i = lambda t: int(round(t * SR))
def poe(o, x, t, f=.006):
    k = i(f); x = x.copy(); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); o[i(t):i(t) + len(x)] += x
o = np.zeros_like(v)
poe(o, v[:i(21.355)], 0); poe(o, n[:i(1.24)] * .78, 21.35); poe(o, v[i(22.09):i(22.96)], 22.66); poe(o, v[i(23.70):], 23.70)
with wave.open(AQUI + '/public/audio/voz.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(o.clip(-32768, 32767).astype('<i2').tobytes())
# volume da voz por quadro (30 fps), para o telão da live
q = SR // 30; e = np.array([np.sqrt((o[k:k + q] ** 2).mean()) for k in range(0, len(o) - q, q)]); e = np.clip(e / np.percentile(e, 96), 0, 1)
open(AQUI + '/src/envoltoria.ts', 'w').write('/** Volume da locução por quadro, 0 a 9 (gerado por scripts/voz.py). */\nexport const VOZ_NIVEL = \'' + ''.join(str(int(x * 9)) for x in e) + '\';\n')
print(len(o) / SR, 's')
