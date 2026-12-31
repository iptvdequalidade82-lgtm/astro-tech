"""Mixagem final: voz (já no vídeo mudo) + trilha + efeitos do pacote do usuário.
uso: python3 scripts/som.py out/mudo.mp4 PASTA_DO_PACOTE [versao]   (pacote-sonorizacao-brandify)
Os tempos saem de src/config.ts; os eventos seguem blender/cenas.py."""
import csv, os, re, subprocess, sys, tempfile, zipfile
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); video, pac = sys.argv[1], sys.argv[2]; NOME = 'sao-marcos-cotacao' + ('-' + sys.argv[3] if len(sys.argv) > 3 else '')
TRILHA, INICIO = 'nudisco-116bpm-b.mp3', 7.3  # a virada cai em "de verdade!"; a nota final, logo depois da última palavra
c = open(A + '/src/config.ts', encoding='utf-8').read(); N0 = float(re.search(r'N0 = ([\d.]+)', c)[1]); P = {k: N0 + float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', c[c.index('const V'):c.index('};')])}
M = []; e = lambda t, s, v, m: M.append((round(t, 3), s, v, m)); FOTO = P['foto'] + .06
e(.10, 'swish', -14, 'câmera desliza na receita'); e(P['tem'] - .02, 'woosh', -13, 'câmera recua')
for t, v, m in ((P['receita'] + .62, -7, 'frasco de cápsulas pousa'), (P['tres'] + .02, -7, 'xarope pousa'), (P['ou'] + .02, -6, 'frasco de comprimidos pousa'), (P['quatro'] + .08, -4, 'cartela pousa')): e(t, 'impacto_grave', v, m); e(t + .01, 'click', -9, m)
e(P['medic'], 'camera', -14, 'MEDICAMENTOS'); [e(P['medic'] + .25 + i * .13, 'click', -15 - i % 2 * 2, 'cápsulas quicam') for i in range(3)]
e(P['o1'] - .05, 'woosh', -11, 'corte: carteira'); e(P['importa'] + .1, 'swish', -13, 'cupom desliza'); e(P['total'] + .02, 'impacto_grave', -2, 'TOTAL'); e(P['total'] + .02, 'camera', -12, 'TOTAL'); e(P['compra'], 'swish', -14, 'cupom para')
e(P['e1'] - .12, 'riser', -24, 'subida até o logo'); e(P['e1'] - .1, 'iu_woosh1', -12, 'corte: logo'); e(P['super'] + .02, 'impacto_grave', -1, 'logo'); e(P['super'] + .02, 'camera', -13, 'logo'); e(P['sao'], 'swish', -13, 'SÃO MARCOS'); e(P['marcos'] + .02, 'flash', -13, 'brilho no logo'); e(P['econ'], 'camera', -14, 'ECONOMIZAR'); e(P['verdade'], 'pop_lo', -8, 'DE VERDADE')
e(P['envie'] - .1, 'iu_woosh2', -13, 'corte: sala'); [e(P['envie'] + .02 + i * .11, 'click', -13 - (i * 7 % 4), 'digitação') for i in range(6)]; e(P['lista'] + .16, 'pop_hi', -7, 'mensagem enviada'); e(P['whats'] + .12, 'pop_lo', -6, 'foto da receita enviada'); e(P['whats'], 'camera', -15, 'WHATSAPP')
e(P['nossa'] - .06, 'woosh', -13, 'corte: a equipe'); e(P['equipe'] + .12, 'pop_hi', -7, 'resposta da farmácia'); e(P['disp'] + .14, 'pop_lo', -6, 'disponível')
e(P['e2'] - .04, 'swish', -10, 'corte: cotação'); e(P['prepara'] + .04, 'pop_hi', -7, 'chega o PDF'); e(P['cotacao'] + .04, 'cash', -15, 'COTAÇÃO')
e(P['tudo'] - .06, 'woosh', -13, 'corte: em casa'); e(P['sem'] + .02, 'pop_lo', -8, 'mensagem do cliente'); e(P['casa'], 'camera', -13, 'CASA')
e(P['encontrou'] - .08, 'iu_woosh1', -11, 'corte: etiquetas'); e(P['encontrou'] + .14, 'impacto_grave', -4, 'etiqueta desce'); e(P['encontrou'] + .5, 'swish', -14, 'etiqueta balança'); e(P['barato'], 'camera', -12, 'MAIS BARATO?'); e(P['barato'] + .04, 'cash', -17, 'MAIS BARATO?')
e(P['avise'] - .06, 'woosh', -12, 'corte: conversa'); e(P['avise'] + .08, 'pop_hi', -6, 'mensagem do cliente'); e(P['gente'] + .04, 'pop_lo', -6, 'resposta da farmácia')
e(P['aqui'] - .1, 'iu_woosh2', -12, 'corte: remédios'); e(P['super2'] + .02, 'swish', -10, 'etiqueta da casa desce'); e(P['super2'] + .14, 'impacto_grave', -3, 'etiqueta da casa'); e(P['tudo2'], 'camera', -15, 'DE TUDO'); e(P['preco'], 'impacto_grave', -5, 'PREÇO'); e(P['preco'], 'cash', -15, 'PREÇO')
e(P['consulte'] - .06, 'woosh', -12, 'corte: cotações'); e(P['consulte'] + .12, 'swish', -10, 'primeira cotação'); e(P['condicoes'] - .04, 'swish', -9, 'segunda cotação'); e(P['condicoes'] + .2, 'impacto_grave', -7, 'segunda cotação pousa'); e(P['compare'], 'camera', -12, 'COMPARE')
e(P['esta'] - .12, 'iu_woosh1', -13, 'corte: receita na mesa'); e(P['maos'], 'camera', -14, 'EM MÃOS?'); e(P['tire'] + .1, 'swish', -10, 'celular entra como câmera'); e(FOTO - .08, 'click', -5, 'botão da câmera'); e(FOTO + .02, 'iu_shutter', -5, 'foto'); e(FOTO + .08, 'flash', -11, 'clarão')
e(P['mande'] + .08, 'pop_hi', -6, 'foto enviada'); e(P['whats2'] + .24, 'pop_lo', -6, 'resposta da farmácia')
e(P['peca'] - .05, 'woosh', -12, 'corte: assinatura'); e(P['peca'] + .1, 'pop_hi', -7, 'botão PEÇA SUA COTAÇÃO'); e(P['venha'] + .06, 'swish', -14, 'contato entra'); [e(P['sua3'] + i * .17, 'click', -16, 'cápsulas quicam') for i in range(3)]; e(P['econ2'] + .3, 'flash', -16, 'brilho no botão')
e(P['super3'], 'impacto_grave', -3, 'assinatura'); e(P['super3'], 'camera', -13, 'assinatura'); e(P['pesquise'], 'pop_lo', -7, 'PESQUISE'); e(P['compare2'], 'pop_hi', -7, 'COMPARE'); e(P['econ3'], 'impacto_grave', -3, 'ECONOMIZE'); e(P['econ3'], 'camera', -12, 'ECONOMIZE')
M.sort(); E_ = A + '/entrega'; os.makedirs(E_, exist_ok=True); mapa = E_ + '/mapa-efeitos.csv'
with open(mapa, 'w', encoding='utf-8', newline='') as h: w = csv.writer(h, delimiter=';', lineterminator='\n'); w.writerow(['tempo', 'efeito', 'volume', 'momento']); w.writerows(M)
with tempfile.TemporaryDirectory() as d:
    print(subprocess.run([sys.executable, pac + '/sonorizar.py', video, mapa, f'{E_}/{NOME}.mp4', '--trilha', f'{pac}/trilhas-originais/{TRILHA}', '--inicio', str(INICIO), '--stems', d, '--fade', '0.4', '--sob-voz', '-14', '--final', '-6'], check=True, capture_output=True, text=True).stdout.strip())
    with zipfile.ZipFile(f'{E_}/{NOME}-sons.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        z.write(d + '/efeitos-sonoros-sincronizados.wav', 'efeitos-sonoros-sincronizados.wav'); z.write(mapa, 'mapa-efeitos.csv')
        for n in sorted({m[1] for m in M}): z.write(f'{pac}/efeitos/{n}.wav', f'efeitos-usados/{n}.wav')
