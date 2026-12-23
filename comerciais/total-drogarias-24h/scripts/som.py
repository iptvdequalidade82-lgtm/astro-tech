"""Mixagem final: voz (já no vídeo) + trilha + efeitos do pacote + sirene do vídeo de referência.
uso: python3 scripts/som.py out/render-bruto.mp4 PASTA_DO_PACOTE   (pacote-sonorizacao-brandify)
Gera entrega/total-drogarias-24h.mp4, entrega/total-drogarias-24h-sem-sirene.mp4 e o zip dos efeitos."""
import os, shutil, subprocess, sys, tempfile, zipfile
import numpy as np
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
video, pacote = sys.argv[1], sys.argv[2]
SR = 48000
TRILHA = 'drum-and-bass-festivo-174bpm.mp3'
INICIO = 7.57    # a virada da trilha (11,10 s) cai logo após as cartelas baterem (3,53 s) e a batida da volta cai no VEM!
ENTRA = 0.98     # antes disso só a sirene
def ff(args, **k): return subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *args], check=True, capture_output=True, **k).stdout
def le(f, af='anull'): return np.frombuffer(ff(['-i', f, '-af', af, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).reshape(-1, 2).copy()
def grava(x, o): ff(['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', o], input=x.astype(np.float32).tobytes())
def trecho(x, ini, pontos):
    """recorta a sirene com envelope [(t, dB)] e devolve (audio, tempo do pico)"""
    n = int(pontos[-1][0] * SR); y = x[int(ini * SR):int(ini * SR) + n].copy(); t = np.arange(len(y)) / SR
    y *= (10 ** (np.interp(t, [p[0] for p in pontos], [p[1] for p in pontos]) / 20))[:, None]
    return y, int(np.abs(y).max(1).argmax()) / SR
E_ = os.path.join(AQUI, 'entrega')
with tempfile.TemporaryDirectory() as d:
    fx = os.path.join(d, 'efeitos'); shutil.copytree(os.path.join(pacote, 'efeitos'), fx)
    tr = le(os.path.join(pacote, 'trilhas-originais', TRILHA), f'atrim=start={INICIO},asetpts=PTS-STARTPTS')
    k = int(ENTRA * SR); tr[:k] = 0; r = int(.02 * SR); tr[k:k + r] *= np.linspace(0, 1, r)[:, None]
    grava(tr, d + '/trilha.wav')
    si = le(os.path.join(AQUI, 'public', 'audio', 'sirene.wav')); si /= np.abs(si).max()
    a, pa = trecho(si, 0, [(0, -40), (.05, -9), (.68, -9), (.85, -21), (2.3, -24), (2.9, -60)])
    b, pb = trecho(si, 0, [(0, -40), (.08, -20), (.5, -17), (1.3, -24), (2.0, -60)])
    grava(a, fx + '/sirene_a.wav'); grava(b, fx + '/sirene_b.wav')
    mapa = os.path.join(E_, 'mapa-efeitos.csv'); base = open(mapa, encoding='utf-8').read().rstrip('\n') + '\n'
    com = d + '/mapa.csv'; open(com, 'w', encoding='utf-8').write(base + f'{.24 + pa};sirene_a;0;sirene da abertura\n{23.62 + pb};sirene_b;0;sirene sob o VEM\n')
    for m, nome, st in ((com, 'total-drogarias-24h', d + '/s1'), (mapa, 'total-drogarias-24h-sem-sirene', d + '/s2')):
        print(nome, subprocess.run([sys.executable, os.path.join(pacote, 'sonorizar.py'), video, m, f'{E_}/{nome}.mp4', '--trilha', d + '/trilha.wav', '--efeitos', fx, '--stems', st, '--fade', '0.5', '--sob-voz', '-13', '--final', '-7'], check=True, capture_output=True, text=True).stdout.strip())
    with zipfile.ZipFile(E_ + '/efeitos-sincronizados.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        z.write(d + '/s2/efeitos-sonoros-sincronizados.wav', 'efeitos-sonoros-sincronizados.wav'); z.write(mapa, 'mapa-efeitos.csv')
        for n in sorted({l.split(';')[1] for l in base.splitlines()[1:]}): z.write(f'{fx}/{n}.wav', f'efeitos-usados/{n}.wav')
