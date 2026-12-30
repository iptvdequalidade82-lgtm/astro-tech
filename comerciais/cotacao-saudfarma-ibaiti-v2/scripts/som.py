"""Mixagem final: voz (já no vídeo mudo) + trilha + efeitos do pacote do usuário.
uso: python3 scripts/som.py out/mudo.mp4 PASTA_DO_PACOTE [versao]   (pacote-sonorizacao-brandify)
Os tempos saem de src/config.ts; os eventos seguem src/mundo.ts."""
import csv, os, re, subprocess, sys, tempfile, zipfile
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); video, pac = sys.argv[1], sys.argv[2]; NOME = 'saudfarma-prime-cotacao' + ('-' + sys.argv[3] if len(sys.argv) > 3 else '')
TRILHA, INICIO = 'cinematica-motivacional-120bpm.mp3', 21.6  # a virada cai no logo; o acorde final cai depois da última palavra
c = open(A + '/src/config.ts', encoding='utf-8').read(); N0 = float(re.search(r'N0 = ([\d.]+)', c)[1]); P = {k: N0 + float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', c[c.index('const V'):c.index('};')])}
LOGO, FOTO = P['aqui'] - .15, P['foto'] + .12
M = []; e = lambda t, s, v, m: M.append((round(t, 3), s, v, m))
bate = [.3, P['receita'] + .52, P['tres'] + .12, P['quatro'] + .1]
for i, b in enumerate(bate): e(b, 'impacto_grave', [-7, -6, -5, -3][i], f'caixa {i+1} cai na carteira'); e(b, 'camera', -15, f'caixa {i+1} cai')
for i, b in enumerate(bate[1:]): e(b + .14, 'pop_hi' if i % 2 else 'pop_lo', -11, 'sinal de mais aparece')
T = P['total'] + .14; e(T - .22, 'swish', -12, 'TOTAL despenca'); e(T, 'impacto_grave', 0, 'TOTAL cai na pilha'); e(T, 'camera', -11, 'TOTAL cai na pilha')
e(P['bolso'], 'impacto_grave', -4, 'carteira esmagada'); e(P['bolso'] + .06, 'cash', -15, 'cédulas espirram')
e(LOGO + .5, 'riser', -24, 'subida até o logo'); e(LOGO + .3, 'woosh', -12, 'o sinal de mais sobe girando'); e(LOGO + .62, 'impacto_grave', -3, 'o mais vira a cruz do logo'); e(P['prime'] - .1, 'flash', -13, 'fita dourada passa'); e(P['rodrigo'] + .1, 'camera', -14, 'FARMÁCIA DO RODRIGO'); e(P['ibaiti'], 'pop_lo', -9, 'em Ibaiti')
e(P['voce'] - .02, 'iu_woosh1', -12, 'mergulho na cruz branca, entra a casa'); e(P['esse'] + .1, 'pop_hi', -8, 'cartão do total salta da tela')
e(P['casa'] - .22, 'swish', -12, 'telhado desce'); e(P['casa'] - .02, 'impacto_grave', -4, 'telhado encaixa no celular'); e(P['mande'] - .15, 'iu_woosh2', -13, 'telhado sai')
e(P['sua'] + .1, 'pop_lo', -7, 'lista aparece'); e(P['whats'] + .12, 'click', -6, 'toque em enviar'); e(P['whats'] + .35, 'swish', -10, 'lista entra na conversa')
e(P['a2'] + .2, 'woosh', -13, 'remédios saem da conversa')
for i in range(4): e(P['que2'] + i * .16 + .08, 'pop_hi' if i % 2 else 'pop_lo', -8, f'visto no medicamento {i+1}')
for i in range(4): e(P['passa'] + .19 + i * .1, 'click', -7, f'etiqueta de preço {i+1}')
e(P['precos'] + .12, 'cash', -17, 'preços'); e(P['e2'] + .3, 'iu_woosh1', -15, 'sacola sobe')
for i in range(4): e(P['combina'] + .54 + i * .07, 'pop_lo', -9 - i, 'caixa cai na sacola')
e(P['a3'] + .2, 'swish', -13, 'porta e capacho chegam'); e(P['voce2'] - .04, 'impacto_grave', -4, 'sacola pousa no capacho')
e(P['esta2'] + .06, 'woosh', -11, 'receita cobre a tela'); e(P['maos'], 'camera', -15, 'EM MÃOS?'); e(P['mande2'] + .08, 'swish', -10, 'celular entra como câmera'); e(FOTO - .06, 'click', -5, 'botão da câmera'); e(FOTO + .04, 'iu_shutter', -5, 'foto'); e(FOTO + .1, 'flash', -11, 'clarão da foto')
e(P['peca'] + .1, 'pop_hi', -8, 'botão Peça sua cotação'); e(P['peca'] + .4, 'swish', -14, 'fita dourada no logo final')
for i in range(4): e(P['sua2'] + i * .09 + .05, 'pop_lo' if i % 2 else 'pop_hi', -13, 'caixas na assinatura')
e(P['cotacao'], 'impacto_grave', -5, 'assinatura completa')
M.sort(); E_ = A + '/entrega'; os.makedirs(E_, exist_ok=True); mapa = E_ + '/mapa-efeitos.csv'
with open(mapa, 'w', encoding='utf-8', newline='') as h: w = csv.writer(h, delimiter=';', lineterminator='\n'); w.writerow(['tempo', 'efeito', 'volume', 'momento']); w.writerows(M)
with tempfile.TemporaryDirectory() as d:
    print(subprocess.run([sys.executable, pac + '/sonorizar.py', video, mapa, f'{E_}/{NOME}.mp4', '--trilha', f'{pac}/trilhas-originais/{TRILHA}', '--inicio', str(INICIO), '--stems', d, '--fade', '0.4', '--sob-voz', '-14', '--final', '-6'], check=True, capture_output=True, text=True).stdout.strip())
    with zipfile.ZipFile(f'{E_}/{NOME}-sons.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        z.write(d + '/efeitos-sonoros-sincronizados.wav', 'efeitos-sonoros-sincronizados.wav'); z.write(mapa, 'mapa-efeitos.csv')
        for n in sorted({m[1] for m in M}): z.write(f'{pac}/efeitos/{n}.wav', f'efeitos-usados/{n}.wav')
