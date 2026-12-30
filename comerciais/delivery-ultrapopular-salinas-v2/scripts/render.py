"""Render com borrão de movimento de verdade: 12 amostras por quadro onde a imagem corre, 3 no resto. Uso: python3 scripts/render.py out/imagem.mp4 [quadro_ini quadro_fim]"""
import json, os, shutil, subprocess, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = sys.argv[1]; N = [int(v) for v in sys.argv[2:] if v.isdigit()]; A, Z = N if N else (0, 687)
W = json.load(open('src/tempos.json'))['palavras']
RAP = [(0, .3), (2.3, 2.9), (3.2, 3.5), (4.0, 4.4), (5.7, 6.05), (7.95, 8.3), (9.4, 9.8), (9.85, 11.42), (11.4, 12.2), (13.2, 13.65), (14.2, 14.6), (15.55, 16.05), (17.7, 18.12), (18.5, 18.95), (20.3, 20.65)]
rapido = lambda q: any(a <= q / 30 <= b for a, b in RAP)
segs, i = [], A
while i < Z:
    j = i
    while j < Z and rapido(j) == rapido(i): j += 1
    segs.append((i, j, 12 if rapido(i) else 3)); i = j
T = SAIDA + '.partes'
if '--retoma' not in sys.argv: shutil.rmtree(T, ignore_errors=True)
os.makedirs(T, exist_ok=True)
def roda(c):
    for k in range(4):
        if subprocess.run(c, stdout=subprocess.DEVNULL).returncode == 0: return
        print('tentando de novo', k + 1, flush=True)
    sys.exit('falhou: ' + ' '.join(c))
if '--retoma' not in sys.argv: subprocess.run(['npx', 'remotion', 'bundle', 'src/index.ts', '--out-dir', 'out/bundle', '--log=error'], check=True)
L = []
for a, b, S in segs:
    p = f'{T}/{a:04d}'; L.append(f"file '{os.path.abspath(p)}.mp4'")
    if os.path.exists(p + '.mp4'): continue
    roda(['npx', 'remotion', 'render', 'out/bundle', 'Salinas', p + 'x.mp4', '--props', json.dumps({'S': S}), f'--frames={a*S}-{b*S-1}', '--muted', '--crf=8', '--log=error', '--timeout=90000'])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p + 'x.mp4', '-vf', f"tmix=frames={S},select='eq(mod(n\\,{S})\\,{S-1})',setpts=N/30/TB", '-r', '30', '-c:v', 'libx264', '-crf', '6', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', p + '.mp4'], check=True); os.remove(p + 'x.mp4')
    print(a, b, S, flush=True)
open(T + '/l.txt', 'w').write('\n'.join(L))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', T + '/l.txt', '-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', SAIDA], check=True)
