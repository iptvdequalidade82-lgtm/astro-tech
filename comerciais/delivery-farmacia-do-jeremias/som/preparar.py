#!/usr/bin/env python3
"""Prepara a trilha e o mapa de efeitos. Requer ffmpeg e numpy.
  python3 som/preparar.py         refaz trilha.wav e mapa-efeitos.csv
  python3 som/preparar.py --mapa  refaz só o mapa
O mapa é regravado: ajuste aqui, não no CSV. Todos os efeitos são do pacote do cliente."""
import os, subprocess, sys, wave
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); SR = 48000
PACOTE = os.environ.get('PACOTE_SOM', '/mnt/project-files/biblioteca-de-som/pacote-sonorizacao-brandify')
TECLAS = [8.40, 8.49, 8.60, 8.68, 8.79, 8.90, 8.98, 9.10, 9.19, 9.30, 9.38, 9.50, 9.60, 9.70]

MAPA = [ # (tempo, efeito, volume dB, momento, corte em s ou None)
 (0.06, 'iu_boom', -13, 'sofá rompe a parede e sai de casa', .5), (0.10, 'iu_woosh1', -13, 'sofá sai de casa', None),
 (0.42, 'pop_lo', -13, 'letras brotam na rua', None), (0.60, 'pop_hi', -17, 'letras brotam na rua', None), (0.78, 'pop_lo', -13, 'letras brotam na rua', None),
 (1.36, 'impacto_grave', -6, 'sofá atravessa CARLÓPOLIS!', None), (1.36, 'iu_boom', -10, 'sofá atravessa CARLÓPOLIS!', .7), (1.40, 'camera', -14, 'letras voando', None),
 (1.72, 'pop_lo', -12, 'letra quica no asfalto', None), (1.95, 'pop_hi', -15, 'letra quica no asfalto', None),
 (2.46, 'swish', -10, 'sofá decola na lombada', None),
 (3.18, 'pop_lo', -5, 'sofá pousa', None), (3.18, 'iu_boom', -16, 'sofá pousa', .35),
 (3.80, 'iu_woosh2', -10, 'freada do Calma!', None), (3.90, 'th_ratchet', -16, 'freada do Calma!', None), (4.04, 'iu_toggle', -12, 'Calma!', None),
 (4.92, 'iu_filmburn', -14, 'o caminho volta de ré', None), (5.55, 'iu_deepwoosh', -13, 'o caminho volta de ré', None), (6.20, 'iu_woosh2', -14, 'o caminho volta de ré', None),
 (6.52, 'pop_lo', -3, 'sofá de volta na sala', None), (6.52, 'iu_boom', -14, 'sofá de volta na sala', .4),
 (7.50, 'swish', -9, 'celular na mão', None), (8.08, 'iu_mouse_a', -9, 'abre a conversa', None),
 *[(t, ('th_key3', 'th_key5', 'th_key4')[i % 3], (-15, -18, -16, -19)[i % 4], 'digitando o pedido', None) for i, t in enumerate(TECLAS)],
 (10.18, 'iu_mouse_b', -9, 'toque em enviar', None), (10.22, 'pop_hi', -8, 'mensagem sai', None), (10.50, 'iu_notification', -12, 'WhatsApp', None),
 (10.93, 'woosh', -13, 'corte para a farmácia', None), (11.22, 'swish', -12, 'sacola salta', None),
 (11.55, 'pop_lo', -3, 'sacola cai no baú', None), (11.80, 'th_key1', -9, 'tampa do baú', None),
 (11.98, 'iu_woosh1', -11, 'moto arranca', None), (12.34, 'iu_deepwoosh', -14, 'moto na estrada', None),
 (13.22, 'swish', -10, 'moto decola na mesma lombada', None), (13.75, 'pop_lo', -6, 'moto pousa', None), (13.75, 'iu_boom', -18, 'moto pousa', .3),
 (14.12, 'iu_woosh2', -11, 'moto para em casa', None), (14.56, 'swish', -9, 'sacola voa para o sofá', None),
 (14.98, 'pop_lo', -3, 'sacola no colo', None), (15.12, 'pop_hi', -12, 'gato pula', None),
 (16.62, 'swish', -11, 'celular na mão: precisou?', None),
 (17.36, 'iu_deepwoosh', -13, 'corte para o final', None), (17.88, 'iu_boom', -13, 'logo na parede', .6), (17.88, 'camera', -14, 'logo na parede', None),
 (18.64, 'pop_lo', -5, 'polegar: Jeremias!', None), (18.68, 'th_glass', -16, 'brilho do logo', None),
 (19.49, 'swish', -12, 'Nosso delivery', None), (20.25, 'camera', -17, 'facilita a sua vida', None),
 (20.98, 'pop_lo', -4, 'barra do WhatsApp', None), (21.95, 'iu_boom', -13, 'batida final', 1.0),
]
def mapa():
    with open(AQUI + '/mapa-efeitos.csv', 'w', encoding='utf-8') as f:
        f.write('tempo;efeito;volume;momento;corte\n')
        for t, e, v, m, c in sorted(MAPA, key=lambda x: x[0]): f.write(f'{t:.2f};{e};{v};{m};{c or ""}\n')
    print(len(MAPA), 'efeitos no mapa')

# ---- TRILHA ---- electropop-violao-112bpm, sem repetir nenhum trecho:
#  abertura (levada cheia, que na música termina num respiro) -> silêncio no "Calma!" -> violão calmo do
#  caminho de ré até o pedido -> levada cheia quando a moto arranca -> batida final logo depois da voz.
T, SALTO = .53536, 16                 # tempo da música; o salto tira 16 tempos (um ciclo da harmonia)
FIM, HIT_VIDEO, CALMA, RE, MOTO = 23.4, 21.95, 3.82, 4.90, 11.98
def trilha():
    raw = subprocess.run(['ffmpeg','-v','error','-i',PACOTE+'/trilhas-originais/electropop-violao-112bpm.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    w = SR//100; m = np.sqrt((x[:len(x)//w*w]**2).mean(1).reshape(-1, w).mean(1)); a = 2755
    hit = (a + int(np.argmax([m[i:i+6].mean()-m[i-6:i].mean() for i in range(a, a+60)])))/100
    fim_abertura = hit - round((hit-15.3)/T)*T    # tempo em que a levada para
    y = np.zeros((int(FIM*SR), 2), np.float32)
    def cola(v0, v1, m0, ent, sai):
        s = x[int(m0*SR):int(m0*SR)+int((v1-v0+sai)*SR)].copy(); e, q = int(ent*SR), int(sai*SR)
        s[:e] *= np.linspace(0,1,e)[:,None]; s[-q:] *= np.linspace(1,0,q)[:,None]
        i = int(v0*SR); L = min(len(s), len(y)-i); y[i:i+L] += s[:L]
    d = hit - HIT_VIDEO; n = round((HIT_VIDEO-MOTO)/T); vM = HIT_VIDEO - n*T - .02
    cola(0, CALMA, fim_abertura-CALMA, .005, .06)
    cola(RE, vM, RE+d-SALTO*T, .35, .02)
    cola(vM, FIM, vM+d, .02, .3)
    with wave.open(AQUI+'/trilha.wav','wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes())
    print(f'batida final {hit:.2f} s; abertura {fim_abertura-CALMA:.2f}-{fim_abertura:.2f}; calmo {RE+d-SALTO*T:.2f}-{vM+d-SALTO*T:.2f}; cheio {vM+d:.2f}-; emenda no vídeo {vM:.2f}')
if __name__ == '__main__':
    mapa()
    if '--mapa' not in sys.argv: trilha()
