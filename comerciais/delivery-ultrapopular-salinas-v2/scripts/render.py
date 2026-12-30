"""Render com borrão de movimento de verdade: 12 amostras por quadro onde a imagem corre, 3 no resto. Uso: python3 scripts/render.py out/imagem.mp4 [quadro_ini quadro_fim]"""
from concurrent.futures import ThreadPoolExecutor
import json, os, shutil, subprocess, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = sys.argv[1]; N = [int(v) for v in sys.argv[2:] if v.isdigit()]; A, Z = N if N else (0, 687)
W = json.load(open('src/tempos.json'))['palavras']
RAP = [(0, .3), (2.3, 2.9), (3.2, 3.5), (4.0, 4.4), (5.7, 6.05), (7.95, 8.3), (9.4, 9.8), (9.85, 11.42), (11.4, 12.36), (13.2, 13.65), (14.2, 14.6), (15.55, 16.34), (17.1, 17.3), (17.6, 18.1), (18.4, 18.95), (20.3, 20.65)]
rapido = lambda q: any(a <= q / 30 <= b for a, b in RAP)
BUN = 'out/bundle-final'
T = SAIDA + '.partes'
if '--retoma' not in sys.argv: shutil.rmtree(T, ignore_errors=True)
os.makedirs(T, exist_ok=True)
def roda(c):
    for k in range(4):
        if subprocess.run(c, stdout=subprocess.DEVNULL).returncode == 0: return
        print('tentando de novo', k + 1, flush=True)
    sys.exit('falhou: ' + ' '.join(c))
if '--retoma' not in sys.argv: subprocess.run(['npx', 'remotion', 'bundle', 'src/index.ts', '--out-dir', BUN, '--log=error'], check=True)
def parte(a, b, S):
    p = f'{T}/{a:04d}'
    roda(['npx', 'remotion', 'render', BUN, 'Salinas', p + 'x.mp4', '--props', json.dumps({'S': S}), f'--frames={a*S}-{b*S-1}', '--muted', '--crf=8', '--log=error', '--timeout=30000', '--concurrency=1'])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p + 'x.mp4', '-vf', f"tmix=frames={S},select='eq(mod(n\\,{S})\\,{S-1})',setpts=N/30/TB", '-r', '30', '-c:v', 'libx264', '-crf', '6', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', p + 'y.mp4'], check=True)
    os.remove(p + 'x.mp4'); os.rename(p + 'y.mp4', p + '.mp4'); print(a, b, S, flush=True)
L, F, a = [], [], A
while a < Z:
    p = f'{T}/{a:04d}'; L.append(f"file '{os.path.abspath(p)}.mp4'"); S = 12 if rapido(a) else 3
    if os.path.exists(p + '.mp4'):  # parte pronta de uma rodada anterior
        a += int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', p + '.mp4'], capture_output=True, text=True, check=True).stdout.strip().strip(',')); continue
    b = a
    while b < Z and b - a < 24 // S * 5 and rapido(b) == rapido(a): b += 1
    F.append((a, b, S)); a = b
with ThreadPoolExecutor(4) as pool: list(pool.map(lambda f: parte(*f), F))
open(T + '/l.txt', 'w').write('\n'.join(L))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', T + '/l.txt', '-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', SAIDA], check=True)
