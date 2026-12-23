"""Objetos 3D do Reel "Etiqueta zero" (Blender via bpy 5.x, Cycles CPU).

  python3 scripts/objetos.py all --rascunho        # versões rápidas, mesma proporção
  python3 scripts/objetos.py caixa coracao         # finais, um modo por objeto
Opções: --amostras N  --escala 0.5  --saida pasta  --threads 3
Modos: caixa medidor glicosimetro bombinha coracao receita documento cpf prateleira loja
('loja' grava também porta-esq e porta-dir). As medidas vão para medidas.json.

Tudo é modelado aqui; os rótulos são SVG/HTML com as fontes do projeto, rasterizados pelo Chromium.
O letreiro usa os traçados oficiais de src/brand/logoPaths.ts, sem redesenho.
Eixos: X direita, Y para o fundo, Z para cima; a frente dos objetos olha para -Y.
"""
import argparse, json, math, os, random, re, subprocess, sys, tempfile
from pathlib import Path
import bpy, bmesh
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

RAIZ = Path(__file__).resolve().parent.parent
TMP = Path(tempfile.gettempdir()) / 'objetos-associadas'
TMP.mkdir(exist_ok=True)
CHROME = os.environ.get('CHROME', '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell')
C = dict(teal='#01AAA9', tealDeep='#008786', tealInk='#064B4C', tealSoft='#CFEFEE', orange='#FC7903', orangeDeep='#D95F00',
         orangeSoft='#FFE3CA', paper='#F7F5F2', white='#F4F4F2', gray='#C9CED0', ink='#1D2321')
rad = math.radians

# ---------- cor, materiais, texturas ----------
def lin(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v) + (1,)

_mats = {}
def mat(cor, rough=.34, coat=.12, sss=0., emis=0.):
    k = (cor, rough, coat, sss, emis)
    if k in _mats: return _mats[k]
    m = bpy.data.materials.new(cor); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = lin(C.get(cor, cor))
    p.inputs['Roughness'].default_value = rough
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Specular IOR Level'].default_value = .28  # menos véu branco: a cor da marca fica cheia
    p.inputs['Coat Roughness'].default_value = .18
    if sss:
        p.inputs['Subsurface Weight'].default_value = sss
        p.inputs['Subsurface Scale'].default_value = .12
    if emis:
        p.inputs['Emission Color'].default_value = lin(C.get(cor, cor))
        p.inputs['Emission Strength'].default_value = emis
    _mats[k] = m
    return m

def mat_img(arq, rough=.36, coat=.1, emis=0., alfa=False):
    k = (str(arq), rough, coat, emis, alfa)
    if k in _mats: return _mats[k]
    m = bpy.data.materials.new(Path(arq).stem); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    p = n['Principled BSDF']; t = n.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(str(arq)); t.interpolation = 'Cubic'; t.extension = 'EXTEND'
    l.new(t.outputs['Color'], p.inputs['Base Color'])
    if alfa: l.new(t.outputs['Alpha'], p.inputs['Alpha'])
    p.inputs['Roughness'].default_value = rough
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Specular IOR Level'].default_value = .28  # menos véu branco: a cor da marca fica cheia
    p.inputs['Coat Roughness'].default_value = .18
    if emis:
        l.new(t.outputs['Color'], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = emis
    _mats[k] = m
    return m

def mat_vidro(op=.1, cor='#BFE6E6', brilho=.22):
    """Vidro barato e com alfa de verdade: quase todo transparente, um véu claro e reflexo do softbox."""
    m = bpy.data.materials.new('vidro'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    out = n['Material Output']; n.remove(n['Principled BSDF'])
    tr, di, gl = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeBsdfDiffuse'), n.new('ShaderNodeBsdfGlossy')
    di.inputs['Color'].default_value = lin(cor); gl.inputs['Roughness'].default_value = .12
    a, b = n.new('ShaderNodeMixShader'), n.new('ShaderNodeMixShader')
    a.inputs[0].default_value = op; b.inputs[0].default_value = brilho * .3
    l.new(tr.outputs[0], a.inputs[1]); l.new(di.outputs[0], a.inputs[2])
    l.new(a.outputs[0], b.inputs[1]); l.new(gl.outputs[0], b.inputs[2]); l.new(b.outputs[0], out.inputs[0])
    return m

FONTES = ''.join(f"@font-face{{font-family:{fam};src:url(file://{RAIZ}/public/fonts/{f}) format('woff2');font-weight:{w};font-stretch:62% 125%;font-style:{st}}}"
                 for fam, f, w, st in [('Archivo', 'archivo-latin-wdth-normal.woff2', '100 900', 'normal'), ('Archivo', 'archivo-latin-wdth-italic.woff2', '100 900', 'italic'),
                                       ('Inter', 'inter-latin-500-normal.woff2', '500', 'normal'), ('Inter', 'inter-latin-700-normal.woff2', '700', 'normal')])
def textura(nome, w, h, svg, fundo=None, esc=1.):
    """Rasteriza um SVG de viewBox w x h em PNG."""
    pw, ph = round(w * esc), round(h * esc)
    html = TMP / f'{nome}.html'; png = TMP / f'{nome}.png'
    html.write_text(f"<meta charset=utf8><style>{FONTES}*{{margin:0}}body{{width:{pw}px;height:{ph}px;overflow:hidden;background:{fundo or 'transparent'}}}"
                    f"svg{{display:block}}.a{{font-family:Archivo}}.i{{font-family:Inter}}</style><svg width={pw} height={ph} viewBox='0 0 {w} {h}'>{svg}</svg>", encoding='utf8')
    subprocess.run([CHROME, '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--default-background-color=00000000',
                    '--virtual-time-budget=2500', f'--window-size={pw},{ph}', f'--screenshot={png}', f'file://{html}'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return png

# ---------- malhas ----------
def add(nome, me, m=None, ang=35):
    o = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(o)
    if m: me.materials.clear(); me.materials.append(m)
    liso(me, ang)
    return o

def liso(me, ang=35):
    me.shade_smooth()
    if ang < 180: me.set_sharp_from_angle(angle=rad(ang))

def assa(o, ang=35):
    """Aplica os modificadores."""
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear(); o.data = me; liso(me, ang)
    return o

def T(o, loc=(0, 0, 0), rx=0, ry=0, rz=0, s=1):
    """Transforma a geometria (graus), acumulando sobre o que já foi feito."""
    if isinstance(s, (int, float)): s = (s, s, s)
    M = Matrix.Translation(loc) @ Matrix.Rotation(rad(rz), 4, 'Z') @ Matrix.Rotation(rad(ry), 4, 'Y') @ Matrix.Rotation(rad(rx), 4, 'X') @ Matrix.Diagonal((*s, 1))
    for x in (o if isinstance(o, (list, tuple)) else [o]): x.data.transform(M); x.data.update()
    return o

def filete(pts, r, n=8, fechado=True):
    """Arredonda os cantos de uma poligonal 2D. r: número ou lista."""
    out, N = [], len(pts)
    for i, p in enumerate(pts):
        ri = r[i] if isinstance(r, (list, tuple)) else r
        if ri <= 0 or (not fechado and i in (0, N - 1)): out.append(tuple(p)); continue
        p = Vector(p); a = (Vector(pts[i - 1]) - p); b = (Vector(pts[(i + 1) % N]) - p)
        ang = a.angle(b)
        if ang > math.pi - .02: out.append(tuple(p)); continue
        t = min(ri / math.tan(ang / 2), a.length * .499, b.length * .499); ri = t * math.tan(ang / 2)
        a.normalize(); b.normalize()
        c = p + (a + b).normalized() * (ri / math.sin(ang / 2))
        v0, v1 = (p + a * t) - c, (p + b * t) - c
        th = v0.angle_signed(v1)
        for k in range(n + 1):
            q = v0.copy(); q.rotate(Matrix.Rotation(-th * k / n, 2)); out.append(tuple(c + q))
    return out

def ret(w, h, r, n=10): return filete([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], r, n)

def placa(contornos, esp, bev=.02, m=None, res=4, nome='placa', ang=35):
    """Extruda contornos 2D (x, z) com bisel; a face da frente fica em y = -esp/2."""
    if isinstance(contornos[0][0], (int, float)): contornos = [contornos]
    cu = bpy.data.curves.new(nome, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    for pts in contornos:
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
        for q, p in zip(sp.points, pts): q.co = (p[0], p[1], 0, 1)
    cu.extrude = max(esp / 2 - bev, 0); cu.bevel_depth = bev; cu.bevel_resolution = res; cu.offset = -bev
    o = bpy.data.objects.new(nome, cu); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    return T(add(nome, me, m, ang), rx=90)

def relevo(contornos, esp, chanfro, m, nome='relevo'):
    """Extrusão exata de um traçado (letreiro): a silhueta não muda, só um chanfro para dentro na frente."""
    from mathutils.geometry import tessellate_polygon
    def area(c): return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(c, c[1:] + c[:1])) / 2
    cs = sorted(contornos, key=lambda c: -abs(area(c)))
    def dentro(p, c):
        s = False
        for (x1, y1), (x2, y2) in zip(c, c[1:] + c[:1]):
            if (y1 > p[1]) != (y2 > p[1]) and p[0] < (x2 - x1) * (p[1] - y1) / (y2 - y1) + x1: s = not s
        return s
    grupos = []
    for c in cs:
        pai = next((g for g in grupos if dentro(c[0], g[0])), None)
        if pai: pai.append(c if area(c) < 0 else c[::-1])
        else: grupos.append([c if area(c) > 0 else c[::-1]])
    vs, fs = [], []
    for g in grupos:
        ant, frente = len(vs), []
        for c in g:
            N = len(c); b0 = len(vs)
            nor = []
            for i in range(N):
                a, p, q = Vector(c[i - 1]), Vector(c[i]), Vector(c[(i + 1) % N])
                e1, e2 = (p - a).normalized(), (q - p).normalized(); n = Vector((-e1.y - e2.y, e1.x + e2.x))
                n = n.normalized() if n.length > 1e-4 else Vector((-e1.y, e1.x)); nor.append(n / max(.6, n.dot(Vector((-e1.y, e1.x)))))
            for z, rec in ((esp / 2, 0), (-esp / 2 + chanfro, 0), (-esp / 2 + chanfro * .3, chanfro * .3), (-esp / 2, chanfro)):
                for i in range(N): vs.append((c[i][0] + nor[i].x * rec, z, c[i][1] + nor[i].y * rec))
            for k in range(3):
                for i in range(N): j = (i + 1) % N; fs.append((b0 + k * N + i, b0 + k * N + j, b0 + (k + 1) * N + j, b0 + (k + 1) * N + i))
            frente += range(b0 + 3 * N, b0 + 4 * N)
        polis, k = [], 0
        for c in g: polis.append([Vector((*p, 0)) for p in c]); k += len(c)
        for tri in tessellate_polygon(polis): fs.append(tuple(frente[i] for i in tri))
    me = bpy.data.meshes.new(nome); me.from_pydata(vs, [], fs); me.validate()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = add(nome, me, m, 28)
    for f in me.polygons:
        if f.normal.y < -.999: f.use_smooth = False
    return o

def torno(perfil, m=None, seg=64, ang=35, nome='torno', arco=None, uv=False):
    """Revolução em torno de Z de um perfil [(r, z)]. arco=(a0, a1) em graus, 0 = frente."""
    a0, a1 = arco or (0, 360); fecha = arco is None
    n = seg if fecha else seg + 1
    vs, fs = [], []
    for i in range(n):
        a = rad(a0 + (a1 - a0) * i / seg)
        for r, z in perfil: vs.append((r * math.sin(a), -r * math.cos(a), z))
    P = len(perfil)
    for i in range(seg):
        j = (i + 1) % n
        for k in range(P - 1): fs.append((i * P + k, j * P + k, j * P + k + 1, i * P + k + 1))
    me = bpy.data.meshes.new(nome); me.from_pydata(vs, [], fs)
    if uv:
        zs = [z for _, z in perfil]; ul = me.uv_layers.new()
        for f in me.polygons:
            i = f.index // (P - 1)
            for li in f.loop_indices:
                vi = me.loops[li].vertex_index; c = vi // P
                if c < i: c += n
                ul.data[li].uv = (c / seg, (vs[vi][2] - min(zs)) / (max(zs) - min(zs)))
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    if arco is None: bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    return add(nome, me, m, ang)

def bloco(w, d, h, bev=.04, m=None, seg=4, loc=(0, 0, 0)):
    """Caixa apoiada em z=0, centrada em x e y."""
    me = bpy.data.meshes.new('bloco'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, verts=bm.verts, vec=(w, d, h)); bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, h / 2))
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=seg, profile=.5, affect='EDGES')
    bm.to_mesh(me); bm.free()
    return T(add('bloco', me, m, 30), loc)

def decal(arq, w, h, m=None, alfa=True, **k):
    me = bpy.data.meshes.new('decal')
    me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)])
    ul = me.uv_layers.new()
    for i, uv in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): ul.data[i].uv = uv
    o = add('decal', me, m or mat_img(arq, alfa=alfa, **k)); o.visible_shadow = False
    return o

def tubo(pts, r, m, res=24):
    cu = bpy.data.curves.new('tubo', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 8; cu.resolution_u = res; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1); sp.use_endpoint_u = True; sp.order_u = 4
    for q, p in zip(sp.points, pts): q.co = (*p, 1)
    o = bpy.data.objects.new('tubo', cu); bpy.context.collection.objects.link(o); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    return add('tubo', me, m, 60)

def funde(objs, m, voxel=.02, suave=8):
    """Une volumes sobrepostos numa pele só, com junções macias."""
    bm = bmesh.new()
    for o in objs: bm.from_mesh(o.data); bpy.data.objects.remove(o)
    me = bpy.data.meshes.new('funde'); bm.to_mesh(me); bm.free()
    o = add('funde', me, m)
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = suave
    return assa(o, 180)

def disco(r, n=48): return [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)]

def caminho(d, passos=10):
    """Path SVG absoluto (M L C Z) -> lista de contornos [(x, -y)]."""
    toks = re.findall(r'[MLCZ]|-?[\d.]+(?:e-?\d+)?', d); i = 0; subs = []; cur = []; cmd = ''
    def num(k):
        nonlocal i
        v = [float(t) for t in toks[i:i + k]]; i += k; return v
    while i < len(toks):
        if toks[i] in 'MLCZ':
            cmd = toks[i]; i += 1
            if cmd == 'Z':
                if len(cur) > 2: subs.append(cur)
                cur = []; continue
        if cmd == 'M':
            if len(cur) > 2: subs.append(cur)
            cur = [tuple(num(2))]; cmd = 'L'
        elif cmd == 'L': cur.append(tuple(num(2)))
        elif cmd == 'C':
            x0, y0 = cur[-1]; a = num(6)
            for k in range(1, passos + 1):
                t = k / passos; u = 1 - t
                cur.append((u**3 * x0 + 3 * u * u * t * a[0] + 3 * u * t * t * a[2] + t**3 * a[4], u**3 * y0 + 3 * u * u * t * a[1] + 3 * u * t * t * a[3] + t**3 * a[5]))
    if len(cur) > 2: subs.append(cur)  # alguns traçados do manual não trazem o Z final
    out = []
    for s in subs:
        lim = [s[0]]
        for p in s[1:]:
            if math.dist(p, lim[-1]) > .06: lim.append(p)
        if math.dist(lim[0], lim[-1]) < .06: lim.pop()
        area = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(lim, lim[1:] + lim[:1]))) / 2
        i = 0
        while i < len(lim) and len(lim) > 3:  # pontos de vai e volta (dobra de 180 graus) viram farpa no relevo
            a, p, q = Vector(lim[i - 1]), Vector(lim[i]), Vector(lim[(i + 1) % len(lim)])
            if (p - a).normalized().dot((q - p).normalized()) < -.97: lim.pop(i); i = max(i - 2, 0)
            else: i += 1
        if len(lim) > 2 and area > .3: out.append([(x, -y) for x, y in lim])  # descarta lascas sem área
    return out

def logo(largura, esp, bev=.006, letras='#FFFFFF', simbolo='orange', emis=0.):
    """Letreiro oficial em relevo, centrado na origem."""
    txt = (RAIZ / 'src/brand/logoPaths.ts').read_text()
    k = largura / 285.2; cx, cy = 420.9, 281.2; objs = []
    for nome, cor in [('FARMACIAS', letras), ('ASSOCIADAS', letras), ('SIMBOLO', simbolo)]:
        paths = json.loads(re.search(r'const ' + nome + r': string\[\] = (\[.*?\]);', txt, re.S)[1])
        for d in paths:
            grupo = [[(x - cx, y + cy) for x, y in c] for c in caminho(d)]
            if grupo: objs.append(T(relevo(grupo, esp / k, bev / k, mat(cor, .34, .1, 0, emis), nome), s=k))
    return objs

# ---------- cena, luz, câmera ----------
def nova():
    bpy.ops.wm.read_factory_settings(use_empty=True); _mats.clear()
    random.seed(7)

def luz(alvo, s, kKey=1., amb=.34, rim=1., ceu=(.93, .96, 1)):
    """Key cima-esquerda (-35°, 50°), fill morno à direita, rim frio atrás à direita. s = porte do objeto."""
    def area(az, el, dist, tam, w, cor, tam2=None):
        d = Vector((math.sin(rad(az)) * math.cos(rad(el)), -math.cos(rad(az)) * math.cos(rad(el)), math.sin(rad(el))))
        L = bpy.data.lights.new('l', 'AREA'); L.energy = w * s * s; L.color = cor; L.shape = 'RECTANGLE'; L.size = tam * s; L.size_y = (tam2 or tam) * s
        o = bpy.data.objects.new('l', L); bpy.context.collection.objects.link(o)
        o.location = Vector(alvo) + d * dist * s; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
        o.visible_camera = False
    area(-35, 50, 3.2, 2.6, 108 * kKey, (1, .985, .965))
    area(62, 12, 3.2, 2.2, 33 * kKey, (1, .95, .89))
    area(142, 24, 3.0, 1.2, 92 * kKey * rim, (.67, .81, 1), 2.4)
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (*ceu, 1); w.node_tree.nodes['Background'].inputs[1].default_value = amb

class Camera:
    """Lente longa enquadrada pela geometria: o recorte é o mesmo no rascunho e no final."""
    def __init__(s, alvo, dist, el=8, az=0):
        d = Vector((math.sin(rad(az)) * math.cos(rad(el)), -math.cos(rad(az)) * math.cos(rad(el)), math.sin(rad(el))))
        s.cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(s.cam)
        s.cam.location = Vector(alvo) + d * dist; s.cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = s.cam
        bpy.context.view_layer.update(); s.inv = s.cam.matrix_world.inverted()
    def uv(s, p):
        q = s.inv @ Vector(p); return q.x / -q.z, q.y / -q.z
    def enquadra(s, objs, larg, margem=.022, caixa=None):
        if caixa: u0, u1, v0, v1 = caixa
        else:
            P = [s.uv(v.co) for o in objs for v in o.data.vertices]
            u0, u1 = min(p[0] for p in P), max(p[0] for p in P); v0, v1 = min(p[1] for p in P), max(p[1] for p in P)
            m = (u1 - u0) * margem; u0 -= m; u1 += m; v0 -= m; v1 += m
        s.W = larg; s.H = round(larg * (v1 - v0) / (u1 - u0)); s.u0, s.v1, s.w, s.h = u0, v1, u1 - u0, (u1 - u0) * s.H / larg
        c = s.cam.data; c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.lens = 36 / s.w; c.clip_end = 500
        c.shift_x = (u0 + u1) / 2 / s.w; c.shift_y = (v1 - s.h / 2) / s.w
        return s
    def fr(s, p):
        u, v = s.uv(p); return round((u - s.u0) / s.w, 4), round((s.v1 - v) / s.h, 4)

def render(nome, cam, amostras=None):
    sc = bpy.context.scene; r = sc.render
    r.engine = 'CYCLES'; r.film_transparent = True; r.threads_mode = 'FIXED'; r.threads = A.threads
    cy = sc.cycles; cy.device = 'CPU'; cy.samples = A.amostras or (12 if A.rascunho else (amostras or 64)); cy.use_adaptive_sampling = True; cy.adaptive_threshold = .015
    cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; cy.denoising_prefilter = 'ACCURATE'
    cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 2; cy.transparent_max_bounces = 16; cy.sample_clamp_indirect = 3; cy.caustics_reflective = False; cy.caustics_refractive = False
    cy.filter_width = 1.3
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    e = A.escala
    r.resolution_x = round(cam.W * e); r.resolution_y = round(cam.H * e); r.resolution_percentage = 100
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '8'; r.image_settings.compression = 60
    alvo = SAIDA / f'{nome}.png'; tmp = SAIDA / f'.{nome}-tmp.png'
    r.filepath = str(tmp); bpy.ops.render.render(write_still=True)
    if e != 1 and A.rascunho:
        from PIL import Image
        Image.open(tmp).resize((cam.W, cam.H), Image.LANCZOS).save(tmp)
    os.replace(tmp, alvo)  # troca atômica: quem estiver animando nunca lê um arquivo pela metade

def mede(nome, cam, base=None, topo=None, **extra):
    """ponto de apoio e topo em fração da imagem (x, y)."""
    arq = SAIDA / 'medidas.json'; d = json.loads(arq.read_text()) if arq.exists() else {}
    d[nome] = dict(largura=cam.W, altura=cam.H, **({'apoio': cam.fr(base)} if base else {}), **({'topo': cam.fr(topo)} if topo else {}), **extra)
    arq.write_text(json.dumps(d, indent=1, ensure_ascii=False))

def malhas(): return [o for o in bpy.context.collection.objects if o.type == 'MESH']

def foto(nome, larg, el=8, dist=14, alvo=None, porte=1., amostras=None, extra=None, chao=True, kKey=1., amb=.34, rim=1., ceu=(.93, .96, 1), frente=False):
    """Enquadra tudo que há na cena, ilumina, rende e mede."""
    objs = malhas(); V = [v.co for o in objs for v in o.data.vertices]
    x = [v.x for v in V]; y = [v.y for v in V]; z = [v.z for v in V]
    c = Vector(((min(x) + max(x)) / 2, (min(y) + max(y)) / 2, (min(z) + max(z)) / 2)); alvo = alvo or c
    cam = Camera(alvo, dist, el).enquadra(objs, larg)
    if chao:  # chão claro invisível: rebate luz por baixo, como num estúdio
        g = bloco(30, 30, .01, 0, mat('#D9DEDE', .8, 0), loc=(0, 0, min(z) - .03)); g.visible_camera = False; g.visible_glossy = False
    luz(alvo, porte, kKey, amb, rim, ceu)
    zb, zt = min(z), max(z)
    pb = [v for v in V if v.z < zb + .06]; pt = [v for v in V if v.z > zt - .02]
    med = lambda P: tuple(sum(p[i] for p in P) / len(P) for i in range(3))
    if frente: ys = min(v.y for v in pb); pb = [v for v in V if v.z < zb + .12 and v.y < ys + .9]  # apoia pela peça da frente
    render(nome, cam, amostras); mede(nome, cam, med(pb), med(pt), **(extra(cam) if extra else {}))

# ---------- objetos ----------
def seg7(txt, x, y, h, cor, inc=.09):
    """Dígitos de sete segmentos em SVG."""
    w, t, g = h * .52, h * .115, h * .018; S = {'0': 'abcdef', '1': 'bc', '2': 'abged', '8': 'abcdefg', '9': 'abcdfg'}; out = ''
    def H(x0, y0): a = t / 2; return f"{x0+g},{y0} {x0+a+g},{y0-a} {x0+w-a-g},{y0-a} {x0+w-g},{y0} {x0+w-a-g},{y0+a} {x0+a+g},{y0+a}"
    def Vv(x0, y0): a = t / 2; L = h / 2; return f"{x0},{y0+g} {x0+a},{y0+a+g} {x0+a},{y0+L-a-g} {x0},{y0+L-g} {x0-a},{y0+L-a-g} {x0-a},{y0+a+g}"
    cx = x
    for ch in txt:
        if ch == ':':
            for yy in (.3, .7): out += f"<circle cx='{cx+t*.35}' cy='{y+h*yy}' r='{t*.72}' fill='{cor}'/>"
            cx += t * 2.7; continue
        P = dict(a=H(cx, y), g=H(cx, y + h / 2), d=H(cx, y + h), f=Vv(cx, y), e=Vv(cx, y + h / 2), b=Vv(cx + w, y), c=Vv(cx + w, y + h / 2))
        for k in 'abcdefg': out += f"<polygon points='{P[k]}' fill='{cor}' opacity='{1 if k in S[ch] else .06}'/>"
        cx += w + t * 2.1
    return f"<g transform='translate({(y+h)*inc} 0) skewX({-math.degrees(math.atan(inc))})'>{out}</g>"

LCD = "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#DDEFE4'/><stop offset='1' stop-color='#B4D3C6'/></linearGradient></defs>"
CORACAO = "M0 34 C-60 -8 -44 -52 -18 -48 C-6 -46 0 -36 0 -30 C0 -36 6 -46 18 -48 C44 -52 60 -8 0 34Z"

def caixa_uv(o, w, d, h, mats):
    """Pinta cada lado da caixa com sua arte; o bisel herda a face mais próxima, então a faixa dobra a quina sem falha."""
    me = o.data; me.materials.clear()
    for m in mats: me.materials.append(m)
    ul = me.uv_layers.new()
    for f in me.polygons:
        n = f.normal; a = [abs(n.x), abs(n.y), abs(n.z) * 1.001]; k = a.index(max(a))
        if k == 2 and n.z < 0: k = 0 if a[0] > a[1] else 1  # bisel de baixo continua a faixa
        f.material_index = 2 if k == 2 else (0 if k == 1 else 1)
        for li in f.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co
            if k == 1: uv = (v.x / w + .5, v.z / h)
            elif k == 0: uv = (v.y / d + .5, v.z / h)
            else: uv = (v.x / w + .5, v.y / d + .5)
            ul.data[li].uv = uv

def caixa(nome='caixa', titulo='MEDICAMENTO'):
    nova(); w, d, h = 1.9, .82, 2.42; W, D, H = 1900, 820, 2420
    teal = "<defs><linearGradient id='t' x1='0' y1='0' x2='.6' y2='1'><stop offset='0' stop-color='#0BB9B7'/><stop offset='1' stop-color='#019C9B'/></linearGradient></defs>"
    def caps(x, y, r, L, rot, c1, c2):
        return (f"<g transform='translate({x} {y}) rotate({rot})'><path d='M0 {-r} H{-L} A{r} {r} 0 0 0 {-L} {r} H0Z' fill='{c1}'/><path d='M0 {-r} H{L} A{r} {r} 0 0 1 {L} {r} H0Z' fill='{c2}'/>"
                f"<rect x='{-L}' y='{-r*.62}' width='{2*L}' height='{r*.3}' rx='{r*.15}' fill='#fff' opacity='.38'/></g>")
    frente = textura(nome + '-frente', W, H, teal + f"""<rect width='{W}' height='{H}' fill='#F6F6F4'/>
      <rect x='150' y='250' width='300' height='46' rx='23' fill='{C['orange']}'/><rect x='480' y='250' width='110' height='46' rx='23' fill='{C['teal']}'/>
      <text class='a' x='142' y='640' font-size='262' font-weight='880' textLength='{min(1616, 150 * len(titulo))}' lengthAdjust='spacingAndGlyphs' font-stretch='88%' fill='{C['tealInk']}'>{titulo}</text>
      <text class='a' x='150' y='800' font-size='118' font-weight='600' textLength='1600' lengthAdjust='spacingAndGlyphs' fill='#3E5556'>uso conforme receita médica</text>
      <path d='M0 1500 C500 1640 1250 1230 1900 1290 V{H} H0Z' fill='{C['orange']}'/>
      <path d='M0 1596 C500 1736 1250 1326 1900 1386 V{H} H0Z' fill='url(#t)'/>
      {caps(1290, 1880, 150, 235, -28, '#F8F8F6', C['orange'])}
      <circle cx='640' cy='2030' r='158' fill='#F8F8F6'/><circle cx='640' cy='2030' r='122' fill='none' stroke='#D5E9E8' stroke-width='14'/><path d='M552 2080 L728 1980' stroke='#C2DCDB' stroke-width='20' stroke-linecap='round'/>""")
    barras = ''.join(f"<rect x='{x}' y='1010' width='{b}' height='170' fill='#24393A'/>" for x, b in zip(range(170, 650, 30), [14, 6, 18, 8, 6, 16, 10, 20, 6, 12, 18, 6, 14, 8, 18, 10]))
    linhas = ''.join(f"<rect x='150' y='{y}' width='{l}' height='20' rx='10' fill='#B9C6C6'/>" for y, l in zip(range(470, 900, 58), [520, 470, 505, 380, 520, 440, 300]))
    lado = textura('caixa-lado', D, H, teal + f"""<rect width='{D}' height='{H}' fill='#F6F6F4'/><rect x='150' y='250' width='520' height='46' rx='23' fill='{C['teal']}'/>{linhas}{barras}
      <path d='M0 1290 C300 1318 560 1420 {D} 1404 V{H} H0Z' fill='{C['orange']}'/><path d='M0 1386 C300 1414 560 1516 {D} 1500 V{H} H0Z' fill='url(#t)'/>""")
    topo = textura('caixa-topo', W, D, f"<rect width='{W}' height='{D}' fill='#F6F6F4'/><rect x='150' y='330' width='420' height='46' rx='23' fill='{C['orange']}'/><rect x='600' y='330' width='900' height='46' rx='23' fill='{C['teal']}'/>")
    o = bloco(w, d, h, .036, None, 5); caixa_uv(o, w, d, h, [mat_img(a, .38, .14) for a in (frente, lado, topo)])
    # tampa: a aba entra atrás da face da frente; fresta e orelhas laterais em relevo fino
    fresta = bloco(w - .07, .012, .012, 0, mat('#8FA3A3', .7, 0), loc=(0, -d / 2 + .045, h - .008))
    lat = bloco(.012, d - .1, .012, 0, mat('#8FA3A3', .7, 0), loc=(w / 2 - .045, 0, h - .008))
    T([o, fresta, lat], rz=-27)
    foto(nome, 1400, el=9, dist=15, amostras=96)

def caixa_pressao(): caixa('caixa_pressao', 'PRESSÃO ALTA')
def caixa_diabetes(): caixa('caixa_diabetes', 'DIABETES')

def medidor():
    nova(); L = 2.5
    perf = filete([(-.95, 0), (.75, 0), (.75, 1.45), (.3, 1.9), (-.35, 1.9), (-.95, .3)], [.14, .2, .3, .3, .2, .14], 10)
    corpo = placa(perf, L, .12, mat('white', .32, .15), 8); T(corpo, rz=90)   # perfil (y,z), extrudado em x
    base = placa(filete([(-1.0, -.06), (.8, -.06), (.8, .17), (-1.0, .17)], .1, 6), L + .06, .07, mat('teal'), 6); T(base, rz=90)
    incl = math.degrees(math.atan2(.6, 1.6)); cz, cy = 1.1, -.65
    face = lambda o, u, v, n: T(T(o, (u, -n, v)), (0, cy, cz), rx=-incl)
    face(placa(ret(1.74, 1.14, .16), .06, .025, mat('#123F42', .4, .1)), -.24, .08, .0)
    svg = LCD + "<rect width='1600' height='1000' rx='90' fill='url(#g)'/>" + seg7('12:8', 95, 205, 540, '#0E2E2E') + \
        f"<g transform='translate(1440 860) scale(1.15)'><path d='{CORACAO}' fill='#0E2E2E'/></g><rect x='150' y='848' width='900' height='30' rx='15' fill='#0E2E2E' opacity='.16'/><rect x='150' y='848' width='560' height='30' rx='15' fill='#0E2E2E' opacity='.8'/>"
    face(decal(textura('lcd-pressao', 1600, 1000, svg), 1.58, .9875, rough=.55, coat=.06), -.24, .08, .035)
    face(placa(disco(.2), .12, .045, mat('orange', .3, .25), 6), .88, .27, .02)
    face(placa(ret(.32, .14, .065), .08, .03, mat('teal')), .88, -.13, .02); face(placa(ret(.32, .14, .065), .08, .03, mat('gray')), .88, -.36, .02)
    # braçadeira: manguito enrolado em pé, forro escuro, viés nas bordas, aba sobreposta com velcro e etiqueta
    R, H = 1.08, 2.25
    p = filete([(R - .2, 0), (R, 0), (R + .05, H / 2), (R, H), (R - .2, H), (R - .22, H / 2)], [.08, .08, 2, .08, .08, 2], 8); p.append(p[0])
    fora = torno(p, mat('teal', .55, .03), 128)
    forro = torno([(R - .235, .12), (R - .235, H - .12)], mat('tealDeep', .7, 0), 96)
    vies = [torno([(R - .1 + .125 * math.cos(a), z + .07 * math.sin(a)) for a in [2 * math.pi * k / 16 for k in range(17)]], mat('tealDeep', .5, .03), 128, 60) for z in (.055, H - .055)]
    def arco(z0, z1, a0, a1, r0, esp, m, uv=False, canto=.12):
        """Retalho curvo com cantos redondos, colado no cilindro."""
        mid = R + r0; w = rad(a1 - a0) * mid; o = placa(ret(w, z1 - z0, canto), esp, min(.02, esp * .45), m, 3)
        b = bmesh.new(); b.from_mesh(o.data)
        for k in range(1, 40): bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(-w / 2 + w * k / 40, 0, 0), plane_no=(1, 0, 0))
        b.to_mesh(o.data); b.free()
        for v in o.data.vertices:
            a = rad((a0 + a1) / 2) + v.co.x / mid; q = mid - v.co.y + .05 * (1 - (2 * (v.co.z + (z0 + z1) / 2) / H - 1) ** 2); z = v.co.z + (z0 + z1) / 2
            v.co = (q * math.sin(a), -q * math.cos(a), z)
        liso(o.data, 40); return o
    aba = arco(.2, H - .2, -50, 46, .03, .07, mat('#05B6B4', .55, .03), canto=.22)
    costura = [arco(.29, H - .29, 38.5, 39.6, .068, .012, mat('#9FE3E1', .6, 0), canto=.01)]
    puxa = arco(H * .32, H * .68, 40, 53, .055, .06, mat('orange', .42, .06), canto=.1)
    etq = arco(H * .60, H * .84, -2, 32, .068, .02, mat('white', .5, .03), canto=.07)
    lin1 = [arco(H * (.77 - .05 * k), H * (.79 - .05 * k), 2, x, .08, .012, mat(c, .5, 0), canto=.02) for k, (x, c) in enumerate([(27, 'tealInk'), (21, 'tealDeep'), (13, 'orange')])]
    T([fora, forro, *vies, aba, *costura, puxa, etq, *lin1], (1.42, 1.62, -.06), rz=4)
    tubo([(1.2, -.1, .42), (1.5, -.12, .42), (1.75, -.6, .1), (2.4, -.75, .02), (3.05, -.35, .02), (3.1, .35, .1), (2.75, .75, .42), (2.3, .9, .5)], .06, mat('#2C5C5E', .4, .1))
    con = torno([(0, 0), (.11, 0), (.11, .16), (.085, .2), (0, .2)], mat('gray'), 32); T(con, (1.22, -.1, .42), ry=90)
    T(malhas(), rz=-12)
    foto('medidor', 1200, el=15, dist=18, porte=1.45, frente=True)

def glicosimetro():
    nova()
    def ovo(k, dz=0): return [(k * (.80 - .10 * -math.sin(a)) * abs(math.cos(a)) ** .62 * (1 if math.cos(a) >= 0 else -1), k * 1.28 * abs(math.sin(a)) ** .72 * (1 if math.sin(a) >= 0 else -1) + dz) for a in [2 * math.pi * i / 120 for i in range(120)]]
    placa(ovo(1.03), .5, .17, mat('teal', .32, .18), 10)
    T(placa(ovo(.965), .4, .13, mat('white', .3, .18), 10), (0, -.12, 0))
    y = -.33
    T(placa(ret(1.16, 1.02, .2), .06, .025, mat('#123F42', .26, .3)), (0, y, .42))
    svg = LCD + "<rect width='1040' height='900' rx='120' fill='url(#g)'/>" + seg7('98', 265, 190, 430, '#0E2E2E') + "<text class='i' x='520' y='790' text-anchor='middle' font-weight='700' font-size='116' fill='#0E2E2E'>mg/dL</text>"
    T(decal(textura('lcd-glicose', 1040, 900, svg), 1.03, .891, rough=.5, coat=.08), (0, y - .034, .42))
    T(placa(disco(.21), .12, .05, mat('orange', .3, .25), 6), (0, y, -.52))
    for s in (-1, 1): T(placa(filete([(-.13, -.1), (.13, -.1), (0, .13)], .04, 6), .07, .028, mat('teal')), (0, 0, 0), ry=90 * s), T(malhas()[-1], (s * .43, y, -.52))
    fita = placa(ret(.36, .95, .05), .035, .012, mat('white', .4, .05)); T(fita, (0, -.02, 1.55))
    T(placa(ret(.362, .3, .05), .04, .012, mat('orange', .36, .1)), (0, -.02, 1.88))
    for x in (-.09, 0, .09): T(placa(ret(.035, .36, .015), .01, .003, mat('tealDeep')), (x, -.042, 1.5))
    T(placa(ret(.5, .1, .045), .16, .04, mat('tealDeep', .5, 0)), (0, -.05, 1.235))
    T(malhas(), rz=-19); T(malhas(), ry=6)
    foto('glicosimetro', 1100, el=7, dist=15, porte=1.1)

def bombinha():
    nova(); inc = -7; zb = .56
    # corpo em L visto de lado: tubo + bocal, fundidos numa pele só
    tub = torno(filete([(0, -.05), (.42, -.05), (.48, 1.0), (.52, 2.05), (0, 2.05)], [0, .24, 0, .05, 0], 8, False), None, 64); T(tub, s=(1, .86, 1))
    boc = placa(ret(.84, .72, .3), 1.2, .06, None, 6); T(boc, rz=90); T(boc, (-.6, 0, zb), ry=inc)
    corpo = funde([tub, boc], mat('teal', .32, .15), .015, 34)
    anel = torno(filete([(.44, 1.98), (.555, 1.98), (.555, 2.12), (.44, 2.12)], .045, 6), mat('tealDeep', .35, .1), 72); T(anel, s=(1, .88, 1))
    torno(filete([(0, 1.7), (.37, 1.7), (.37, 2.66), (.30, 2.76), (.27, 2.84), (0, 2.84)], [0, 0, .08, .05, .05, 0], 8, False), mat('#BCC6CB', .32, .12), 72)
    torno(filete([(.3, 2.3), (.384, 2.3), (.384, 2.42), (.3, 2.42)], .012, 4), mat('orange', .36, .12), 72)
    dx = .58 * math.cos(rad(inc)); zt = zb + .58 * math.sin(rad(inc))
    tampa = placa(ret(.98, .86, .34), .56, .1, mat('orange', .32, .18), 10); T(tampa, rz=90); T(tampa, (-.6 - dx, 0, zt), ry=inc)
    for i in range(4):
        o = placa(ret(.05, .4, .024), .04, .018, mat('orangeDeep', .4, .05)); T(o, (-.135 + .09 * i, -.49, 0)); T(o, (-.6 - dx, 0, zt), ry=inc)
    for i in range(3): T(placa(ret(.42, .06, .029), .05, .022, mat('tealDeep', .4, 0)), (0, -.418 - .005 * i, 1.25 + .15 * i))
    T(malhas(), rz=20)
    foto('bombinha', 1200, el=11, dist=15, porte=1.1, amb=.46, rim=.6)

def coracao():
    nova()
    nu, nv = 160, 100; vs, fs = [], []
    for j in range(nv + 1):
        th = math.pi * j / nv
        for i in range(nu):
            ph = 2 * math.pi * i / nu; x, y, z = math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)
            a = x * x + 1.75 * y * y + z * z; b = x * x * z**3 + .09 * y * y * z**3; lo, hi = 0, 3
            for _ in range(40):
                r = (lo + hi) / 2
                if (a * r * r - 1) ** 3 - b * r**5 < 0: lo = r
                else: hi = r
            vs.append((x * lo, y * lo, z * lo * 1.02))
    for j in range(nv):
        for i in range(nu): fs.append((j * nu + i, (j + 1) * nu + i, (j + 1) * nu + (i + 1) % nu, j * nu + (i + 1) % nu))
    me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], fs)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = add('coracao', me, mat('#D8232A', .36, .12, .1), 180)  # vermelho: laranja sumia no fundo da S5
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .022
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 60; assa(o, 180)
    bvh = BVHTree.FromPolygons([v.co for v in o.data.vertices], [p.vertices for p in o.data.polygons])
    a, b = .135, .42
    cruz = placa(filete([(-a, -b), (a, -b), (a, -a), (b, -a), (b, a), (a, a), (a, b), (-a, b), (-a, a), (-b, a), (-b, -a), (-a, -a)], [.06, .06, .035] * 4, 6), .2, .035, mat('#F7F7F5', .3, .2), 6)
    m = cruz.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .009; m = cruz.modifiers.new('s', 'SMOOTH'); m.iterations = 5; assa(cruz, 180)
    T(cruz, (0, 0, .17))
    for v in cruz.data.vertices:  # a cruz acompanha a curva do coração
        h = bvh.ray_cast(Vector((v.co.x, -5, v.co.z)), Vector((0, 1, 0)))[0]; v.co.y += h.y - .0
    T(malhas(), rz=-16); T(malhas(), ry=4)
    foto('coracao', 1200, el=6, dist=13, porte=1., rim=.3, amb=.4, ceu=(1, .66, .36))  # céu morno: sem franja lilás sobre o laranja

def folha(arq, w, h, f, esp=.016, nx=40, nz=60, rough=.6):
    vs, fs, uvs = [], [], []
    for j in range(nz + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / nz; vs.append(f(u, v)); uvs.append((u, v))
    for j in range(nz):
        for i in range(nx): a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    me = bpy.data.meshes.new('folha'); me.from_pydata(vs, [], fs); ul = me.uv_layers.new()
    for l in me.loops: ul.data[l.index].uv = uvs[l.vertex_index]
    o = add('folha', me, mat_img(arq, rough, .02), 60); me.materials.append(mat('#F1F0EC', .7, 0))
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = esp; s.offset = 1; s.material_offset = 1; s.material_offset_rim = 1; return assa(o, 60)

def rabisco(x, y, w, amp, n, semente, extra=''):
    """Letra de médico: palavras de alturas variadas, com laços e arcos, ilegíveis de propósito."""
    r = random.Random(semente); d = ''; px = x; fim = x + w; pas = w / n
    while px < fim - pas:
        letras = min(r.randint(3, 8), int((fim - px) / pas)); pts = []; q = px
        for i in range(max(letras, 2)):
            alto = r.random() < (.75 if i == 0 else .2); h = amp * (r.uniform(1.5, 1.9) if alto else r.uniform(.55, .95)) * (1 - .35 * i / max(letras, 2))
            laco = r.choice([.34, .3, .05, -.02]) if not alto else .22; s = pas * r.uniform(.8, 1.3); desce = -.55 * amp if r.random() < .1 else 0
            for k in range(14):
                f = 2 * math.pi * k / 14; yy = h * (1 - math.cos(f)) / 2 + (desce * math.sin(f / 2) ** 2 if desce else 0)
                pts.append((q + s * k / 14 + laco * h * math.sin(f) + .28 * yy, y - yy))
            q += s
        pts.append((q + pas * .5, y - amp * .12)); d += 'M' + ' L'.join(f'{a:.1f} {b:.1f}' for a, b in pts); px = q + pas * r.uniform(1.0, 1.7)
    return f"<path d='{d}' fill='none' stroke-linecap='round' stroke-linejoin='round' {extra}/>"

def receita():
    nova(); W, H = 2000, 2720; az = '#1F3F8F'
    corpo = ''
    y = 860
    for i, (l1, l2) in enumerate([(1180, 860), (1010, 1240), (1240, 700)]):
        corpo += f"<text class='a' x='170' y='{y+22}' font-size='120' font-weight='800' fill='{C['orange']}'>{i+1}.</text>"
        corpo += rabisco(330, y, l1, 62, l1 // 78, i * 3 + 2, f"stroke='{az}' stroke-width='15'") + rabisco(330, y + 180, l2, 50, l2 // 70, i * 3 + 5, f"stroke='{az}' stroke-width='13'")
        corpo += f"<path d='M330 {y+55} H1830 M330 {y+235} H1830' stroke='#C9DEDD' stroke-width='6'/>"; y += 430
    r = random.Random(4)
    car = "<g transform='translate(560 2290) rotate(-9)' stroke='%s' fill='none' opacity='.82'>" % C['tealDeep']
    car += "<rect x='-330' y='-165' width='660' height='330' rx='44' stroke-width='15'/><rect x='-300' y='-135' width='600' height='270' rx='30' stroke-width='6'/>"
    for k, (yy, ww) in enumerate([(-62, 430), (18, 500), (88, 330)]): car += rabisco(-ww / 2, yy + 14, ww, 30, ww // 28, 40 + k, "stroke-width='13'")
    car += '</g>'
    ass = "<path d='M1130 2290 C1200 2080 1290 2010 1262 2150 C1238 2270 1180 2350 1218 2330 C1290 2290 1310 2170 1352 2196 C1382 2214 1338 2290 1382 2282 C1430 2272 1432 2190 1476 2204 C1512 2216 1470 2284 1516 2276 C1572 2264 1566 2120 1622 2090 C1668 2068 1622 2230 1610 2284 C1660 2200 1720 2196 1716 2246 C1712 2290 1790 2262 1860 2190 M1180 2368 C1390 2318 1640 2312 1850 2336' fill='none' stroke='%s' stroke-width='15' stroke-linecap='round' stroke-linejoin='round'/>" % az
    svg = f"""<rect width='{W}' height='{H}' fill='#FBFAF6'/><rect x='155' y='470' width='1690' height='30' rx='15' fill='{C['orange']}'/>
      <text class='a' x='1000' y='325' text-anchor='middle' font-size='262' font-weight='880' textLength='1690' lengthAdjust='spacingAndGlyphs' font-stretch='85%' fill='{C['tealDeep']}'>RECEITA MÉDICA</text>
      {corpo}{car}{ass}<path d='M1090 2430 H1850' stroke='#6E8A8A' stroke-width='8'/><rect x='1240' y='2470' width='460' height='30' rx='15' fill='#C5D3D2'/>
      <rect y='2650' width='{W}' height='70' fill='{C['orange']}'/>"""
    arq = textura('receita', W, H, svg)
    w, h = 2.0, 2.72
    def f(u, v):  # curva suave + ponta de baixo à direita levantando
        x = (u - .5) * w; y = -.16 * math.cos((u - .42) * 2.6) + .07 * math.sin(v * 3.4 + .4); k = max(0, u + (1 - v) - 1.52); z = v * h
        return (x - k * k * .5, y - 1.5 * k * k, z + .55 * k * k)
    folha(arq, w, h, f); T(malhas(), rx=-7); T(malhas(), rz=-13); T(malhas(), ry=3)
    foto('receita', 1300, el=5, dist=15, porte=1.1)

def cartao(nome, svg, cor, W=1720, H=1140, frisos=(), giro=(-15, -4)):
    nova(); w, h = 3.02, 2.0
    T(placa(ret(w, h, .2, 14), .14, .045, mat(cor, .32, .15), 6), (0, .03, 0))
    T(placa(ret(w - .05, h - .05, .18, 14), .1, .03, mat('white', .34, .14), 6), (0, -.03, 0))
    a, b = w - .09, h - .09
    T(decal(textura(nome, W, H, svg), a, b, rough=.36, coat=.12), (0, -.082, 0))
    for (x, y, lw, lh, r, m) in frisos: T(placa(ret(lw / W * a, lh / H * b, r / W * a, 10), .05, .02, m, 5), ((x / W - .5) * a, -.085, (.5 - y / H) * b))

def documento():
    W, H = 1720, 1140; t = '#066566'
    ret_svg = f"""<g transform='translate(330 690)'><clipPath id='c'><rect x='-250' y='-310' width='500' height='620' rx='54'/></clipPath><g clip-path='url(#c)'><rect x='-250' y='-310' width='500' height='620' fill='#BFE8E6'/>
      <path d='M-260 330 C-240 130 -110 108 0 108 C110 108 240 130 260 330Z' fill='{C['orange']}'/><path d='M-62 60 H62 V128 C40 178 -40 178 -62 128Z' fill='#E0A27C'/>
      <ellipse cx='0' cy='-30' rx='118' ry='140' fill='#F2BD97'/><path d='M-128 -20 C-158 -200 -60 -232 14 -222 C120 -214 150 -130 128 -16 C112 -70 98 -96 60 -110 C0 -96 -80 -98 -100 -84 C-116 -66 -118 -44 -128 -20Z' fill='#4A342A'/>
      <circle cx='-44' cy='-24' r='13' fill='#2A2322'/><circle cx='44' cy='-24' r='13' fill='#2A2322'/><path d='M-40 40 Q0 76 40 40' stroke='#B4603F' stroke-width='12' fill='none' stroke-linecap='round'/></g></g>"""
    def campo(x, y, a, b): return f"<rect x='{x}' y='{y}' width='{a}' height='30' rx='15' fill='{C['tealDeep']}' opacity='.55'/><rect x='{x}' y='{y+50}' width='{b}' height='66' rx='22' fill='#D9E3E3'/>"
    svg = f"""<path d='M0 96 A96 96 0 0 1 96 0 H{W-96} A96 96 0 0 1 {W} 96 V262 H0Z' fill='{t}'/><rect y='262' width='{W}' height='22' fill='{C['orange']}'/>
      <text class='a' x='860' y='182' text-anchor='middle' font-size='138' font-weight='860' textLength='1500' lengthAdjust='spacingAndGlyphs' fill='#fff'>DOCUMENTO COM FOTO</text>
      {ret_svg}{campo(680, 390, 190, 900)}{campo(680, 570, 260, 700)}{campo(680, 750, 170, 400)}{campo(1130, 750, 200, 450)}
      <rect x='680' y='985' width='900' height='12' rx='6' fill='#AEBFBF'/>""" + rabisco(750, 965, 640, 40, 14, 12, "stroke='#1F3F8F' stroke-width='13'")
    cartao('documento', svg, 'white'); a, b = 2.93, 1.91
    # moldura do retrato em relevo
    ext, inn = ret(.95, 1.15, .13), ret(.85, 1.05, .09)[::-1]
    T(placa([ext, inn], .06, .02, mat('#F7F7F5', .3, .15), 5), ((330 / W - .5) * a, -.09, (.5 - 690 / H) * b))
    T(malhas(), rx=-5); T(malhas(), rz=-14); T(malhas(), ry=3)
    foto('documento', 1300, el=5, dist=15, porte=1.15)

def cpf():
    W, H = 1720, 1140
    svg = f"""<path d='M0 96 A96 96 0 0 1 96 0 H{W-96} A96 96 0 0 1 {W} 96 V500 C1300 600 520 380 0 500Z' fill='{C['orange']}'/>
      <path d='M0 500 C520 380 1300 600 {W} 500 V536 C1300 636 520 416 0 536Z' fill='{C['teal']}'/>
      <text class='a' x='120' y='352' font-size='340' font-weight='900' font-stretch='112%' fill='#fff'>CPF</text>
      <rect x='1200' y='150' width='390' height='34' rx='17' fill='#fff' opacity='.85'/><rect x='1310' y='218' width='280' height='34' rx='17' fill='#fff' opacity='.5'/>
      <text class='a' x='860' y='812' text-anchor='middle' font-size='214' font-weight='820' textLength='1490' lengthAdjust='spacingAndGlyphs' fill='{C['tealInk']}'>000.000.000-00</text>
      <rect x='116' y='920' width='760' height='56' rx='20' fill='#D9E3E3'/><rect x='116' y='1002' width='500' height='40' rx='18' fill='#E3EAEA'/><rect x='1180' y='920' width='424' height='56' rx='20' fill='{C['teal']}' opacity='.28'/>"""
    cartao('cpf', svg, 'orange'); T(malhas(), rx=-5); T(malhas(), rz=-14); T(malhas(), ry=3)
    foto('cpf', 1300, el=5, dist=15, porte=1.15)

# ---------- produtos genéricos de prateleira ----------
PAL = [('#F6F6F4', '#01AAA9', '#FC7903'), ('#01AAA9', '#F6F6F4', '#FFE3CA'), ('#F6F6F4', '#FC7903', '#01AAA9'), ('#FC7903', '#F6F6F4', '#FFE3CA'), ('#CFEFEE', '#008786', '#FC7903'),
       ('#FFE3CA', '#D95F00', '#01AAA9'), ('#F6F6F4', '#008786', '#CFEFEE'), ('#008786', '#F6F6F4', '#FC7903')]
CW, CH, COLS, LINS = 400, 520, 6, 4
def atlas(esc=1.):
    """24 rótulos sem nome nem marca: só cor, ícone e barras."""
    def icone(k, x, y, s, a, b):
        return [f"<path d='M{x-s*.33} {y-s} h{s*.66} v{s*.67} h{s*.67} v{s*.66} h{-s*.67} v{s*.67} h{-s*.66} v{-s*.67} h{-s*.67} v{-s*.66} h{s*.67}Z' fill='{a}' stroke='{a}' stroke-width='{s*.14}' stroke-linejoin='round'/>",
                f"<g transform='translate({x} {y}) rotate(-35)'><path d='M0 {-s*.45} H{-s*.6} a{s*.45} {s*.45} 0 0 0 0 {s*.9} H0Z' fill='{a}'/><path d='M0 {-s*.45} H{s*.6} a{s*.45} {s*.45} 0 0 1 0 {s*.9} H0Z' fill='{b}'/></g>",
                f"<path d='M{x} {y-s*1.1} C{x+s*.9} {y-s*.1} {x+s*.8} {y+s*.9} {x} {y+s*.9} C{x-s*.8} {y+s*.9} {x-s*.9} {y-s*.1} {x} {y-s*1.1}Z' fill='{a}'/>",
                f"<g transform='translate({x} {y+s*.15}) scale({s/44})'><path d='{CORACAO}' fill='{a}'/></g>",
                f"<circle cx='{x}' cy='{y}' r='{s*.85}' fill='{a}'/><circle cx='{x}' cy='{y}' r='{s*.45}' fill='{b}'/>",
                f"<path d='M{x-s*.8} {y+s*.8} C{x-s} {y-s*.7} {x+s*.1} {y-s} {x+s*.9} {y-s*.9} C{x+s} {y+s*.3} {x+s*.3} {y+s} {x-s*.8} {y+s*.8}Z' fill='{a}'/>"][k % 6]
    out = ''
    for i in range(COLS * LINS):
        f, a, b = PAL[i % 8]; e = (i * 5 + i // 8) % 4; ic = (i * 7 + i // 5) % 6
        t = C['tealInk'] if f in ('#F6F6F4', '#CFEFEE', '#FFE3CA') else '#FFFFFF'
        s = f"<rect width='{CW}' height='{CH}' fill='{f}'/>"
        def bar(x, y, w, h, c, o=1): return f"<rect x='{x}' y='{y}' width='{w}' height='{h}' rx='{h/2}' fill='{c}' opacity='{o}'/>"
        if e == 0: s += f"<rect y='300' width='{CW}' height='220' fill='{a}'/><rect y='282' width='{CW}' height='18' fill='{b}'/>" + bar(50, 70, 300, 46, t) + bar(50, 140, 210, 24, t, .5) + bar(50, 180, 250, 24, t, .3) + icone(ic, 200, 408, 66, f, b)
        if e == 1: s += f"<rect y='56' width='{CW}' height='150' fill='{a}'/>" + bar(56, 100, 288, 52, f) + icone(ic, 200, 320, 72, a, b) + bar(80, 432, 240, 26, t, .5) + bar(120, 472, 160, 18, t, .3)
        if e == 2: s += f"<circle cx='200' cy='205' r='130' fill='{a}'/>" + icone(ic, 200, 205, 70, f, b) + bar(50, 376, 300, 44, t) + bar(90, 440, 220, 24, t, .45) + f"<rect y='496' width='{CW}' height='24' fill='{b}'/>"
        if e == 3: s += f"<rect y='0' width='{CW}' height='40' fill='{b}'/><rect y='330' width='{CW}' height='100' fill='{a}'/>" + bar(50, 96, 230, 50, t) + bar(50, 166, 300, 24, t, .45) + bar(50, 206, 180, 24, t, .3) + icone(ic, 200, 380, 34, f, b) + bar(110, 462, 180, 22, t, .4)
        out += f"<svg x='{(i%COLS)*CW}' y='{(i//COLS)*CH}' width='{CW}' height='{CH}' viewBox='0 0 {CW} {CH}'>{s}</svg>"
    return textura('atlas', CW * COLS, CH * LINS, out, esc=esc)

class Produtos:
    def __init__(s, arq, bev=.03): s.m = mat_img(arq, .38, .12); s.bev = bev
    def cel(s, i, u, v):
        c, l = i % COLS, i // COLS; u, v = min(max(u, .012), .988), min(max(v, .012), .988)
        return ((c + u) / COLS, 1 - (l + 1 - v) / LINS)
    def caixa(s, w, d, h, i):
        o = bloco(w, d, h, s.bev, s.m, 3); me = o.data; ul = me.uv_layers.new()
        for f in me.polygons:
            n = f.normal; k = max(range(3), key=lambda j: abs(n[j]) * (1.001 if j == 1 else 1))
            for li in f.loop_indices:
                v = me.vertices[me.loops[li].vertex_index].co
                ul.data[li].uv = s.cel(i, v.x / w + .5 if k == 1 else (.02 if k == 0 else .02), v.z / h if k != 2 else .985)
        return [o]
    def frasco(s, r, h, i, corpo, tampa, tipo='frasco'):
        """frasco: ombro e gargalo; pote: boca larga; tubo: bisnaga em pé sobre a tampa; conta: conta-gotas."""
        if tipo == 'pote': P, z0, z1, T_ = [(0, 0), (r, 0), (r, h * .74), (r * .9, h * .78), (0, h * .78)], .1, .66, [(0, h * .75), (r * 1.02, h * .75), (r * 1.02, h), (0, h)]
        elif tipo == 'conta': P, z0, z1, T_ = [(0, 0), (r, 0), (r, h * .55), (r * .42, h * .66), (r * .42, h * .7), (0, h * .7)], .06, .48, [(0, h * .68), (r * .5, h * .68), (r * .5, h * .83), (r * .22, h * .86), (r * .2, h), (0, h)]
        else: P, z0, z1, T_ = [(0, 0), (r, 0), (r, h * .68), (r * .5, h * .8), (r * .5, h * .84), (0, h * .84)], .1, .6, [(0, h * .81), (r * .58, h * .81), (r * .56, h), (0, h)]
        n = len(P)
        a = torno(filete(P, [0, r * .16] + [r * .28] * (n - 3) + [0], 5, False), mat(corpo, .3, .2), 40)
        b = torno(filete(T_, [0, r * .06] + [r * .09] * (len(T_) - 3) + [0], 4, False), mat(tampa, .34, .12), 40)
        L = torno([(r * 1.012, h * z0), (r * 1.012, h * z1)], s.m, 40, uv=True)
        ul = L.data.uv_layers[0]
        for lp in ul.data:
            u = lp.uv[0]; u = u if u <= .5 else u - 1; lp.uv = s.cel(i, .5 + u / .36, lp.uv[1])
        return [a, b, L]
    def fila(s, x0, x1, y, z, hmax, prof, k=1., semente=0):
        """Preenche um nível da esquerda para a direita, em grupos do mesmo produto, como numa farmácia."""
        r = random.Random(semente); x = x0; objs = []; ant = None
        while x < x1 - .5 * k:
            tipo = r.choice(['caixa', 'caixa', 'caixa', 'frasco', 'pote', 'conta'])
            if tipo == ant and tipo != 'caixa': tipo = 'caixa'
            ant = tipo
            i = r.randrange(COLS * LINS)
            if tipo == 'caixa': w, h = r.choice([(.62, .84), (.72, 1.0), (.52, 1.12), (.9, .72), (.66, .92), (.8, 1.12)]); n = r.choice([1, 2, 2, 3])
            elif tipo == 'pote': w, h = r.choice([(.78, .92), (.66, .72)]); n = r.choice([1, 2])
            elif tipo == 'conta': w, h = .46, .98; n = r.choice([2, 3])
            else: w, h = r.choice([(.58, 1.18), (.5, 1.05)]); n = r.choice([2, 2, 3])
            w, h = w * k, min(h * k, hmax)
            cor, tam = r.choice([('white', 'teal'), ('white', 'orange'), ('teal', 'white'), ('orange', 'white'), ('tealSoft', 'tealDeep'), ('#F0E2D0', 'orange')])
            for _ in range(n):
                if x + w > x1: break
                yy = y + r.uniform(0, .05) * k
                o = s.caixa(w, prof * .7, h, i) if tipo == 'caixa' else s.frasco(w / 2, h, i, cor, tam, tipo)
                T(o, rz=r.uniform(-3, 3)); T(o, (x + w / 2, yy + (prof * .35 if tipo == 'caixa' else w / 2), z)); objs += o
                x += w + r.uniform(.03, .06) * k
            x += r.uniform(.03, .06) * k
        if x1 - x > .2 * k:  # fecha a ponta da fila com uma caixa estreita
            w = min(x1 - x - .02, .5 * k); objs += T(s.caixa(w, prof * .7, min(k, hmax), r.randrange(COLS * LINS)), (x + w / 2, y + prof * .35, z))
        return objs

def prateleira():
    nova(); L, passo, borda = 10.4, 1.86, .27; P = Produtos(atlas(1.5)); prof = 1.0
    zs = [.35, .35 + passo, .35 + 2 * passo]; alt = zs[2] + passo + .06
    bloco(L, .1, alt, .02, mat('#DCEFEE', .5, .05), loc=(0, prof + .1, 0))
    for sx in (-1, 1): bloco(.2, prof + .35, alt, .05, mat('white', .34, .14), loc=(sx * L / 2, prof / 2 - .02, 0))
    bloco(L + .2, prof + .35, .2, .05, mat('teal', .34, .14), loc=(0, prof / 2 - .02, alt - .02))
    bloco(L, prof + .1, .2, .02, mat('tealDeep', .4, .05), loc=(0, prof / 2 + .1, -.02))
    for n, z in enumerate(zs):
        bloco(L - .2, prof + .1, .1, .015, mat('white', .36, .1), loc=(0, prof / 2 + .05, z - .1))
        bloco(L - .18, .07, borda, .025, mat('#FBFBFA', .32, .16), loc=(0, -.13, z - borda + .02))   # borda porta-etiqueta, lisa
        bloco(L - .18, .075, .035, .01, mat('teal', .36, .1), loc=(0, -.133, z - borda + .03))
        P.fila(-L / 2 + .17, L / 2 - .17, -.02, z, passo - .34, prof, 1.36, [11, 23, 5][n])
    def ex(cam):
        y = lambda z: cam.fr((0, -.165, z))[1]
        return {'niveis': [dict(nome=nm, piso_y=y(z + .02), borda_y=y(z + .02 - borda / 2), borda_base_y=y(z + .02 - borda)) for nm, z in zip(['cima', 'meio', 'baixo'], zs[::-1])],
                'miolo_x': [cam.fr((-L / 2 + .1, -.165, 1))[0], cam.fr((L / 2 - .1, -.165, 1))[0]]}
    foto('prateleira', 2600, el=4, dist=30, porte=3.3, amostras=64, extra=ex)

def loja():
    nova(); L, Hv, Ht, prof = 8.7, 3.55, 2.7, 5.; vao = 3.1; pi = .18  # fachada, altura do vidro, da testeira
    P = Produtos(atlas(), .015)
    # calçada
    bloco(L + 1.5, 1.75, .18, .05, mat('#D3D8D6', .7, 0), loc=(0, -.62, 0)); bloco(L + 1.5, .16, .2, .04, mat('#B9C1BF', .7, 0), loc=(0, -1.47, 0))
    bloco(vao + .5, .8, .03, .012, mat('tealDeep', .8, 0), loc=(0, -.55, pi))
    # interior: piso, paredes, teto luminoso, gôndolas
    chao = bloco(L - .3, prof, .06, 0, mat('#EFEDE8', .25, .1), loc=(0, prof / 2 + .1, pi - .05))
    bloco(L - .3, .1, Hv + .3, 0, mat('#E6F4F3', .6, 0), loc=(0, prof, pi))
    for s in (-1, 1): bloco(.1, prof, Hv + .3, 0, mat('#E6F4F3', .6, 0), loc=(s * (L / 2 - .2), prof / 2 + .1, pi))
    bloco(L - .3, prof, .08, 0, mat('#F4F7F6', .6, 0), loc=(0, prof / 2 + .15, pi + Hv + .12))
    for x in (-2.7, 0, 2.7):
        for y in (1.2, 3.2): bloco(1.7, .55, .05, .01, mat('#FFFFFF', .5, 0, 0, 2.2), loc=(x, y, pi + Hv + .05))
    def gondola(cx, y, larg, niveis, k, sem, prf=.5):
        topo = pi + .2 + niveis * .72
        bloco(larg + .12, .07, topo - pi + .12, .02, mat('#F4F6F5', .4, .1), loc=(cx, y + prf + .04, pi))
        for s in (-1, 1): bloco(.07, prf + .1, topo - pi + .12, .02, mat('white', .4, .1), loc=(cx + s * larg / 2, y + prf / 2, pi))
        bloco(larg + .18, prf + .12, .2, .03, mat('teal' if abs(cx) < 1 or niveis < 3 else '#017170', .5, .05), loc=(cx, y + prf / 2, topo + .1))
        for n in range(niveis):
            z = pi + .24 + n * .72; bloco(larg, prf, .05, .008, mat('white', .4, .1), loc=(cx, y + prf / 2, z - .05)); bloco(larg, .03, .1, .01, mat('orange' if n % 2 else '#FBFBFA', .36, .1), loc=(cx, y - .02, z - .09))
            P.fila(cx - larg / 2 + .06, cx + larg / 2 - .06, y + .02, z, .56, prf, k, sem + n)
    gondola(0, prof - .7, 4.3, 4, .56, 100); gondola(-3.0, prof - 1.6, 2.0, 4, .56, 120); gondola(3.0, prof - 1.6, 2.0, 4, .56, 140)
    gondola(-2.9, .85, 2.1, 2, .56, 160); gondola(2.9, .85, 2.1, 2, .56, 180)
    # balcão ao fundo, no eixo da porta
    bloco(2.5, .6, .95, .06, mat('white', .3, .18), loc=(0, 2.95, pi)); bloco(2.62, .72, .09, .035, mat('teal', .3, .18), loc=(0, 2.95, pi + .93)); bloco(2.3, .03, .16, .01, mat('orange', .34, .12), loc=(0, 2.64, pi + .42))
    # pilares, soleira, caixilhos
    al = mat('#F1F4F4', .3, .15); y0 = .1
    for s in (-1, 1): bloco(.46, .75, Hv + .1, .05, mat('teal', .36, .1), loc=(s * (L / 2 - .23), .2, pi - .02))
    for s in (-1, 1):
        xa, xb = s * vao / 2, s * (L / 2 - .46); cx, lw = (xa + xb) / 2, abs(xb - xa)
        for x in (xa + s * .05, xb - s * .05, cx): bloco(.1, .15, Hv, .02, al, loc=(x, y0, pi))
        bloco(lw, .13, .34, .02, mat('tealDeep', .4, .1), loc=(cx, y0, pi)); bloco(lw, .12, .1, .02, al, loc=(cx, y0, pi + .34)); bloco(lw, .12, .1, .02, al, loc=(cx, y0, pi + Hv - .1))
        v = decal(None, lw, Hv - .5, mat_vidro(.05)); T(v, (cx, y0, pi + .4 + (Hv - .5) / 2))
        # faixa adesiva laranja no vidro, como nas lojas da rede
        T(placa(ret(lw - .24, .17, .02), .012, .003, mat('orange', .4, .08)), (cx, y0 - .02, pi + 1.02))
    bloco(vao + .1, .2, .2, .03, al, loc=(0, y0, pi + Hv - .1)); 
    # testeira alta, com letreiro oficial em relevo
    zt = pi + Hv + .05; bloco(L + .2, .85, Ht, .07, mat('teal', .36, .1), loc=(0, .1, zt))
    bloco(L + .26, .9, .13, .04, mat('tealDeep', .4, .08), loc=(0, .1, zt - .03)); bloco(L + .26, .92, .12, .04, mat('white', .34, .12), loc=(0, .1, zt + Ht - .06))
    for x in (-L / 4, 0, L / 4): bloco(.018, .02, Ht - .2, 0, mat('#018F8E', .5, 0), loc=(x, -.327, zt + .1))
    T(logo(6.9, .14, .0012), (.0, -.325 - .11, zt + Ht / 2 - .02))
    # bandeira vertical na lateral esquerda
    bx = -L / 2 - .62; bloco(.92, .14, 3.4, .06, mat('teal', .34, .12), loc=(bx, -.45, 2.25)); bloco(.3, .1, .1, .02, al, loc=(bx + .5, -.3, 5.2)); bloco(.3, .1, .1, .02, al, loc=(bx + .5, -.3, 2.7))
    T(logo(2.95, .04, .0005), (bx, -.545, 4.0), ry=-90)
    fach = malhas()
    # câmera: frontal, na altura do olho, lente longa
    cam = Camera((0, 0, 3.0), 34, 1.5).enquadra(fach, 2400, .012)
    luz((0, 0, 3.2), 3.6, .8, .42)
    g = bloco(60, 60, .01, 0, mat('#D9DEDE', .8, 0), loc=(0, 0, -.05)); g.visible_camera = False
    for x in (-2.6, 0, 2.6):  # a loja precisa parecer acesa
        Lz = bpy.data.lights.new('i', 'AREA'); Lz.energy = 60; Lz.size = 2.4; Lz.color = (1, .95, .87); o = bpy.data.objects.new('i', Lz); bpy.context.collection.objects.link(o); o.location = (x, 2.2, pi + Hv); o.visible_camera = False
    p0, p1 = cam.fr((-vao / 2, y0 - .06, pi)), cam.fr((vao / 2, y0 - .06, pi + Hv - .1))
    render('loja', cam, 80)
    # folhas da porta: mesma câmera, mesma escala, cada uma no seu recorte
    ppu = cam.W / cam.w; W0 = cam.W; esc = {}; guarda = (cam.u0, cam.v1, cam.w, cam.h, cam.W, cam.H)
    for o in malhas():
        if o is not g: o.hide_render = True
    y1 = y0 - .1; hp = Hv - .12
    for nome, s in (('porta-esq', -1), ('porta-dir', 1)):
        antes = set(malhas()); lw = vao / 2; cx = s * lw / 2
        for x in (cx - lw / 2 + .055, cx + lw / 2 - .055): bloco(.11, .07, hp, .018, al, loc=(x, y1, pi + .01))
        for z, hh in ((.01, .2), (hp - .11, .12)): bloco(lw - .02, .066, hh, .018, al, loc=(cx, y1, pi + z))
        v = decal(None, lw - .2, hp - .3, mat_vidro(.13)); T(v, (cx, y1, pi + .2 + (hp - .3) / 2))
        T(placa(ret(lw - .22, .17, .02), .012, .003, mat('orange', .4, .08)), (cx, y1 - .012, pi + 1.02))
        bloco(.055, .06, 1.0, .025, mat('tealDeep', .3, .15), loc=(cx - s * (lw / 2 - .2), y1 - .07, pi + 1.25))
        novos = [o for o in malhas() if o not in antes]; q = [cam.uv(v.co) for o in novos for v in o.data.vertices]
        px = 1 / ppu; u0 = guarda[0] + math.floor((min(a for a, _ in q) - guarda[0]) / px - 1) * px; v1 = guarda[1] - math.floor((guarda[1] - max(b for _, b in q)) / px - 1) * px
        w = math.ceil((max(a for a, _ in q) - u0) / px + 1); h = math.ceil((v1 - min(b for _, b in q)) / px + 1)
        cam.enquadra(None, w, caixa=(u0, u0 + w * px, v1 - h * px, v1)); render(nome, cam, 64)
        esc[nome] = dict(x=round((u0 - guarda[0]) / guarda[2], 4), y=round((guarda[1] - v1) / guarda[3], 4), largura=round(w / guarda[4], 4), altura=round(h / guarda[5], 4)); mede(nome, cam, na_loja=esc[nome])
        for o in novos: o.hide_render = True
    cam.u0, cam.v1, cam.w, cam.h, cam.W, cam.H = guarda
    mede('loja', cam, (0, -1.5, 0), (0, 0, zt + Ht), vao=dict(x0=p0[0], y0=p1[1], x1=p1[0], y1=p0[1], centro_x=round((p0[0] + p1[0]) / 2, 4)),
         porta_fechada=esc, porta_abre_dx=round((vao / 2 - .12) * (1 / (34)) / cam.w, 4), testeira=dict(y0=cam.fr((0, -.325, zt + Ht))[1], y1=cam.fr((0, -.325, zt))[1]))

MODOS = dict(caixa=caixa, caixa_pressao=caixa_pressao, caixa_diabetes=caixa_diabetes, medidor=medidor, glicosimetro=glicosimetro, bombinha=bombinha, coracao=coracao, receita=receita, documento=documento, cpf=cpf, prateleira=prateleira, loja=loja)
if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('modos', nargs='+', choices=[*MODOS, 'all']); ap.add_argument('--rascunho', action='store_true'); ap.add_argument('--amostras', type=int)
    ap.add_argument('--escala', type=float); ap.add_argument('--saida', default=str(RAIZ / 'public/obj')); ap.add_argument('--threads', type=int, default=3); A = ap.parse_args()
    A.escala = A.escala or (.5 if A.rascunho else 1.); SAIDA = Path(A.saida); SAIDA.mkdir(parents=True, exist_ok=True)
    import time
    for m in (MODOS if 'all' in A.modos else A.modos):
        t = time.time(); MODOS[m](); print(f'### {m}: {time.time()-t:.0f}s', flush=True)
