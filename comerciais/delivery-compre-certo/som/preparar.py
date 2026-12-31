#!/usr/bin/env python3
"""Prepara a trilha e o mapa de efeitos. Requer ffmpeg e numpy.
  python3 som/preparar.py         refaz trilha.wav e mapa-efeitos.csv
  python3 som/preparar.py --mapa  refaz só o mapa
O mapa é regravado: ajuste aqui, não no CSV. Todos os efeitos são do pacote do cliente."""
import os, subprocess, sys, wave
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); SR = 48000
PACOTE = os.environ.get('PACOTE_SOM', '/mnt/project-files/biblioteca-de-som/pacote-sonorizacao-brandify')

def tinta(t, m, v=-13): return (t, 'swish', v, 'tinta no asfalto: ' + m, None)
MAPA = [ # (tempo, efeito, volume dB, momento, corte em s ou None)
 (0.08, 'iu_deepwoosh', -18, 'ele cai do céu', None), (0.20, 'impacto_grave', -10, 'ele senta na rua: ATENÇÃO', None), (0.20, 'iu_boom', -14, 'ele senta na rua', .8),
 tinta(0.70, 'SANTA MÔNICA!', -11), (1.66, 'iu_woosh1', -14, 'a tinta some', None), tinta(1.84, 'O JEITO DE PEDIR'), tinta(2.68, 'NA FARMÁCIA', -14),
 (3.20, 'iu_woosh1', -8, 'ele pula', None), (3.56, 'impacto_grave', -8, 'ele cai de novo', None), (3.56, 'iu_boom', -13, 'ele cai de novo', .6), tinta(4.12, 'VAI SER O MESMO!'),
 (4.97, 'iu_woosh2', -9, 'corte: rua do letreiro', None), (5.36, 'impacto_grave', -4, 'o letreiro 12 DE JANEIRO cai', None), (5.36, 'iu_boom', -8, 'o letreiro cai', 1.0), (5.92, 'camera', -17, 'janeiro', None),
 (6.44, 'iu_woosh1', -10, 'ele aparece atrás do letreiro', None), (6.58, 'pop_lo', -9, 'ele aparece', None), tinta(7.20, 'CHEGA PRA REVOLUCIONAR'), (7.80, 'pop_hi', -15, 'revolucionar', None),
 (8.44, 'iu_woosh1', -15, 'a tinta some', None), tinta(8.64, 'O DELIVERY'), tinta(9.06, 'DA REGIÃO!', -14),
 (9.63, 'iu_woosh2', -9, 'corte: celular coberto pelo pano', None), (9.98, 'pop_lo', -12, 'ele espia', None),
 (10.72, 'th_riser', -20, 'o pano começa a subir', None), (10.92, 'woosh', -7, 'o pano voa', None), (11.12, 'iu_deepwoosh', -8, 'o pano sai do quadro', None), (11.14, 'th_glass', -17, 'o site aparece', None),
 (11.36, 'iu_mouse_b', -8, 'tela: Preços', None), (11.44, 'pop_lo', -9, 'Preços exclusivos', None), (12.00, 'swish', -17, 'traço', None),
 (12.60, 'iu_woosh1', -13, 'a tela passa', None), (12.70, 'pop_hi', -10, 'Ofertas', None), (13.88, 'iu_mouse_a', -13, 'vai encontrar', None), (14.42, 'pop_lo', -13, 'por lá', None),
 (14.90, 'iu_woosh1', -13, 'a tela passa', None), (15.00, 'pop_hi', -10, 'Condições especiais', None), (15.88, 'swish', -17, 'traço', None), (16.30, 'iu_mouse_a', -13, 'pra quem pedir', None), (16.95, 'pop_lo', -13, 'pelo delivery', None),
 (17.62, 'iu_deepwoosh', -8, 'corte: sala de casa', None), (17.86, 'iu_woosh1', -13, 'ele chega na janela', None), (18.06, 'pop_lo', -7, 'Mais economia', None), (19.04, 'pop_hi', -8, 'Mais praticidade', None),
 (20.44, 'woosh', -13, 'os textos saem, a sacola cai', None), (20.62, 'impacto_grave', -7, 'a sacola pousa', None), (20.64, 'iu_keys', -17, 'papel da sacola', None), (20.70, 'pop_lo', -9, 'Sem sair', None), (21.04, 'pop_hi', -9, 'de casa!', None),
 (21.83, 'iu_woosh2', -8, 'corte: folhinha', None), (22.20, 'iu_shutter', -11, 'arranca o dia 9', None), (22.50, 'iu_shutter', -10, 'arranca o dia 10', None), (22.80, 'iu_shutter', -9, 'arranca o dia 11', None),
 (22.22, 'swish', -10, 'folha voando', None), (22.52, 'swish', -10, 'folha voando', None), (22.82, 'swish', -9, 'folha voando', None),
 (23.10, 'impacto_grave', -7, 'dia 12', None), (23.34, 'th_ratchet', -15, 'marca o 12 com caneta', None), (23.62, 'pop_hi', -13, 'círculo fechado', None),
 (24.02, 'iu_woosh1', -15, 'a tinta some', None), tinta(24.42, 'UM DOS'), tinta(24.72, 'PRIMEIROS!', -11),
 (25.72, 'woosh', -8, 'o pano azul fecha a cena', None), (25.95, 'iu_deepwoosh', -8, 'o pano cobre tudo', None),
 (26.20, 'iu_woosh1', -11, 'a placa sobe', None), (26.36, 'impacto_grave', -7, '12', None), (26.66, 'pop_lo', -10, 'ele aparece', None), (26.76, 'swish', -14, 'de janeiro', None),
 (27.60, 'pop_lo', -7, 'O novo delivery da', None), (28.30, 'th_riser', -20, 'subida para a marca', None), (28.46, 'camera', -14, 'Compre Certo', None), (28.50, 'iu_woosh1', -15, 'a marca gira', None),
 (28.95, 'impacto_grave', -6, 'vem aí!', None), (28.95, 'iu_boom', -11, 'vem aí!', 1.2), (29.14, 'pop_hi', -17, 'Instagram', None),
]
def mapa():
    with open(AQUI + '/mapa-efeitos.csv', 'w', encoding='utf-8') as f:
        f.write('tempo;efeito;volume;momento;corte\n')
        for t, e, v, m, c in sorted(MAPA, key=lambda x: x[0]): f.write(f'{t:.2f};{e};{v};{m};{c or ""}\n')
    print(len(MAPA), 'efeitos no mapa')

# ---- TRILHA ---- comica-96bpm-b (compasso de 2,5 s). Pizzicato na rua, levada cheia no letreiro e no site;
# o pizzicato volta uma vez ("condições especiais") e a levada cheia cresce até a batida final no "vem aí!".
FIM, EMENDA, D1, D2 = 30.8, 13.95, 0.20, 12.70     # tempo no vídeo = tempo na música + D
def trilha():
    raw = subprocess.run(['ffmpeg','-v','error','-i',PACOTE+'/trilhas-originais/comica-96bpm-b.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy(); y = np.zeros((int(FIM*SR), 2), np.float32)
    def cola(v0, v1, d, ent, sai):
        s = x[int((v0-d)*SR):int((v1-d+sai)*SR)].copy(); e, q = int(ent*SR), int(sai*SR)
        s[:e] *= np.linspace(0,1,e)[:,None]; s[-q:] *= np.linspace(1,0,q)[:,None]
        i = int(v0*SR); L = min(len(s), len(y)-i); y[i:i+L] += s[:L]
    cola(D1, EMENDA, D1, .002, .05); cola(EMENDA-.02, 29.70, D2, .02, .06)
    with wave.open(AQUI+'/trilha.wav','wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes())
mapa()
if '--mapa' not in sys.argv: trilha()
