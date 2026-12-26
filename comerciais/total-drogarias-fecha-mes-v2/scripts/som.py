"""Mixagem final: voz (já no vídeo) + trilha + efeitos do pacote do usuário.
uso: python3 scripts/som.py out/mudo.mp4 PASTA_DO_PACOTE   (pacote-sonorizacao-brandify)
O mapa sai dos tempos das palavras em src/config.ts; os eventos seguem src/mundo/rota.ts e estacoes.ts."""
import csv, os, re, subprocess, sys, tempfile, zipfile
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
video, pacote = sys.argv[1], sys.argv[2]
TRILHA, INICIO = 'nudisco-116bpm-b.mp3', 18.04  # o trecho cheio entra no FECHA MÊS
cfg = open(AQUI + '/src/config.ts', encoding='utf-8').read()
N0 = float(re.search(r'N0 = ([\d.]+)', cfg)[1])
W = {k: N0 + float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', cfg[cfg.index('export const P'):cfg.index('} as const')])}
M = []
def e(t, som, vol, txt): M.append((round(t, 3), som, vol, txt))
def bate(t, txt, forte=False):
    e(t, 'camera', -13, txt)
    if forte: e(t, 'impacto_grave', -2, txt)
# A. pilha de caixas e calendário
e(W['e1'] + .05, 'pop_lo', -8, 'É cai na pilha'); bate(W['amanha'] + .02, 'AMANHÃ! cai na pilha')
e(W['vinte'] - .3, 'iu_woosh1', -13, 'carrinho dispara'); e(W['vinte'] - .02, 'impacto_grave', 0, 'strike na pilha'); e(W['vinte'], 'camera', -11, 'strike na pilha')
e(W['vinte'] + .3, 'swish', -8, 'folha do 27 vira'); e(W['oito'], 'flash', -13, 'aparece o 28'); e(W['de1'] + .1, 'pop_hi', -10, 'DE DEZEMBRO!')
# B. corredor
e(W['voces'] - .1, 'woosh', -12, 'passa por baixo do calendário'); e(W['voces'], 'pop_lo', -9, 'placa VOCÊS PEDIRAM desce'); e(W['pediram'], 'pop_hi', -10, 'PEDIRAM')
e(W['a1'] - .05, 'swish', -11, 'placa A GENTE ATENDEU desce'); bate(W['atendeu'], 'ATENDEU!', True)
for i, (t, n) in enumerate([(W['pediram'] + .25, 'fralda'), (W['a1'], 'shampoo'), (W['gente'] + .1, 'enxaguante'), (W['atendeu'], 'hidratante'), (W['atendeu'] + .22, 'creme dental'), (W['atendeu'] + .48, 'protetor'), (W['tao'] + .1, 'perfume')]):
    e(t + .62, 'pop_hi' if i % 2 else 'pop_lo', -11, f'{n} cai no carrinho')
e(W['as'] - .05, 'iu_woosh2', -13, 'placa AS TÃO ESPERADAS desce'); e(W['ofertas'], 'camera', -14, 'OFERTAS')
# C. FECHA MÊS
e(W['fecha'] - .24, 'swish', -10, 'placa sobe'); e(W['fecha'] - .1, 'riser', -24, 'subida até FECHA MÊS'); bate(W['fecha'], 'FECHA', True); bate(W['mes'], 'MÊS', True); e(W['mes'] + .06, 'flash', -13, 'papel picado')
e(W['total'] - .05, 'pop_lo', -8, 'letreiro Total Drogarias'); e(W['total'] + .16, 'click', -8, 'letreiro acende'); e(W['drogarias'] + .1, 'swish', -14, 'ola das letras'); e(W['drogarias'] + .55, 'iu_woosh2', -15, 'cavalo de pau')
# D. cuidar, economizar
e(W['e2'] + .1, 'woosh', -12, 'carrinho passa pelo portal'); e(W['hora'], 'pop_lo', -10, 'É HORA DE'); bate(W['cuidar'], 'CUIDAR')
e(W['de4'] + .05, 'iu_woosh1', -13, 'passa pelo CUIDAR'); bate(W['economizar'] + .06, 'ECONOMIZAR', True); e(W['economizar'] + .4, 'cash', -15, 'chuva de moedas'); e(W['de5'], 'pop_lo', -9, 'DE VERDADE!'); e(W['verdade'], 'camera', -13, 'DE VERDADE!')
# E. pagando menos
e(W['e3'] - .15, 'swish', -11, 'ECONOMIZAR sobe'); e(W['e3'] + .12, 'pop_lo', -10, 'placa E TERMINAR O ANO'); e(W['ano'], 'pop_hi', -11, 'O ANO'); e(W['pagando'], 'swish', -13, 'PAGANDO')
e(W['menos'] + .02, 'impacto_grave', 0, 'MENOS! amassa as caixas'); e(W['menos'] + .02, 'camera', -11, 'MENOS!'); e(W['menos'] + .2, 'cash', -17, 'MENOS!')
e(W['fique'] - .12, 'iu_woosh1', -12, 'carrinho salta'); e(W['fique'] + .08, 'impacto_grave', -2, 'atravessa as letras'); e(W['fique'] + .45, 'camera', -15, 'pouso')
# F. celular
e(W['olho'] - .1, 'pop_hi', -8, 'olhos do celular'); e(W['nosso'] + .05, 'pop_lo', -10, '@totaldrogarias'); e(W['instagram'], 'pop_hi', -9, 'INSTAGRAM')
e(W['e4'] - .18, 'click', -5, 'toque na tela'); e(W['e4'] - .02, 'woosh', -10, 'mergulha na tela')
# G. não perca
bate(W['nao'], 'NÃO'); e(W['nenhuma'], 'swish', -11, 'NENHUMA'); bate(W['oferta'], 'OFERTA!', True); e(W['oferta'] + .05, 'flash', -13, 'estouro de oferta')
# H. loja
e(W['vem'] + .1, 'iu_woosh1', -12, 'letreiros sobem'); e(W['para'] + .12, 'pop_lo', -10, 'VEM PARA A'); e(W['total2'], 'click', -7, 'letreiro da loja acende'); e(W['total2'] + .03, 'camera', -14, 'letreiro da loja')
e(W['voce'] - .05, 'pop_lo', -9, 'VOCÊ'); e(W['tambem'], 'pop_hi', -9, 'TAMBÉM!')
e(W['vemFinal'] - .1, 'riser', -24, 'subida até o VEM!'); bate(W['vemFinal'], 'VEM! sai da porta', True); e(W['vemFinal'] + .85, 'woosh', -11, 'VEM! passa pela câmera')
F = W['fim'] + .1
e(F + .1, 'swish', -10, 'faixa vira: FECHA MÊS, DE 28 A 31/12'); e(F + .4, 'impacto_grave', -2, 'cápsulas pousam no logo'); e(F + .4, 'camera', -13, 'cápsulas pousam no logo'); e(F + .62, 'pop_hi', -10, '@totaldrogarias'); e(F + .72, 'pop_lo', -11, 'produtos na frente da loja')
M.sort()
E_ = AQUI + '/entrega'; os.makedirs(E_, exist_ok=True); mapa = E_ + '/mapa-efeitos.csv'
with open(mapa, 'w', encoding='utf-8', newline='') as h:
    c = csv.writer(h, delimiter=';', lineterminator='\n'); c.writerow(['tempo', 'efeito', 'volume', 'momento']); c.writerows(M)
with tempfile.TemporaryDirectory() as d:
    print(subprocess.run([sys.executable, pacote + '/sonorizar.py', video, mapa, E_ + '/total-drogarias-fecha-mes-v2.mp4', '--trilha', f'{pacote}/trilhas-originais/{TRILHA}', '--inicio', str(INICIO), '--stems', d, '--fade', '0.5', '--sob-voz', '-13', '--final', '-6'], check=True, capture_output=True, text=True).stdout.strip())
    with zipfile.ZipFile(E_ + '/efeitos-sincronizados-v2.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        z.write(d + '/efeitos-sonoros-sincronizados.wav', 'efeitos-sonoros-sincronizados.wav'); z.write(mapa, 'mapa-efeitos.csv')
        for n in sorted({m[1] for m in M}): z.write(f'{pacote}/efeitos/{n}.wav', f'efeitos-usados/{n}.wav')
