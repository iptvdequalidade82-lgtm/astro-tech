"""Mixagem final: locução + trilha + efeitos do pacote do usuário.
uso: python3 scripts/som.py out/mudo.mp4 PASTA_DO_PACOTE nome-da-saida   (pacote-sonorizacao-brandify)
Os tempos saem de src/config.ts (palavras) e seguem src/mundo/rota.ts."""
import csv, os, re, subprocess, sys, tempfile, zipfile
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
video, pacote, nome = sys.argv[1:4]
TRILHA, INICIO = 'moombahton-marimba-105bpm.mp3', 0.9   # a virada cai em "sua lista"; a nota final, no número completo
cfg = open(AQUI + '/src/config.ts', encoding='utf-8').read()
N0 = float(re.search(r'N0 = ([\d.]+)', cfg)[1]); W = {k: N0 + float(v) for k, v in re.findall(r'(\w+): w\(([\d.]+)\)', cfg)}
M = []
def e(t, som, vol, txt): M.append((round(t, 3), som, vol, txt))
# gancho
e(W['caro'] + .02, 'impacto_grave', -3, 'etiqueta R$ bate na receita'); e(W['caro'] + .02, 'camera', -13, 'etiqueta R$'); e(W['caro'] + .1, 'cash', -17, 'etiqueta R$')
e(W['receita'] + .3, 'iu_woosh2', -13, 'receita amassa'); e(2.5, 'pop_lo', -9, 'bolinha cai na mesa'); e(2.62, 'th_key1', -5, 'palheta'); e(2.66, 'woosh', -12, 'bolinha dispara')
# de farmácia em farmácia
for i, t in enumerate([2.98, W['de1'], W['farmacia1'] + .04, 3.86, W['farmacia2'] + .02, 4.52]):
    e(t, 'pop_hi' if i % 2 else 'pop_lo', -5, f'batida {i+1} na farmácia'); e(t, 'bell', -21, f'batida {i+1} na farmácia'); 
    if i in (2, 4): e(t + .06, 'cash', -20, 'etiqueta R$?')
F2 = W['faca'] + .05
e(F2, 'th_key1', -5, 'palheta'); e(F2 + .08, 'iu_woosh1', -12, 'bolinha voa'); e(W['cotacao'] + .1, 'swish', -13, 'COTAÇÃO'); e(W['oti'] - .02, 'riser', -25, 'subida até a logo')
T = W['oti']; e(T, 'impacto_grave', -1, 'cai na Otifarma'); e(T, 'camera', -12, 'cai na Otifarma'); e(T + .05, 'flash', -13, 'luzes acendem'); e(T + .42, 'pop_lo', -11, 'quique'); e(T + .76, 'pop_hi', -14, 'quique'); e(W['arapoti'], 'swish', -13, 'DE ARAPOTI')
# WhatsApp
e(W['mandar'] - .2, 'woosh', -12, 'vai para o celular'); e(W['mandar'] + .05, 'swish', -10, 'receita desamassa'); e(W['lista'] + .04, 'pop_hi', -7, 'lista enviada'); e(W['foto'] + .02, 'iu_shutter', -7, 'foto da receita'); e(W['foto'] + .02, 'flash', -13, 'foto da receita')
e(W['receita2'] + .15, 'swish', -11, 'foto entra na conversa'); e(W['receita2'] + .32, 'pop_lo', -7, 'foto enviada'); e(W['whats'], 'camera', -13, 'símbolo do WhatsApp'); e(W['whats'] + .03, 'iu_notification', -13, 'símbolo do WhatsApp'); e(W['whats'] + .24, 'iu_woosh1', -12, 'mensagem sai do celular')
# conferência
e(W['nossa'], 'pop_lo', -10, 'quique')
for i, t in enumerate([W['confere'], W['confere'] + .27, W['itens'], W['itens'] + .27]): e(t, 'pop_hi' if i % 2 else 'pop_lo', -7, f'item {i+1}'); e(t + .06, 'click', -6, f'item {i+1} conferido')
B = W['informa']; e(B - .12, 'woosh', -13, 'vai para o placar'); e(B, 'impacto_grave', -5, 'bate no placar'); e(B + .55, 'iu_counter', -13, 'algarismos girando')
for i in range(4): e(W['compra'] - .28 + i * .12, 'click', -5, f'casa {i+1} do placar'); 
e(W['compra'] + .12, 'cash', -14, 'placar fecha')
# gostou, confirma
e(W['compra'] + .42, 'woosh', -12, 'bola salta o placar'); e(W['gostou'] + .42, 'pop_lo', -8, 'quique'); e(W['valor2'], 'swish', -14, 'DO VALOR?'); e(W['voce'], 'pop_hi', -10, 'quique')
C = W['confirma']; e(C, 'impacto_grave', -1, 'botão confirmar'); e(C, 'th_key3', -8, 'botão confirmar'); e(C + .04, 'flash', -12, 'botão acende'); e(W['pedido'], 'pop_hi', -6, 'vira sacola'); e(W['pedido'] + .03, 'camera', -14, 'vira sacola')
e(W['combina'], 'iu_woosh2', -12, 'sacola salta'); e(W['combina'] + .3, 'pop_lo', -8, 'sacola quica'); e(W['entrega'], 'pop_hi', -8, 'sacola quica'); e(W['casa'], 'impacto_grave', -4, 'sacola na porta'); e(W['casa'], 'camera', -14, 'sacola na porta'); e(W['casa'] + .1, 'bell', -17, 'campainha')
# assinatura
e(W['chame'] + .12, 'woosh', -10, 'câmera sobe ao painel'); e(W['oti2'], 'impacto_grave', -1, 'logo'); e(W['oti2'], 'camera', -12, 'logo'); e(W['pelo2'] + .04, 'pop_lo', -9, 'WhatsApp')
a, z = W['numero'] - .05, W['tela'] + .06
for i in range(15): e(a + (z - a) * (i + .5) / 15, 'click', -8 - (i % 3) * 2, f'algarismo {i+1}')
e(z + .02, 'flash', -11, 'número completo'); e(z + .02, 'camera', -13, 'número completo')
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
