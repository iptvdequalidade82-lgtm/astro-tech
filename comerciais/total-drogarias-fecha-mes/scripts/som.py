"""Mixagem final: voz (já no vídeo) + trilha + efeitos do pacote do usuário.
uso: python3 scripts/som.py out/render-bruto.mp4 PASTA_DO_PACOTE   (pacote-sonorizacao-brandify)
O mapa sai dos tempos de src/config.ts (mesmos números, em segundos do vídeo)."""
import csv, os, re, shutil, subprocess, sys, tempfile, zipfile
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
video, pacote = sys.argv[1], sys.argv[2]
TRILHA = 'nudisco-116bpm-b.mp3'
INICIO = 18.04  # o trecho cheio da trilha (25 s) entra no FECHA MÊS e o seguinte (39 s) segura o fechamento
cfg = open(AQUI + '/src/config.ts', encoding='utf-8').read()
N0 = float(re.search(r'N0 = ([\d.]+)', cfg)[1])
W = {k: N0 + float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', cfg[cfg.index('export const P'):cfg.index('} as const')])}
q = lambda n: n / 60
M = []
def e(t, som, vol, txt): M.append((round(t, 3), som, vol, txt))
def bate(t, txt, forte=False):
    e(t + q(4), 'camera', -13, txt)
    if forte: e(t + q(4), 'impacto_grave', -2, txt)
corte = lambda t, txt, som='woosh': e(t - q(1), som, -12, 'troca de tela: ' + txt)
bate(W['amanha'], 'É AMANHÃ!', True)
e(W['vinte'] - q(2), 'swish', -8, 'folha do 27 é arrancada'); e(W['vinte'] + q(12), 'flash', -14, 'aparece o 28')
e(W['de1'] + q(4), 'iu_woosh1', -14, 'faixa 28 de dezembro')
corte(W['voces'], 'vocês pediram'); e(W['voces'] + q(4), 'pop_lo', -8, 'balão de fala'); e(W['pediram'] + q(3), 'pop_hi', -9, 'PEDIRAM')
bate(W['atendeu'], 'placa ATENDEU!', True)
corte(W['as'], 'loja'); e(W['as'] + q(6), 'swish', -12, 'faixa AS TÃO ESPERADAS'); e(W['ofertas'] + q(3), 'iu_woosh2', -13, 'faixa OFERTAS')
e(W['fecha'] - q(6), 'riser', -24, 'subida até FECHA MÊS'); bate(W['fecha'] - q(2), 'FECHA', True); bate(W['mes'] - q(1), 'MÊS', True)
e(W['fecha'] + q(8), 'flash', -12, 'estouro de oferta'); e(W['total'], 'pop_lo', -8, 'marca na placa'); e(W['drogarias'] + q(6), 'camera', -15, 'nome completo')
corte(W['e2'], 'cuidar'); bate(W['cuidar'] - q(2), 'CUIDAR')
corte(W['de4'], 'economizar', 'iu_woosh1'); e(W['economizar'] + q(8), 'pop_lo', -8, 'cofrinho'); e(W['economizar'] + q(26), 'cash', -15, 'moedas no cofrinho')
bate(W['de5'], 'placa DE VERDADE!', True)
corte(W['e3'], 'terminar o ano'); bate(W['pagando'], 'PAGANDO'); e(W['menos'], 'impacto_grave', 0, 'MENOS! esmaga PAGANDO'); e(W['menos'], 'camera', -12, 'MENOS!'); e(W['menos'] + q(10), 'cash', -17, 'MENOS!')
corte(W['fique'], 'Instagram'); e(W['fique'] + q(8), 'pop_lo', -8, 'anel do perfil'); e(W['instagram'] + q(3), 'pop_hi', -8, 'botão @totaldrogarias')
e(W['e4'] - q(6), 'click', -5, 'toque no perfil'); e(W['e4'] + q(5), 'woosh', -13, 'anel abre'); bate(W['nao'], 'NÃO'); e(W['nenhuma'] + q(3), 'swish', -12, 'faixa NENHUMA'); bate(W['oferta'], 'OFERTA!', True)
corte(W['vem'], 'sacola')
for i in range(4): e(W['total2'] + q(i * 11 + 9), 'pop_hi' if i % 2 else 'pop_lo', -10, 'produto cai na sacola')
e(W['voce'] + q(3), 'iu_woosh2', -14, 'faixa VOCÊ TAMBÉM!')
e(W['vemFinal'] - q(3), 'riser', -24, 'subida até o VEM!'); bate(W['vemFinal'] - q(2), 'VEM!', True)
s9 = W['fim'] + q(8)
e(s9 + q(6), 'woosh', -12, 'troca de tela: assinatura'); e(s9 + q(13), 'camera', -14, 'FECHA MÊS'); e(s9 + q(22), 'impacto_grave', -2, '28/12'); e(s9 + q(22), 'camera', -13, '28/12'); e(s9 + q(30), 'pop_hi', -11, 'Instagram')
M.sort()
E_ = AQUI + '/entrega'; os.makedirs(E_, exist_ok=True); mapa = E_ + '/mapa-efeitos.csv'
with open(mapa, 'w', encoding='utf-8', newline='') as h:
    c = csv.writer(h, delimiter=';', lineterminator='\n'); c.writerow(['tempo', 'efeito', 'volume', 'momento']); c.writerows(M)
with tempfile.TemporaryDirectory() as d:
    print(subprocess.run([sys.executable, pacote + '/sonorizar.py', video, mapa, E_ + '/total-drogarias-fecha-mes.mp4', '--trilha', f'{pacote}/trilhas-originais/{TRILHA}', '--inicio', str(INICIO), '--stems', d, '--fade', '0.5', '--sob-voz', '-13', '--final', '-6'], check=True, capture_output=True, text=True).stdout.strip())
    with zipfile.ZipFile(E_ + '/efeitos-sincronizados.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        z.write(d + '/efeitos-sonoros-sincronizados.wav', 'efeitos-sonoros-sincronizados.wav'); z.write(mapa, 'mapa-efeitos.csv')
        for n in sorted({m[1] for m in M}): z.write(f'{pacote}/efeitos/{n}.wav', f'efeitos-usados/{n}.wav')
