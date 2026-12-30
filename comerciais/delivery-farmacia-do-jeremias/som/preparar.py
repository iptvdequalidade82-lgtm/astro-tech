#!/usr/bin/env python3
"""Prepara a trilha e o mapa de efeitos. Requer ffmpeg e numpy.
  python3 som/preparar.py         refaz trilha.wav e mapa-efeitos.csv
  python3 som/preparar.py --mapa  refaz só o mapa
O mapa é regravado: ajuste aqui, não no CSV. Todos os efeitos são do pacote do cliente."""
import os, subprocess, sys, wave
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); SR = 48000
PACOTE = os.environ.get('PACOTE_SOM', '/mnt/project-files/biblioteca-de-som/pacote-sonorizacao-brandify')
TECLAS = [7.66, 7.77, 7.86, 7.98, 8.10, 8.19, 8.32, 8.42, 8.53, 8.63, 8.74] + [10.40, 10.51, 10.60, 10.72, 10.81, 10.93, 11.04, 11.13, 11.25, 11.36, 11.45]

MAPA = [ # (tempo, efeito, volume dB, momento, corte em s ou None)
 (0.02, 'iu_deepwoosh', -13, 'câmera abre do rosto para a sala', None), (0.10, 'pop_lo', -13, 'Atenção', None),
 (0.71, 'impacto_grave', -8, 'CARLÓPOLIS!', None), (0.71, 'camera', -15, 'CARLÓPOLIS!', None),
 (1.68, 'iu_woosh1', -8, 'a sala some, o sofá dispara', None), (2.02, 'iu_boom', -11, 'sofá na rua', .7), (2.30, 'iu_deepwoosh', -14, 'rua passando', None),
 (2.82, 'pop_lo', -9, 'farmácia?', None), (3.05, 'woosh', -16, 'rua passando', None), (3.50, 'iu_woosh2', -15, 'rua passando', None),
 (3.84, 'iu_filmburn', -13, 'freada, volta para a sala', None), (3.94, 'impacto_grave', -7, 'Calma!', None), (3.94, 'iu_boom', -15, 'Calma!', .5),
 (4.80, 'swish', -14, 'Você não precisa nem', None), (5.64, 'pop_hi', -17, 'nem', None),
 (6.00, 'iu_woosh2', -10, 'corte: celular na mão', None), (6.50, 'pop_lo', -5, 'SOFÁ!', None), (6.50, 'iu_boom', -16, 'SOFÁ!', .4),
 (7.05, 'iu_mouse_a', -9, 'tela acende', None), (7.05, 'iu_deepwoosh', -17, 'câmera entra no celular', None),
 *[(t, ('th_key3', 'th_key5', 'th_key4')[i % 3], (-15, -18, -16, -19)[i % 4], 'digitando', None) for i, t in enumerate(TECLAS)],
 (8.90, 'iu_mouse_b', -9, 'toque em enviar', None), (8.94, 'pop_hi', -8, 'mensagem sai', None), (9.30, 'pop_lo', -15, 'Jeremias', None),
 (10.08, 'iu_notification', -11, 'a farmácia responde', None), (11.02, 'swish', -14, 'Faça seu', None),
 (11.56, 'iu_mouse_b', -9, 'toque em enviar', None), (11.60, 'pop_hi', -8, 'pedido sai', None),
 (11.96, 'iu_woosh1', -8, 'a rua sai da tela do celular', None), (12.26, 'impacto_grave', -9, 'RECEBA: moto', None), (12.42, 'iu_deepwoosh', -12, 'moto na rua', None),
 (12.82, 'pop_lo', -12, 'no conforto', None),
 (13.24, 'iu_woosh2', -9, 'moto sai, corta para a sala', None), (13.66, 'pop_lo', -8, 'caixa chega', None), (13.94, 'iu_boom', -14, 'casa', .5), (13.94, 'camera', -17, 'casa', None),
 (14.86, 'swish', -10, 'entregador sai, foco no casal', None), (15.93, 'pop_hi', -10, 'sabe!', None), (15.95, 'th_glass', -18, 'sabe!', None),
 (16.62, 'woosh', -12, 'câmera avança: Precisou?', None), (16.66, 'pop_lo', -8, 'Precisou?', None),
 (17.40, 'iu_woosh2', -10, 'corte para o amarelo', None), (17.46, 'impacto_grave', -7, 'CHAMA!', None), (17.50, 'iu_boom', -13, 'CHAMA!', .6), (18.64, 'camera', -15, 'Jeremias!', None),
 (19.10, 'iu_deepwoosh', -9, 'moto corta o quadro', None), (19.52, 'swish', -11, 'logo', None), (19.84, 'th_ratchet', -20, 'moto para', None),
 (19.90, 'pop_lo', -9, 'delivery', None), (20.27, 'pop_hi', -15, 'facilita', None), (21.04, 'pop_lo', -5, 'botão do WhatsApp', None), (21.95, 'iu_boom', -13, 'batida final', 1.0),
]
def mapa():
    with open(AQUI + '/mapa-efeitos.csv', 'w', encoding='utf-8') as f:
        f.write('tempo;efeito;volume;momento;corte\n')
        for t, e, v, m, c in sorted(MAPA, key=lambda x: x[0]): f.write(f'{t:.2f};{e};{v};{m};{c or ""}\n')
    print(len(MAPA), 'efeitos no mapa')

# ---- TRILHA ---- electropop-violao-112bpm, sem repetir nenhum trecho:
#  abertura (levada cheia, que na música termina num respiro) -> silêncio no "Calma!" -> violão calmo do
#  sofá até o pedido -> levada cheia quando a moto arranca -> batida final logo depois da voz.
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
