#!/usr/bin/env python3
"""Prepara a trilha e o mapa de efeitos do reel. Requer ffmpeg, numpy, scipy.
  python3 som/preparar.py            refaz trilha.wav e mapa-efeitos.csv
  python3 som/preparar.py --mapa     refaz só o mapa (depois de mexer em tempos.ts ou nas listas abaixo)
Os tempos vêm de src/tempos.ts (M e PALAVRAS). O mapa é regravado: ajuste aqui, não no CSV."""
import os, re, subprocess, sys
import numpy as np
from scipy import signal
AQUI = os.path.dirname(os.path.abspath(__file__)); SR = 48000
PACOTE = os.environ.get('PACOTE_SOM', '/mnt/project-files/biblioteca-de-som/pacote-sonorizacao-brandify')
ts = open(AQUI + '/../src/tempos.ts', encoding='utf-8').read()
M = {k: float(v) for k, v in re.findall(r'^\s+(\w+): ([\d.]+),', ts, re.M)}
P = {}
for w, a, _ in re.findall(r"\['([^']+)', ([\d.]+), ([\d.]+)\]", ts): P.setdefault(w, []).append(float(a))
p = lambda w, i=0: P[w][i]                      # início da i-ésima vez que a palavra aparece

# ---- INSTANTES QUE DEPENDEM DA ANIMAÇÃO (ajuste aqui quando a imagem fechar) ----
PRODUTOS = [2.62, 2.93, 3.24, 3.55, 3.86, 4.17] # cada produto pousando na sacola
BAU      = 11.56                   # sacola pousa no baú
PISCADA  = 17.60                                # carinha pisca, vista de cima
BARRA    = 20.60                                # barra do WhatsApp entra
PISCADA2 = 21.86                                # piscada final

MAPA = [ # (tempo, efeito, volume dB, momento, corte em s ou None)
 (0.22, 'iu_deepwoosh', -13, 'cidade brota do chão', None),
 (0.40, 'pop_lo', -13, 'prédios brotando', None), (0.55, 'pop_hi', -17, 'prédios brotando', None), (0.70, 'pop_lo', -14, 'prédios brotando', None),
 (M['letreiro'], 'iu_boom', -17, 'WENCESLAU', .45), (M['letreiro'], 'camera', -17, 'WENCESLAU', None),
 (p('Braz!'), 'iu_boom', -14, 'BRAZ!', .6), (p('Braz!'), 'impacto_grave', -8, 'BRAZ!', None), (p('Braz!'), 'camera', -15, 'BRAZ!', None),
 (M['mergulhoFarmacia']+.20, 'woosh', -13, 'câmera mergulha até a farmácia', None),
 *[(t, ('pop_lo', 'pop_hi')[i % 2], (-3, -8)[i % 2], f'produto {i+1} cai na sacola', None) for i, t in enumerate(PRODUTOS)],
 (M['corridaCasa']+.12, 'iu_deepwoosh', -14, 'câmera corre pela estrada', None),
 (p('Calma!'), 'iu_toggle', -12, 'Calma!', None),
 (M['sala'], 'iu_woosh2', -17, 'câmera chega à sala', None),
 (p('sofá!'), 'pop_lo', -6, 'sofá!', None),
 (M['celular']+.05, 'swish', -10, 'levanta o celular', None),
 (M['celular']+.40, 'click', -9, 'toque na tela', None),
 (M['balaoSai'], 'pop_hi', -9, 'balão sai do celular', None),
 (M['balaoSai']+.25, 'woosh', -14, 'balão voa pela estrada', None),
 (M['balaoChega'], 'iu_boom', -20, 'balão bate no letreiro (Tio)', .4), (M['balaoChega'], 'pop_lo', -6, 'balão bate no letreiro (Tio)', None), (M['balaoChega'], 'th_gear1', -17, 'metal do letreiro', None),
 (M['whats'], 'iu_notification', -11, 'WhatsApp', None),
 (11.10, 'pop_hi', -10, 'balão entra na sacola', None), (11.20, 'swish', -11, 'sacola salta', None), (BAU, 'pop_lo', -4, 'sacola pousa no baú', None), (11.74, 'th_key1', -14, 'tampa do baú', None),
 (M['partida'], 'iu_woosh1', -12, 'motinha arranca', None), (M['partida']+.10, 'iu_filmburn', -21, 'motinha arranca', None),
 (M['partida']+.95, 'iu_deepwoosh', -20, 'motinha na estrada', None),
 (13.15, 'iu_woosh2', -15, 'motinha freia', None), (13.62, 'swish', -11, 'sacola voa do baú', None), (M['chegada']+.08, 'th_gear2', -17, 'motinha para', None),
 (M['campainha'], 'bell', -16, 'campainha', None),
 (14.32, 'pop_lo', -12, 'sacola no capacho', None), (M['portaAbre'], 'th_key1', -9, 'trinco da porta', None), (M['portaAbre']+.15, 'swish', -10, 'porta abre', None),
 (M['entrega'], 'pop_lo', -5, 'sacola na mão', None), (14.97, 'pop_hi', -8, 'pulo de alegria', None), (15.44, 'pop_hi', -12, 'segundo pulo', None),
 (M['subida']+.25, 'iu_deepwoosh', -13, 'câmera sobe', None),
 (M['sorriso']-.04, 'riser', -17, 'subida até o sorriso', None),
 (M['sorriso'], 'th_glass', -13, 'o sorriso aparece', None),
 (PISCADA, 'pop_hi', -8, 'carinha pisca', None),
 (18.05, 'woosh', -14, 'rosto viaja até o O', None),
 (p('Farmácia', 1), 'camera', -15, 'FARMÁCIA', None), (p('Farmácia', 1), 'iu_boom', -18, 'FARMÁCIA', .3),
 (p('do', 2), 'pop_lo', -16, 'DO', None),
 (p('Tio!'), 'iu_boom', -11, 'TIO: logo completo', 1.0), (p('Tio!'), 'impacto_grave', -5, 'TIO: logo completo', None), (p('Tio!'), 'camera', -13, 'TIO: logo completo', None),
 (M['assinatura']+.08, 'swish', -11, 'assinatura entra', None),
 (p('facilita'), 'iu_woosh1', -14, 'tarja: facilita', None), (p('facilita')+.06, 'camera', -17, 'tarja: facilita', None),
 (BARRA, 'pop_lo', -5, 'barra do WhatsApp', None),
 (PISCADA2, 'pop_hi', -10, 'piscada final', None), (PISCADA2+.05, 'th_glass', -16, 'brilho final', None),
]

def mapa():
    with open(AQUI + '/mapa-efeitos.csv', 'w', encoding='utf-8') as f:
        f.write('tempo;efeito;volume;momento;corte\n')
        for t, e, v, m, c in sorted(MAPA, key=lambda x: x[0]): f.write(f'{t:.2f};{e};{v};{m};{c or ""}\n')
    print(len(MAPA), 'efeitos no mapa')

# ---- TRILHA ---- natal-118bpm-v1: 118,004 BPM; a batida k cai em B0 + k*T segundos da música
T = 60/118.0038; B0 = 8.158; RITMO = 1.03       # +3% por reamostragem (sobe 0,51 semitom, sem artefato de time-stretch)
VIRADA, VIRADA_BATIDA = 11.80, 16               # a batida 16 (compasso novo, dó) cai na arrancada
FIM = 22.8
# trechos (batida inicial, batida final) da música, colados em sequência; nenhum material se repete
TRECHOS = [(None, 22), (28, 32), (44, None)]    # levada | respiro em sol, sem bumbo | sol -> dó -> final

def trilha():
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', PACOTE + '/trilhas-originais/natal-118bpm-v1.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).T.astype(float)
    # 1) guizo: acima de 4,5 kHz, baixa o percussivo (separação por mediana) 12 dB e o resto 4 dB
    n, h = 2048, 512
    f, _, Z = signal.stft(x, SR, nperseg=n, noverlap=n-h)
    from scipy.ndimage import median_filter
    A = np.abs(Z).mean(0); H = median_filter(A, (1, 31)); Q = median_filter(A, (31, 1))
    mp = Q**2/(H**2+Q**2+1e-12); g = mp*10**(-12/20) + (1-mp)*10**(-4/20)
    w = np.clip((f-3800)/1400, 0, 1)[:, None]
    _, x = signal.istft(Z*(1-w+w*g), SR, nperseg=n, noverlap=n-h)
    # 2) andamento
    y = signal.resample_poly(x, 100, 103, axis=1)
    pos = lambda k: (B0 + k*T)/RITMO
    # 3) montagem
    N = int(FIM*SR); out = np.zeros((2, N)); xf = int(.030*SR); cur = 0
    for i, (a, b) in enumerate(TRECHOS):
        ini = pos(VIRADA_BATIDA) - VIRADA if a is None else pos(a)
        L = N-cur if b is None else (int((pos(b)-ini)*SR))
        pre = xf if i else 0
        s = int(ini*SR)-pre; bloco = y[:, s:s+L+pre].copy(); bloco = np.pad(bloco, ((0, 0), (0, max(0, L+pre-bloco.shape[1]))))
        if i == 1:                              # respiro: sem grave, que volta aos poucos no último tempo
            hp = signal.sosfiltfilt(signal.butter(4, 260, 'high', fs=SR, output='sos'), bloco)
            r = np.linspace(0, 1, bloco.shape[1]); bloco = hp*(.80+.35*r)
        if i: bloco[:, :xf] *= np.sin(np.linspace(0, np.pi/2, xf))
        if b is not None: bloco[:, -xf:] *= np.cos(np.linspace(0, np.pi/2, xf))
        i0 = cur-pre; out[:, i0:i0+bloco.shape[1]] += bloco[:, :N-i0]
        print(f'trecho {i+1}: vídeo {cur/SR:.3f} s <- música {ini*RITMO:.3f} s'); cur += L
    for k in (44, 48, 54): print(f'  batida {k}: vídeo {(cur0(k)):.3f} s')
    v = np.interp(np.arange(N)/SR, [20.95, 21.05, 21.45, 21.60], [0, -3.5, -3.5, 0]); out *= 10**(v/20)  # abre espaço para "vida!", dita baixo
    out[:, :240] *= np.linspace(0, 1, 240); out *= .89/np.abs(out).max()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', AQUI + '/trilha.wav'], input=out.T.astype(np.float32).tobytes(), check=True)

def cur0(k):  # instante no vídeo de uma batida do último trecho
    return VIRADA + ((22-VIRADA_BATIDA) + (32-28) + (k-44))*T/RITMO

mapa()
if '--mapa' not in sys.argv: trilha()
