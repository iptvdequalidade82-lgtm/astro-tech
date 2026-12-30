"""Mixagem final: voz (já no vídeo mudo) + trilha + efeitos do pacote do usuário.
uso: python3 scripts/som.py out/mudo.mp4 PASTA_DO_PACOTE [versao]   (pacote-sonorizacao-brandify)
Os tempos saem de src/config.ts; os eventos seguem blender/cenas.py."""
import csv, os, re, subprocess, sys, tempfile, zipfile
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); video, pac = sys.argv[1], sys.argv[2]; NOME = 'saudfarma-prime-cotacao' + ('-' + sys.argv[3] if len(sys.argv) > 3 else '')
TRILHA, INICIO = 'cinematica-motivacional-120bpm.mp3', 21.6  # a virada cai no logo; o acorde final cai depois da última palavra
c = open(A + '/src/config.ts', encoding='utf-8').read(); N0 = float(re.search(r'N0 = ([\d.]+)', c)[1]); P = {k: N0 + float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', c[c.index('const V'):c.index('};')])}
M = []; e = lambda t, s, v, m: M.append((round(t, 3), s, v, m)); FOTO = P['foto'] + .06
e(.10, 'swish', -14, 'câmera desliza na receita'); e(P['tem'] - .02, 'woosh', -13, 'câmera recua')
for t, v, m in ((P['receita'] + .62, -7, 'frasco de cápsulas pousa'), (P['tres'] + .02, -7, 'xarope pousa'), (P['ou'] + .02, -6, 'frasco de comprimidos pousa'), (P['quatro'] + .08, -4, 'cartela pousa')): e(t, 'impacto_grave', v, m); e(t + .01, 'click', -9, m)
e(P['quatro'] + .18, 'pop_lo', -12, 'segunda cartela'); e(P['medic'], 'camera', -14, 'MEDICAMENTOS'); [e(P['medic'] + .25 + i * .13, 'click', -15 - i % 2 * 2, 'cápsulas quicam') for i in range(4)]
e(P['e1'] - .02, 'woosh', -11, 'corte: carteira'); e(P['total'] - .02, 'swish', -11, 'cupom desliza'); e(P['total'] + .1, 'impacto_grave', -2, 'TOTAL'); e(P['total'] + .1, 'camera', -12, 'TOTAL'); e(P['dif'], 'camera', -14, 'DIFERENÇA')
e(P['bolso'] - .06, 'swish', -10, 'cupom volta para a carteira'); e(P['bolso'] + .08, 'impacto_grave', -2, 'carteira fecha'); e(P['bolso'] + .16, 'cash', -15, 'moedas saltam')
e(P['aqui'] - .14, 'riser', -24, 'subida até o logo'); e(P['aqui'] - .12, 'iu_woosh1', -12, 'corte: cruz do logo'); e(P['saud'] + .12, 'impacto_grave', -1, 'SAUDFARMA'); e(P['saud'] + .12, 'camera', -13, 'SAUDFARMA'); e(P['prime'] + .1, 'flash', -12, 'PRIME em ouro'); e(P['farmacia'] + .05, 'swish', -14, 'FARMÁCIA DO'); e(P['rodrigo'] + .12, 'impacto_grave', -5, 'RODRIGO'); e(P['ibaiti'], 'pop_lo', -8, 'em Ibaiti')
e(P['voce'] - .04, 'iu_woosh2', -13, 'corte: sala'); e(P['pode'] + .3, 'swish', -12, 'celular levanta'); e(P['valor'] + .1, 'pop_lo', -11, 'celular apoia na mesa')
n = 9; a_, b_ = P['pode'] + .5, P['casa'] + .2; [e(a_ + (b_ - a_) * i / n + (.03 if i % 3 == 1 else 0), 'click', -13 - (i * 7 % 4), 'digitação') for i in range(n)]
e(P['mande'] - .06, 'woosh', -13, 'corte: conversa'); e(P['mande'] + .04, 'pop_hi', -7, 'mensagem enviada'); e(P['lista'], 'pop_lo', -6, 'foto da receita enviada'); e(P['whats'], 'camera', -14, 'WHATSAPP')
e(P['a2'] - .06, 'woosh', -13, 'corte: a equipe'); e(P['verifica'] - .02, 'pop_hi', -7, 'resposta da farmácia'); e(P['disp'], 'pop_lo', -6, 'disponível')
e(P['passa'] - .06, 'swish', -10, 'corte: cotação'); e(P['passa'] + .14, 'pop_hi', -7, 'chega o PDF'); e(P['precos'] + .04, 'cash', -15, 'PREÇOS')
e(P['e2'] + .02, 'woosh', -13, 'corte: entrega'); e(P['combina'] + .12, 'pop_lo', -9, 'mensagem da entrega'); e(P['a3'] - .02, 'swish', -11, 'sacola desce'); e(P['a3'] + .24, 'impacto_grave', -2, 'sacola pousa'); e(P['entrega'] + .06, 'pop_hi', -9, 'horário combinado'); e(P['voce2'] + .14, 'pop_lo', -9, 'combinado')
e(P['esta2'] - .12, 'iu_woosh1', -13, 'corte: receita na mesa'); e(P['maos'], 'camera', -14, 'EM MÃOS?'); e(P['mande2'] + .12, 'swish', -10, 'celular entra como câmera'); e(FOTO - .08, 'click', -5, 'botão da câmera'); e(FOTO + .02, 'iu_shutter', -5, 'foto'); e(FOTO + .08, 'flash', -11, 'clarão')
e(P['foto'] + .32, 'woosh', -13, 'corte: assinatura'); e(P['peca'] + .08, 'pop_hi', -7, 'botão PEÇA SUA COTAÇÃO'); e(P['sua2'] + .1, 'swish', -14, 'contato entra'); [e(P['sua2'] + .2 + i * .15, 'click', -16, 'cápsulas quicam') for i in range(3)]; e(P['cotacao'], 'impacto_grave', -5, 'assinatura completa'); e(P['cotacao'] + .5, 'flash', -16, 'brilho no botão')
M.sort(); E_ = A + '/entrega'; os.makedirs(E_, exist_ok=True); mapa = E_ + '/mapa-efeitos.csv'
with open(mapa, 'w', encoding='utf-8', newline='') as h: w = csv.writer(h, delimiter=';', lineterminator='\n'); w.writerow(['tempo', 'efeito', 'volume', 'momento']); w.writerows(M)
with tempfile.TemporaryDirectory() as d:
    print(subprocess.run([sys.executable, pac + '/sonorizar.py', video, mapa, f'{E_}/{NOME}.mp4', '--trilha', f'{pac}/trilhas-originais/{TRILHA}', '--inicio', str(INICIO), '--stems', d, '--fade', '0.4', '--sob-voz', '-14', '--final', '-6'], check=True, capture_output=True, text=True).stdout.strip())
    with zipfile.ZipFile(f'{E_}/{NOME}-sons.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        z.write(d + '/efeitos-sonoros-sincronizados.wav', 'efeitos-sonoros-sincronizados.wav'); z.write(mapa, 'mapa-efeitos.csv')
        for n in sorted({m[1] for m in M}): z.write(f'{pac}/efeitos/{n}.wav', f'efeitos-usados/{n}.wav')
