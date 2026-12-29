"""Mixagem final: voz (já no vídeo) + trilha + efeitos do pacote do usuário.
uso: python3 scripts/som.py out/mudo.mp4 PASTA_DO_PACOTE   (pacote-sonorizacao-brandify)
Os tempos saem das palavras em src/config.ts; os eventos seguem src/mundo/mundo.ts e falas.ts."""
import csv, os, re, subprocess, sys, tempfile, zipfile
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
video, pacote = sys.argv[1], sys.argv[2]
TRILHA, INICIO = 'nudisco-116bpm-a.mp3', 6.5  # a nota final cai na assinatura
cfg = open(AQUI + '/src/config.ts', encoding='utf-8').read()
N0 = float(re.search(r'N0 = ([\d.]+)', cfg)[1])
W = {k: N0 + float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', cfg[cfg.index('export const P'):cfg.index('} as const')])}
M = []
def e(t, som, vol, txt): M.append((round(t, 3), som, vol, txt))
def bate(t, txt, forte=False):
    e(t + .06, 'camera', -13, txt)
    if forte: e(t + .06, 'impacto_grave', -2, txt)
# presente cai na rua
e(.12, 'iu_woosh1', -13, 'presente despenca'); e(.4, 'impacto_grave', 0, 'presente bate no chão'); e(W['nesta'] + .1, 'pop_lo', -10, 'É NESTA'); bate(W['quarta'], 'QUARTA-'); bate(W['feira'], 'FEIRA!', True)
e(W['o1'] + .1, 'swish', -12, 'O GRANDE'); bate(W['dia'], 'DIA'); bate(W['chegou'], 'CHEGOU!', True)
e(W['ideal'], 'woosh', -13, 'câmera sobe para a loja'); e(W['ideal'] + .1, 'click', -7, 'letreiro acende'); e(W['ideal'] + .16, 'pop_lo', -13, 'A IDEAL FARMA'); bate(W['comemora'], 'COMEMORA'); bate(W['dez'], '10 no telhado', True); e(W['anos'] + .1, 'swish', -13, 'ANOS DE HISTÓRIA')
e(W['e1'] + .35, 'iu_woosh2', -14, 'volta para o presente'); e(W['ganha'], 'pop_lo', -10, 'QUEM GANHA'); e(W['presente'], 'pop_hi', -11, 'O PRESENTE'); e(W['pode'], 'pop_lo', -11, 'PODE SER'); bate(W['voce'], 'VOCÊ! salta para a frente', True)
e(W['vamos'] + .2, 'swish', -13, 'VAMOS SORTEAR'); e(W['moto'] - .2, 'riser', -22, 'presente tremendo')
e(W['moto'] - .1, 'impacto_grave', 0, 'presente abre'); e(W['moto'] - .06, 'flash', -11, 'papel picado'); bate(W['moto'] + .05, 'MOTO'); bate(W['eletrica'], 'ELÉTRICA'); e(W['moto'] + .64, 'impacto_grave', -4, 'moto pousa'); e(W['novinha'] + .05, 'click', -8, 'farol acende'); e(W['novinha'] + .12, 'pop_hi', -9, 'NOVINHA!')
# compras e cupons
e(W['ainda'] + .15, 'woosh', -11, 'câmera corre para as compras'); e(W['ainda'] + .25, 'camera', -14, 'sacola cai'); bate(W['tempo'], 'TEMPO!'); e(W['tempo'] + .2, 'impacto_grave', -6, 'globo cai')
e(W['cada'] + .1, 'swish', -13, 'A CADA'); bate(W['cinquenta'], 'R$ 50', True); e(W['cinquenta'] + .3, 'cash', -15, 'R$ 50'); e(W['compras'], 'pop_lo', -10, 'EM COMPRAS'); e(W['voceganha'] + .15, 'swish', -12, 'VOCÊ GANHA'); bate(W['um'], '1 CUPOM!', True); e(W['cupom'], 'swish', -9, 'cupom sai da sacola')
e(W['quanto'] + .1, 'iu_woosh2', -14, 'chuva de cupons'); e(W['quanto'] + .15, 'pop_lo', -11, 'QUANTO MAIS'); e(W['comprar'] + .05, 'pop_hi', -11, 'COMPRAR')
for i in range(9): e(W['quanto'] + .75 + i * .24, 'pop_hi' if i % 2 else 'pop_lo', -17, 'cupom entra no globo')
bate(W['mais'] + .06, 'MAIS'); bate(W['chances'], 'CHANCES', True); e(W['ganhar'], 'pop_hi', -10, 'DE GANHAR!')
# data, hora, live
e(W['dia30'] + .15, 'woosh', -11, 'câmera volta para a loja, sol se põe'); bate(W['trinta'] + .05, '30', True); e(W['dezembro'], 'swish', -13, 'DE DEZEMBRO'); e(W['as'] + .14, 'pop_lo', -11, 'ÀS'); bate(W['dezoito'] + .05, '18H', True)
e(W['ao'], 'iu_woosh1', -12, 'câmera corre para o celular'); e(W['ao'] + .08, 'impacto_grave', -4, 'celular cai em pé'); bate(W['vivo'] + .05, 'AO VIVO!'); e(W['live'], 'iu_notification', -15, 'live começa'); e(W['ao'] + .3, 'impacto_grave', -7, 'caixa de som cai'); e(W['fabiano'] - .04, 'pop_hi', -11, 'LOCUTOR'); bate(W['fabiano'] + .04, 'FABIANO', True); bate(W['sobrenome'] + .04, 'CHURRASCO', True); e(W['sobrenome'] + .3, 'flash', -15, 'luzes no nome')
# festa
e(W['tem'] + .15, 'woosh', -12, 'câmera corre para a pipoca'); e(W['maisq'] + .08, 'pop_lo', -11, 'E TEM MAIS'); e(W['pipoca'], 'impacto_grave', -2, 'carrinho de pipoca cai'); e(W['pipoca'] + .06, 'camera', -12, 'PIPOCA!'); e(W['pipoca'] + .24, 'impacto_grave', -8, 'segunda caixa de som cai')
for i, d in enumerate([.12, .2, .27, .38, .46, .55, .68, .8]): e(W['pipoca'] + d, 'pop_hi' if i % 3 else 'pop_lo', -14, 'pipoca estoura')
e(W['frente'] + .15, 'iu_woosh2', -13, 'câmera abre'); bate(W['loja'], 'DA LOJA!', True); e(W['chame'] + .12, 'swish', -12, 'CHAME A'); bate(W['familia'], 'FAMÍLIA')
e(W['chame'] + .35, 'iu_woosh1', -16, 'público levanta as mãos')
e(W['convide'] + .14, 'swish', -13, 'CONVIDE OS'); bate(W['amigos'], 'AMIGOS'); e(W['venha'] + .02, 'pop_lo', -10, 'VENHA PRA'); bate(W['festa'], 'FESTA!', True); e(W['festa'] + .1, 'flash', -11, 'fogos e papel picado')
e(W['ideal2'] + .05, 'woosh', -13, 'câmera chega no logo'); e(W['ideal2'] + .7, 'pop_hi', -8, 'coração surge no telhado'); e(W['ideal2'] + .74, 'iu_notification', -17, 'coração'); bate(W['dez2'], '10 ANOS', True); e(W['dez2'] + .72, 'swish', -13, 'DE HISTÓRIA'); e(W['cuidando'] + .1, 'pop_lo', -10, 'CUIDANDO'); bate(W['voce2'] - .05, 'DE VOCÊ!')
e(W['e3'] + .35, 'iu_deepwoosh', -10, 'moto entra na rua'); e(W['sorte'], 'swish', -12, 'SUA SORTE'); bate(W['sobre'], 'SOBRE 2 RODAS!', True); e(W['rodas'] + .1, 'woosh', -11, 'moto freia'); e(W['rodas'] + .2, 'flash', -13, 'fogos')
F = W['fim'] + .3
e(F - .1, 'swish', -10, 'SORTEIO'); e(F + .18, 'impacto_grave', -1, '30/12'); e(F + .18, 'camera', -12, '30/12'); e(F + .36, 'pop_lo', -9, '18H, AO VIVO'); e(F + .55, 'pop_hi', -9, 'regra do cupom'); e(F + .95, 'flash', -15, 'fogos')
M.sort()
E_ = AQUI + '/entrega'; os.makedirs(E_, exist_ok=True); mapa = E_ + '/mapa-efeitos.csv'
with open(mapa, 'w', encoding='utf-8', newline='') as h:
    c = csv.writer(h, delimiter=';', lineterminator='\n'); c.writerow(['tempo', 'efeito', 'volume', 'momento']); c.writerows(M)
with tempfile.TemporaryDirectory() as d:
    print(subprocess.run([sys.executable, pacote + '/sonorizar.py', video, mapa, E_ + '/ideal-farma-sorteio-ao-vivo.mp4', '--trilha', f'{pacote}/trilhas-originais/{TRILHA}', '--inicio', str(INICIO), '--stems', d, '--fade', '0.6', '--sob-voz', '-13', '--final', '-6'], check=True, capture_output=True, text=True).stdout.strip())
    with zipfile.ZipFile(E_ + '/efeitos-sincronizados.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        z.write(d + '/efeitos-sonoros-sincronizados.wav', 'efeitos-sonoros-sincronizados.wav'); z.write(mapa, 'mapa-efeitos.csv')
        for n in sorted({m[1] for m in M}): z.write(f'{pacote}/efeitos/{n}.wav', f'efeitos-usados/{n}.wav')
