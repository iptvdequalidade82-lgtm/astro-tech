"""Mixagem final: locução + trilha + efeitos do pacote do usuário.
uso: python3 scripts/som.py out/mudo.mp4 PASTA_DO_PACOTE nome-da-saida   (pacote-sonorizacao-brandify)
Os tempos saem de src/config.ts: P (palavras) e V (viradas de câmera)."""
import csv, os, re, subprocess, sys, tempfile, zipfile
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
video, pacote, nome = sys.argv[1:4]
TRILHA, INICIO = 'moombahton-marimba-105bpm.mp3', 0.9   # a virada cai em "sua lista"; a nota final, no número completo
cfg = open(AQUI + '/src/config.ts', encoding='utf-8').read()
N0 = float(re.search(r'N0 = ([\d.]+)', cfg)[1]); W = {k: N0 + float(v) for k, v in re.findall(r'(\w+): w\(([\d.]+)\)', cfg)}
V = {k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', re.search(r'V = \{(.*?)\}', cfg)[1])}
M = []
def e(t, som, vol, txt): M.append((round(t, 3), som, vol, txt))
VIRA = .15   # do começo da virada até o quadro mais rápido
# gancho: a etiqueta bate na receita
e(W['achou'] + .02, 'swish', -14, 'ACHOU'); e(W['caro'] + .04, 'impacto_grave', -3, 'etiqueta bate na receita'); e(W['caro'] + .04, 'camera', -13, 'CARO?'); e(W['caro'] + .1, 'cash', -17, 'etiqueta R$ ???')
for i in range(3): e(W['valor'] + .04 + i * .1, 'th_key1', -9, f'interrogação {i+1} pula')
# de farmácia em farmácia: um som por virada de câmera
e(V['antes'] + VIRA, 'woosh', -10, 'virada: farmácia 1'); e(V['verde'] + VIRA, 'iu_woosh1', -10, 'virada: farmácia 2'); e(V['madeira'] + VIRA, 'iu_woosh2', -10, 'virada: farmácia 3'); e(V['muro'] + VIRA, 'woosh', -9, 'virada: parede clara')
# cotação e logo
e(W['cotacao'] + .08, 'camera', -13, 'COTAÇÃO'); e(W['cotacao'] + .3, 'swish', -10, 'etiqueta cai'); e(W['oti'], 'riser', -25, 'subida até a logo'); e(W['oti'] + .03, 'impacto_grave', -1, 'logo Otifarma'); e(W['oti'] + .03, 'camera', -13, 'logo Otifarma'); e(W['oti'] + .4, 'flash', -16, 'brilho na logo'); e(W['arapoti'], 'swish', -14, 'DE ARAPOTI')
# mesa: celular fotografa a lista e a receita
e(V['mesa'] + VIRA, 'iu_deepwoosh', -10, 'câmera desce até a mesa'); e(W['mandar'], 'swish', -11, 'celular entra'); e(W['lista'] - .05, 'click', -5, 'toque no botão'); e(W['lista'] + .16, 'iu_shutter', -5, 'foto da lista')
e(W['ou'] + .2, 'swish', -13, 'celular vai até a receita'); e(W['foto'] + .1, 'iu_shutter', -5, 'foto da receita'); e(W['receita2'] + .2, 'iu_woosh2', -14, 'abre o WhatsApp')
e(W['pelo'] + .04, 'pop_lo', -5, 'foto enviada'); e(W['whats'] + .02, 'camera', -14, 'NO WHATSAPP'); e(W['whats'] + .38, 'pop_hi', -6, 'mensagem enviada')
# equipe confere
e(V['equipe'] + VIRA, 'woosh', -10, 'virada: farmácia'); e(W['confere'] + .03, 'camera', -13, 'CONFERE')
for i in range(3): e(W['itens'] - .1 + i * .17, 'click', -4, f'item {i+1} conferido'); e(W['itens'] - .1 + i * .17, 'pop_lo' if i % 2 else 'pop_hi', -11, f'item {i+1} conferido')
# cotação chega
e(V['celular'] + VIRA, 'iu_woosh1', -11, 'celular sobe'); e(W['quanto'] + .02, 'pop_lo', -4, 'cotação chega'); e(W['quanto'] + .02, 'iu_notification', -14, 'cotação chega')
for i in range(6): e(W['fica'] + .1 + i * .09, 'click', -13 + i, 'valor girando')
e(W['compra'] + .1, 'cash', -13, 'valor fecha')
# gostou do valor? / confirma
e(V['etiqueta'] + .1, 'woosh', -10, 'etiqueta desce'); e(V['etiqueta'] + .2, 'impacto_grave', -3, 'etiqueta para'); e(W['valor2'], 'camera', -14, 'VALOR?')
e(V['volta'] + .1, 'iu_woosh2', -11, 'etiqueta sobe, celular volta'); e(W['confirma'] + .02, 'pop_hi', -4, 'pedido confirmado'); e(W['pedido'], 'camera', -13, 'O PEDIDO'); e(W['combina'], 'pop_lo', -5, 'farmácia responde')
# entrega em casa
e(V['porta'] + VIRA, 'woosh', -9, 'virada: porta de casa'); e(V['porta'] + .32, 'impacto_grave', -6, 'sacola chega'); e(W['casa'] + .02, 'camera', -13, 'EM CASA'); e(W['casa'] + .1, 'bell', -18, 'campainha')
# assinatura
e(V['fim'] + VIRA, 'iu_woosh1', -9, 'virada: assinatura'); e(W['oti2'], 'impacto_grave', -2, 'papel com a logo'); e(W['oti2'], 'camera', -13, 'papel com a logo')
a, z = W['numero'] - .12, W['tela']
NN = len(re.search(r"WHATSAPP = '(.*?)'", cfg)[1])
for i in range(NN): e(a + (z - a) * (i + .5) / NN, 'click', -8 - (i % 3) * 2, f'algarismo {i+1}')
e(z + .04, 'impacto_grave', -4, 'número completo'); e(z + .04, 'camera', -12, 'número completo')
M.sort(); E_ = AQUI + '/entrega'; os.makedirs(E_, exist_ok=True); mapa = E_ + '/mapa-efeitos.csv'
with open(mapa, 'w', encoding='utf-8', newline='') as h: c = csv.writer(h, delimiter=';', lineterminator='\n'); c.writerow(['tempo', 'efeito', 'volume', 'momento']); c.writerows(M)
with tempfile.TemporaryDirectory() as d:
    v = d + '/v.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', AQUI + '/public/audio/voz.mp3', '-filter_complex', f'[1:a]adelay={int(N0*1000)}:all=1,highpass=f=70,loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,apad[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'pcm_s16le', '-shortest', '-f', 'mov', v], check=True)
    r = subprocess.run([sys.executable, pacote + '/sonorizar.py', v, mapa, f'{E_}/{nome}.mp4', '--trilha', f'{pacote}/trilhas-originais/{TRILHA}', '--inicio', str(INICIO), '--stems', d, '--fade', '0.3', '--sob-voz', '-14', '--final', '-6', '--fim-voz', str(W['fim'])], capture_output=True, text=True)
    print(r.stdout.strip(), r.stderr[-800:]); r.check_returncode()
    with zipfile.ZipFile(E_ + '/efeitos-sincronizados.zip', 'w', zipfile.ZIP_DEFLATED) as q:
        q.write(d + '/efeitos-sonoros-sincronizados.wav', 'efeitos-sonoros-sincronizados.wav'); q.write(mapa, 'mapa-efeitos.csv')
        for n in sorted({m[1] for m in M}): q.write(f'{pacote}/efeitos/{n}.wav', f'efeitos-usados/{n}.wav')
