"""Prepara os materiais reais (Poly Haven, CC0; multidão: Unsplash) para o vídeo.
Uso: python3 scripts/prep_real.py <pasta com tex/ hdr/ mod/ ceu/> <foto da multidão>"""
import json, sys, os, base64
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
SRC, MULT = sys.argv[1:3]; OUT = 'public/real'
# céus: recorte de 200 graus de largura, de -10 a 80 graus de altura, com o trecho escolhido no centro
for nome, arq, centro in (('ceu-dia', 'kloofendal_48d_partly_cloudy_puresky', .42), ('ceu-tarde', 'belfast_sunset_puresky', .575)):
    a = np.asarray(Image.open(f'{SRC}/ceu/{arq}.jpg').convert('RGB')); H, W = a.shape[:2]; a = np.roll(a, int((.5 - centro) * W), 1); w = int(W * 200 / 360 / 2)
    Image.fromarray(a[int(H * 10 / 180):int(H * 100 / 180), W // 2 - w:W // 2 + w]).resize((4096, 1843)).save(f'{OUT}/{nome}.jpg', quality=92)
# superfícies: cor (com oclusão) e um mapa normal.xy + rugosidade
for nome, arq in (('calcada', 'concrete_pavers_02'), ('asfalto', 'asphalt_02'), ('grama', 'leafy_grass'), ('reboco', 'painted_plaster_wall'), ('madeira', 'oak_wood_planks'), ('telha', 'clay_roof_tiles_02'), ('couro', 'fabric_leather_02'), ('casca', 'japanese_camphor_bark')):
    p = f'{SRC}/tex/{arq}/'; L = lambda n, m='RGB': np.asarray(Image.open(p + n).convert(m).resize((1024, 1024)))
    ao = L('ao.jpg', 'L') if os.path.exists(p + 'ao.jpg') else np.full((1024, 1024), 255, np.uint8)
    Image.fromarray((L('diff.jpg') * (.45 + .55 * (ao[..., None] / 255.))).clip(0, 255).astype(np.uint8)).save(f'{OUT}/{nome}-cor.jpg', quality=90)
    n = L('nor.jpg'); r = L('rough.jpg', 'L') if os.path.exists(p + 'rough.jpg') else L('arm.jpg')[..., 1]
    Image.fromarray(np.dstack([n[..., 0], n[..., 1], r])).save(f'{OUT}/{nome}-rel.jpg', quality=93, subsampling=0)
# multidão: a parte clara vira transparência
m = np.asarray(Image.open(MULT).convert('L')).astype(np.float32); H, W = m.shape; m = m[int(H * .27):int(H * .72), :int(W * .855)]
a = np.clip((150 - m) / 70, 0, 1); a[int(a.shape[0] * .52):] = 1
Image.fromarray(np.dstack([np.minimum(m, 60).astype(np.uint8)] * 3 + [(a * 255).astype(np.uint8)])).save(f'{OUT}/multidao.png')

# modelos
T = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def abrir(n):
    d = f'{SRC}/mod/{n}/'; g = json.load(open(f'{d}{n}.gltf')); B = [open(d + b['uri'], 'rb').read() for b in g['buffers']]
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; t = T[a['componentType']]; c = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride')
        if s and s != c * t().itemsize: x = np.stack([np.frombuffer(B[v['buffer']], t, c, o + k * s) for k in range(a['count'])])
        else: x = np.frombuffer(B[v['buffer']], t, a['count'] * c, o).reshape(-1, c)
        return x
    return d, g, acc
def tex(d, g, i, n, tam, alfa=None):
    s = Image.open(d + g['images'][g['textures'][i]['source']]['uri']).convert('RGB').resize((tam, tam))
    if not alfa: s.save(f'{OUT}/{n}.jpg', quality=90); return f'{n}.jpg'
    al = np.asarray(Image.open(d + alfa).convert('L').resize((tam, tam))); c = np.asarray(s).copy(); c[al < 60] = np.median(c[al > 200], 0)
    Image.fromarray(np.dstack([c, al])).save(f'{OUT}/{n}.png'); return f'{n}.png'
def ilhas(ix, n):
    """componentes ligados por índice (cada folha é uma ilha)"""
    p = np.arange(n)
    while True:
        m = p[ix].min(1); q = p.copy(); np.minimum.at(q, ix.ravel(), np.repeat(m, 3)); q = q[q]
        if (q == p).all(): return p
        p = q
meta = {}; rng = np.random.default_rng(3)
def grava(nome, prims):
    b = bytearray(); ps = []
    for p in prims:
        o = {'n': len(p['pos']), 'i': len(p['ix']) * 3, 'tex': p['tex'], 'folha': p['folha'], 'at': len(b)}
        for k, t in (('pos', np.float32), ('nor', np.float32), ('uv', np.float32), ('ix', np.uint32)): b += p[k].astype(t).tobytes()
        ps.append(o)
    open(f'{OUT}/{nome}.bin', 'wb').write(b); meta[nome] = ps; print(nome, [(x['i'] // 3, x['tex'], x['folha']) for x in ps], round(len(b) / 1e6, 1), 'MB')
def pega(n, nome, malhas=None, alvo=None, alfa=None, folhas=None):
    d, g, acc = abrir(n); pr = []
    for mi, m in enumerate(g['meshes']):
        if malhas and mi not in malhas: continue
        for p in m['primitives']:
            mt = g['materials'][p['material']]; ix = acc(p['indices']).reshape(-1, 3).astype(np.int64); pos, nor = acc(p['attributes']['POSITION']).copy(), acc(p['attributes']['NORMAL']); uv = acc(p['attributes']['TEXCOORD_0'])
            fl = mt.get('alphaMode') in ('BLEND', 'MASK') and 'glass' not in mt['name'].lower(); vidro = mt.get('alphaMode') == 'BLEND' and 'glass' in mt['name'].lower()
            print('  ', n, mt['name'], mt.get('alphaMode'), len(ix), pos.min(0), pos.max(0))
            if alvo and len(ix) > alvo:
                q = ilhas(ix, len(pos)); ids, inv, ct = np.unique(q, return_inverse=True, return_counts=True); f = (folhas if fl and folhas else alvo) / len(ix); print('   ilhas', len(ids), ct[:5])
                if fl:
                    keep = rng.random(len(ids)) < f; c = np.stack([np.bincount(inv, pos[:, k]) / ct for k in range(3)], 1); e = min(2.3, 1.2 * f ** -.33); pos = c[inv] + (pos - c[inv]) * e; ix = ix[keep[inv[ix[:, 0]]]]
                else:
                    big = ct >= np.sort(ct)[::-1][min(len(ct) - 1, 60)]; ix = ix[big[inv[ix[:, 0]]]]
            u, iv = np.unique(ix, return_inverse=True); ix = iv.reshape(-1, 3)
            bc = mt['pbrMetallicRoughness'].get('baseColorTexture'); t = tex(d, g, bc['index'], f"{nome}-{p['material']}", 1024, alfa if fl else None) if bc else ''
            pr.append(dict(pos=pos[u], nor=nor[u], uv=uv[u], ix=ix, tex=t, folha=bool(fl), vidro=vidro))
    grava(nome, pr)
pega('island_tree_02', 'arvore', alvo=26000, folhas=70000, alfa='leaves_alpha.png'); pega('shrub_02', 'arbusto', malhas=[0], alfa='Alpha.png'); pega('street_lamp_01', 'poste')
json.dump(meta, open(f'{OUT}/modelos.json', 'w'))
