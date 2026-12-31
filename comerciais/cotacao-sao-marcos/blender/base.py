"""Estúdio: materiais, objetos, luz e utilidades de animação. 1 unidade = 10 cm. Tudo é função do tempo da narração."""
import bpy, json, math, os, random, re
from mathutils import Vector, Matrix, Euler
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PH = os.environ.get('PH', '/home/user/ph'); FPS = 30
D, C = bpy.data, bpy.context
_c = open(A + '/src/config.ts', encoding='utf-8').read(); N0 = float(re.search(r'N0 = ([\d.]+)', _c)[1])
P = {k: N0 + float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', _c[_c.index('const V'):_c.index('};')])}
FIM_ = float(re.search(r'FIM = ([\d.]+)', _c)[1]); TEMA = json.load(open(A + '/tex/tema.json'))
# ---------- tempo
clamp = lambda x: max(0., min(1., x))
suave = lambda x: (lambda k: k * k * (3 - 2 * k))(clamp(x))
mais = lambda x: (lambda k: k ** 3 * (k * (6 * k - 15) + 10))(clamp(x))
sai = lambda x, p=3.4: (1 - math.exp(-p * clamp(x))) / (1 - math.exp(-p))
entra = lambda x: clamp(x) ** 2.6
def mola(x, c=4.2, w=9): x = max(0, x); return 1 - math.exp(-c * x) * (math.cos(w * x) + c / w * math.sin(w * x))
mix = lambda a, b, k: a + (b - a) * k
def mixv(a, b, k): return tuple(mix(x, y, k) for x, y in zip(a, b))
def chaves(t, ks):
    """[(tempo, valor, curva do trecho que chega)]"""
    if t <= ks[0][0]: return ks[0][1]
    for a, b in zip(ks, ks[1:]):
        if t <= b[0]:
            k = (b[2] if len(b) > 2 else suave)((t - a[0]) / (b[0] - a[0])); return mixv(a[1], b[1], k) if isinstance(a[1], (tuple, list)) else mix(a[1], b[1], k)
    return ks[-1][1]
def spline(t, ks):
    """Catmull-Rom no tempo: câmera contínua, sem parar nas chaves."""
    if t <= ks[0][0]: return ks[0][1]
    if t >= ks[-1][0]: return ks[-1][1]
    for i in range(len(ks) - 1):
        if t <= ks[i + 1][0]: break
    p0, p1, p2, p3 = ks[max(0, i - 1)], ks[i], ks[i + 1], ks[min(len(ks) - 1, i + 2)]; h = p2[0] - p1[0]; u = (t - p1[0]) / h
    f = lambda a, b, c, d: (lambda m1, m2: (2*u**3 - 3*u*u + 1) * b + (u**3 - 2*u*u + u) * m1 + (-2*u**3 + 3*u*u) * c + (u**3 - u*u) * m2)((c - a) / max(1e-6, p2[0] - p0[0]) * h if i else 0, (d - b) / max(1e-6, p3[0] - p1[0]) * h if i < len(ks) - 2 else 0)
    if isinstance(p1[1], (tuple, list)): return tuple(f(*x) for x in zip(p0[1], p1[1], p2[1], p3[1]))
    return f(p0[1], p1[1], p2[1], p3[1])
# ---------- cena
def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = C.scene; s.render.engine = 'CYCLES'; s.render.fps = FPS
    c = s.cycles; c.device = 'CPU'; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'ACCURATE'
    c.max_bounces = 7; c.diffuse_bounces = 2; c.glossy_bounces = 4; c.transmission_bounces = 4; c.transparent_max_bounces = 14; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 0; c.blur_glossy = .6
    s.render.use_persistent_data = True; s.render.use_motion_blur = True; s.render.motion_blur_shutter = .45
    s.view_settings.view_transform = os.environ.get('TOM', 'Khronos PBR Neutral'); s.render.image_settings.file_format = 'PNG'
    s.world = D.worlds.new('w'); return s
def poe(o, pai=None): C.scene.collection.objects.link(o); o.parent = pai; return o
def vazio(n='g', pai=None, loc=(0, 0, 0)): o = D.objects.new(n, None); o.location = loc; return poe(o, pai)
def cor(h, a=1):
    h = h.lstrip('#'); q = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in q) + (a,)
def mat(n, base='#ffffff', **k):
    m = D.materials.get(n)
    if m: return m
    m = D.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = cor(base)
    T = dict(rough='Roughness', metal='Metallic', coat='Coat Weight', coatr='Coat Roughness', sss='Subsurface Weight', trans='Transmission Weight', ior='IOR', emis='Emission Strength', sheen='Sheen Weight', spec='Specular IOR Level')
    for q, v in k.items():
        if q in T: b.inputs[T[q]].default_value = v
    if k.get('sss'): b.inputs['Subsurface Radius'].default_value = (.3, .1, .06); b.inputs['Subsurface Scale'].default_value = k.get('escala', .08)
    if 'emis' in k: b.inputs['Emission Color'].default_value = cor(k.get('ecor', base))
    return m
def img(p, dados=False):
    i = D.images.load(p, check_existing=True)
    if dados: i.colorspace_settings.name = 'Non-Color'
    return i
def no(m, t, **k):
    n = m.node_tree.nodes.new(t)
    for a, v in k.items(): setattr(n, a, v)
    return n
def liga(m, a, b): m.node_tree.links.new(a, b)
def bsdf(m): return m.node_tree.nodes['Principled BSDF']
def textura(m, p, entrada='Base Color', dados=False, esc=None, coord='UV', box=False):
    t = no(m, 'ShaderNodeTexImage', image=img(p, dados))
    if box: t.projection = 'BOX'; t.projection_blend = .3
    if esc or coord != 'UV':
        c = no(m, 'ShaderNodeTexCoord'); mp = no(m, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (esc or 1,) * 3; liga(m, c.outputs[coord], mp.inputs[0]); liga(m, mp.outputs[0], t.inputs[0])
    if entrada == 'Normal': nm = no(m, 'ShaderNodeNormalMap'); liga(m, t.outputs[0], nm.inputs['Color']); liga(m, nm.outputs[0], bsdf(m).inputs['Normal'])
    elif entrada: liga(m, t.outputs[0], bsdf(m).inputs[entrada])
    return t
def ruido(m, esc, forca, det=3, dist=.02):
    c = no(m, 'ShaderNodeTexCoord'); n = no(m, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = esc; n.inputs['Detail'].default_value = det; b = no(m, 'ShaderNodeBump'); b.inputs['Strength'].default_value = forca; b.inputs['Distance'].default_value = dist
    liga(m, c.outputs['Object'], n.inputs['Vector']); liga(m, n.outputs[0], b.inputs['Height']); liga(m, b.outputs[0], bsdf(m).inputs['Normal']); return n
def plastico_claro(n, tinta='#ffffff', dens=0., rough=.03, forca=1.):
    """Plástico ou vidro fino: transparente com brilho por Fresnel. Sem ruído de refração."""
    m = D.materials.get(n)
    if m: return m
    m = D.materials.new(n); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = no(m, 'ShaderNodeOutputMaterial'); t = no(m, 'ShaderNodeBsdfTransparent'); t.inputs[0].default_value = cor(tinta); g = no(m, 'ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = rough
    fr = no(m, 'ShaderNodeFresnel'); fr.inputs['IOR'].default_value = 1.5; mu = no(m, 'ShaderNodeMath', operation='MULTIPLY_ADD'); mu.inputs[1].default_value = forca; mu.inputs[2].default_value = .02; x = no(m, 'ShaderNodeMixShader')
    liga(m, fr.outputs[0], mu.inputs[0]); liga(m, mu.outputs[0], x.inputs[0]); s = t
    if dens:
        df = no(m, 'ShaderNodeBsdfPrincipled'); df.inputs['Base Color'].default_value = cor(tinta); df.inputs['Roughness'].default_value = .15; y = no(m, 'ShaderNodeMixShader'); y.inputs[0].default_value = dens; liga(m, t.outputs[0], y.inputs[1]); liga(m, df.outputs[0], y.inputs[2]); s = y
    liga(m, s.outputs[0], x.inputs[1]); liga(m, g.outputs[0], x.inputs[2]); liga(m, x.outputs[0], o.inputs[0]); return m
# ---------- malhas
def malha(n, vs, fs, m=None, pai=None, liso=True, uv=None):
    me = D.meshes.new(n); me.from_pydata(vs, [], fs); me.update()
    if uv:
        l = me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            for li in p.loop_indices: l.data[li].uv = uv(me.vertices[me.loops[li].vertex_index].co, p)
    if liso: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = D.objects.new(n, me); me.materials.append(m) if m else None; return poe(o, pai)
def torno(n, perfil, m, pai=None, seg=64, ang=30):
    """Perfil [(raio, z)] girado em Z."""
    vs, fs = [], []; k = len(perfil)
    for i in range(seg):
        a = 2 * math.pi * i / seg; vs += [(r * math.cos(a), r * math.sin(a), z) for r, z in perfil]
    for i in range(seg):
        j = (i + 1) % seg; fs += [(i*k + q, j*k + q, j*k + q + 1, i*k + q + 1) for q in range(k - 1)]
    o = malha(n, vs, fs, m, pai); fundir(o); quinas(o, ang); return o
def fundir(o, d=1e-5):
    import bmesh
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=d); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
def quinas(o, ang=35): o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.set_sharp_from_angle(angle=math.radians(ang))
def arco(r0, z0, r1, z1, n=6, conv=True):
    """Quarto de elipse entre dois pontos do perfil."""
    out = []
    for i in range(n + 1):
        a = math.pi / 2 * i / n; out.append((mix(r0, r1, 1 - math.cos(a)), mix(z0, z1, math.sin(a))) if conv else (mix(r0, r1, math.sin(a)), mix(z0, z1, 1 - math.cos(a))))
    return out
def caixa(n, dim, r, m, pai=None, seg=4):
    import bmesh
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=dim, verts=b.verts); bmesh.ops.bevel(b, geom=b.edges[:], offset=r, segments=seg, affect='EDGES', profile=.5); me = D.meshes.new(n); b.to_mesh(me); b.free(); me.materials.append(m); o = D.objects.new(n, me); poe(o, pai); quinas(o, 40); return o
def rr(w, h, r, n=10, sup=2.4):
    """Retângulo de cantos superelípticos (canto de iPhone)."""
    v = []
    for cx, cy, a0 in ((w/2 - r, h/2 - r, 0), (-w/2 + r, h/2 - r, 90), (-w/2 + r, -h/2 + r, 180), (w/2 - r, -h/2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); c, s = math.cos(a), math.sin(a); v.append((cx + r * math.copysign(abs(c) ** (2/sup), c), cy + r * math.copysign(abs(s) ** (2/sup), s)))
    return v
def placa(n, pts, perfil, m, pai=None, ang=35):
    """Contorno pts empilhado por perfil [(recuo, z)], com tampas."""
    k = len(pts); vs, fs = [], []; cx = sum(p[0] for p in pts) / k; cy = sum(p[1] for p in pts) / k; mx = max(p[0] for p in pts); my = max(p[1] for p in pts)
    for rec, z in perfil: vs += [(x * (mx - rec) / mx, y * (my - rec) / my, z) for x, y in pts]
    for j in range(len(perfil) - 1): fs += [(j*k + i, j*k + (i+1) % k, (j+1)*k + (i+1) % k, (j+1)*k + i) for i in range(k)]
    fs += [tuple(range(k))[::-1], tuple(range((len(perfil)-1)*k, len(perfil)*k))]; o = malha(n, vs, fs, m, pai); quinas(o, ang); return o
def curva(n, d=None, polis=None, prof=.1, bis=.02, m=None, pai=None, E=.01, ox=0, oy=0, seg=5):
    """Contorno SVG (só M L C Z) ou polígonos viram sólido chanfrado."""
    cu = D.curves.new(n, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = prof / 2; cu.bevel_depth = bis; cu.bevel_resolution = seg; cu.offset = 0 if bis < .01 else -bis * .7; cu.resolution_u = 10
    q = lambda x, y: Vector(((x - ox) * E, -(y - oy) * E, 0))
    if d:
        for sub in re.findall(r'M[^M]+', d):
            tk = re.findall(r'([MLCZ])([^MLCZ]*)', sub); ps = []
            for c, a in tk:
                v = [float(x) for x in re.findall(r'-?\d+\.?\d*', a)]; pt = [q(v[i], v[i+1]) for i in range(0, len(v) - 1, 2)]
                if c == 'M': ps.append([pt[0], pt[0], pt[0]])
                elif c == 'L':
                    for x in pt: ps.append([x, x, x])
                elif c == 'C':
                    for i in range(0, len(pt), 3): ps[-1][2] = pt[i]; ps.append([pt[i+1], pt[i+2], pt[i+2]])
            if len(ps) > 1 and (ps[0][1] - ps[-1][1]).length < 1e-5: ps[0][0] = ps[-1][0]; ps.pop()
            s = cu.splines.new('BEZIER'); s.bezier_points.add(len(ps) - 1); s.use_cyclic_u = True
            for b, (l, c, r) in zip(s.bezier_points, ps): b.handle_left_type = b.handle_right_type = 'FREE'; b.co, b.handle_left, b.handle_right = c, l, r
    for po in polis or []:
        s = cu.splines.new('POLY'); s.points.add(len(po) - 1); s.use_cyclic_u = True
        for p, (x, y) in zip(s.points, po): p.co = (*q(x, y), 1)
    o = D.objects.new(n, cu); cu.materials.append(m) if m else None; return poe(o, pai)
def texto(s, fonte, tam, prof, bis, m, pai=None, alinha='CENTER'):
    cu = D.curves.new('tx', 'FONT'); cu.body = s; cu.font = D.fonts.load(fonte, check_existing=True); cu.size = tam; cu.extrude = prof / 2; cu.bevel_depth = bis; cu.bevel_resolution = 5; cu.offset = -bis * .6; cu.align_x = alinha; cu.materials.append(m); o = D.objects.new('tx', cu); return poe(o, pai)
# ---------- materiais da peça
def ouro(): m = mat('ouro', '#F5B52E', metal=1, rough=.2); return m
def ouro_escovado(): return mat('ouro2', '#EFA922', metal=1, rough=.32)
def porcelana(): return mat('porcelana', '#FFFFFF', rough=.22, coat=.7, coatr=.08)
def laca(n='laca', c='#B80208', r=.16):
    m = mat(n, c, rough=r, coat=.5, coatr=.05)
    if not m.get('ok'): ruido(m, 1.2, .05, 2, .05); m['ok'] = 1
    return m
# ---------- produtos
def capsula(m1, m2, pai=None, L=.21, R=.036):
    k = 10; h = L / 2 - R; p1 = [(0, -h - R)] + [(R * .97 * math.sin(math.pi/2 * i/k), -h - R * math.cos(math.pi/2 * i/k)) for i in range(1, k + 1)] + [(R * .97, .012)]
    p2 = [(R * 1.03, -.012), (R * 1.045, -.006), (R * 1.045, h)] + [(R * 1.045 * math.cos(math.pi/2 * i/k), h + R * math.sin(math.pi/2 * i/k)) for i in range(1, k)] + [(0, h + R)]
    g = vazio('cap', pai); torno('c1', p1, m1, g, 28); torno('c2', p2, m2, g, 28); return g
def mats_caps():
    return dict(verm=mat('gel_verm', '#D0050B', rough=.16, coat=.8, coatr=.04, sss=.25), bran=mat('gel_bran', '#FFF9EE', rough=.18, coat=.8, coatr=.05, sss=.3), ouro=mat('gel_ouro', '#F0A712', rough=.14, coat=.8, coatr=.04, sss=.25), azul=mat('gel_azul', '#0F63C9', rough=.16, coat=.8, coatr=.04, sss=.2))
def comprimido(m, pai=None, R=.062, H=.034):
    p = [(0, -H/2 - .006), (R * .8, -H/2), (R * .97, -H * .33), (R, -H * .2), (R, H * .2), (R * .97, H * .33), (R * .8, H/2), (R * .1, H/2 + .006), (0, H/2 + .006)]; g = vazio('comp', pai); torno('d', p, m, g, 40, 25)
    s = caixa('sulco', (R * 1.7, .0045, .003), .001, mat('sulco', '#c9c2b4', rough=.6), g, 1); s.location.z = H/2 + .0052; return g
def tampa(m, r, h, z, pai):
    seg = 120; pf = [(0, h), (.8, h), (.93, h - .012), (.985, h - .04), (1, h - .08), (1, .03), (.985, 0), (.9, 0)]; vs, fs = [], []; k = len(pf)
    for i in range(seg):
        a = 2 * math.pi * i / seg; d = 1 - (.022 if i % 4 < 2 else 0); vs += [(r * q * (d if .02 <= y < h - .05 and q > .98 else 1) * math.cos(a), r * q * (d if .02 <= y < h - .05 and q > .98 else 1) * math.sin(a), y + z) for q, y in pf]
    for i in range(seg): j = (i + 1) % seg; fs += [(i*k + q, j*k + q, j*k + q + 1, i*k + q + 1) for q in range(k - 1)]
    o = malha('tampa', vs, fs, m, pai); fundir(o); quinas(o, 28); return o
def rotulo(nome, r, z0, z1, pai):
    m = mat('rot_' + nome, rough=.35, coat=.25, coatr=.2)
    if not m.get('ok'): textura(m, f'{A}/tex/rotulo-{nome}.png'); m['ok'] = 1
    seg = 96; vs = [(r * math.cos(2*math.pi*i/seg), r * math.sin(2*math.pi*i/seg), z) for i in range(seg + 1) for z in (z0, z1)]; me = D.meshes.new('rot'); me.from_pydata(vs, [], [(2*i, 2*i + 2, 2*i + 3, 2*i + 1) for i in range(seg)]); u = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices: v = me.loops[li].vertex_index; u.data[li].uv = ((v // 2) / seg, v % 2)
    me.materials.append(m); o = D.objects.new('rot', me); poe(o, pai); quinas(o, 60); return o
def frasco(rot, corpo, tp, r=.3, h=.95, pai=None, conteudo=None, tr=.86):
    """Frasco com rótulo; rótulo de frente para -Y."""
    g = vazio('frasco', pai); pf = [(0, .02), (r * .8, .02), (r * .84, 0)] + arco(r * .84, 0, r, .05, 5, False)[1:] + [(r, h * .8)] + arco(r, h * .8, r * .72, h * .92, 8)[1:] + [(r * .72, h)]
    torno('corpo', pf, corpo, g, 80); tampa(tp, r * tr, h * .26, h * .93, g); q = rotulo(rot, r * 1.004, h * .13, h * .73, g); q.rotation_euler.z = math.pi  # face do rótulo em -Y
    if conteudo:
        rd = random.Random(8); ms = mats_caps()
        for i in range(46):
            c = capsula(ms['verm'], ms['bran'], g, .19, .034); a = rd.random() * 6.28; q = rd.random() ** .5 * (r - .11); c.location = (q * math.cos(a), q * math.sin(a), .07 + (i / 46) * h * .74); c.rotation_euler = (rd.random() * 6, rd.random() * 6, 0)
    return g
def blister(m1, m2, nx=2, ny=5, pai=None, tipo='cap'):
    W, H = (.62, 1.16) if tipo == 'cap' else (.62, 1.16); g = vazio('blister', pai)
    al = mat('aluminio', '#D9DCE2', metal=1, rough=.27)
    if not al.get('ok'):
        c = no(al, 'ShaderNodeTexCoord'); v = no(al, 'ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 95; b = no(al, 'ShaderNodeBump'); b.inputs['Strength'].default_value = .07; b.inputs['Distance'].default_value = .01; liga(al, c.outputs['Object'], v.inputs['Vector']); liga(al, v.outputs[0], b.inputs['Height']); liga(al, b.outputs[0], bsdf(al).inputs['Normal']); al['ok'] = 1
    pv = plastico_claro('pvc', '#FFFFFF', .0, .035, 1.2); placa('folha', rr(W, H, .05, 5, 2), [(0, 0), (0, .006)], al, g); placa('filme', rr(W, H, .05, 5, 2), [(0, .008), (0, .014)], pv, g)
    for i in range(nx):
        for j in range(ny):
            x = (i - (nx - 1) / 2) * W / nx * .98; y = (j - (ny - 1) / 2) * H / ny * .94
            if tipo == 'cap':
                c = capsula(m1, m2, g, .2, .036); c.location = (x, y, .052); c.rotation_euler = (0, math.pi/2, 0); base = rr(.262, .12, .06, 8, 2)
            else: c = comprimido(m1, g); c.location = (x, y, .036); c.rotation_euler = (0, 0, .4 * ((i * 3 + j) % 5)); base = rr(.17, .17, .085, 8, 2)
            placa('domo', base, [(-.012, .014), (0, .02), (.004, .07), (.012, .088), (.026, .1), (.05, .106)], pv, g).location = (x, y, 0)
    return g
def folha(n, w, h, tex, forma, m=None, pai=None, nx=24, ny=60, rough=.55):
    """Papel: grade UV deformada por forma(u, v) -> xyz. v=0 embaixo."""
    if m is None:
        m = mat('papel_' + n, rough=rough, spec=.3)
        if not m.get('ok'): textura(m, tex); ruido(m, 9, .06, 4, .02); m['ok'] = 1
    vs = [forma(i / nx, j / ny) for j in range(ny + 1) for i in range(nx + 1)]; me = D.meshes.new(n); me.from_pydata(vs, [], [(j*(nx+1) + i, j*(nx+1) + i + 1, (j+1)*(nx+1) + i + 1, (j+1)*(nx+1) + i) for j in range(ny) for i in range(nx)]); u = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices: v = me.loops[li].vertex_index; u.data[li].uv = ((v % (nx + 1)) / nx, (v // (nx + 1)) / ny)
    me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = D.objects.new(n, me); o.data['grade'] = (nx, ny); return poe(o, pai)
# ---------- logo (E: 100 px do print = 1 unidade)
LG = json.load(open(A + '/tex/logo.json'))
def _cruz():
    r = 25; p = [(378,76,r),(480,76,r),(480,152,3),(552,152,r),(552,250,r),(480,250,3),(480,334,r),(378,334,r),(378,250,3),(299,250,r),(299,152,r),(378,152,3)]; out = []
    for i, (x, y, q) in enumerate(p):
        a, b = p[i - 1], p[(i + 1) % len(p)]; da, db = math.hypot(a[0]-x, a[1]-y), math.hypot(b[0]-x, b[1]-y); s = (x + (a[0]-x)/da*q, y + (a[1]-y)/da*q); e = (x + (b[0]-x)/db*q, y + (b[1]-y)/db*q)
        for j in range(9): t = j / 8; out.append(tuple((1-t)**2 * s[k] + 2*t*(1-t) * (x, y)[k] + t*t * e[k] for k in (0, 1)))
    return out
SUP = [(311.5,286.4),(309.4,265.6),(329,237),(375.6,208.6),(435,193),(502.6,171),(534,150),(546.7,132),(550.6,108.8)]; INF = [(550.6,108.8),(553.7,131),(545.4,159),(513,190.5),(456,219),(404,241),(352,250),(323.7,265.6),(311.5,286.4)][::-1]
def _reamostra(p, n):
    ks = [(0, p[0])]
    for a, b in zip(p, p[1:]): ks.append((ks[-1][0] + math.dist(a, b), b))
    L = ks[-1][0]; return [spline(L * i / n, ks) for i in range(n + 1)]
def logo(pai=None, partes='todas'):
    E, ox, oy = .01, 430, 408; g = vazio('logo', pai); br, au = porcelana(), ouro(); r = {'g': g}
    cz = vazio('cz', g, ((427 - ox) * E, -(205 - oy) * E, 0)); r['cz'] = cz
    c = curva('cruz', polis=[_cruz()], prof=.34, bis=.09, m=br, pai=cz, E=E, ox=427, oy=205, seg=8); c.location.z = .2
    n = 90; s, i_ = _reamostra(SUP, n), _reamostra(INF, n); K = 12; vs, fs = [], []
    for u in range(n + 1):
        (x0, y0), (x1, y1) = s[u], i_[u]; w = math.dist(s[u], i_[u])
        for v in range(K + 1):
            q = v / K; z = .5 + .06 + .0022 * w * math.sin(math.pi * q) + .10 * math.sin(math.pi * u / n) + .02 * math.sin(4 * math.pi * u / n + 2 * q); vs.append(((mix(x0, x1, q) - 427) * E, -(mix(y0, y1, q) - 205) * E, z))
    fs = [(u*(K+1) + v, (u+1)*(K+1) + v, (u+1)*(K+1) + v + 1, u*(K+1) + v + 1) for u in range(n) for v in range(K)]
    f = malha('fita', vs, fs, mat('ouro_fita', '#F7B21E', metal=1, rough=.17), cz); md = f.modifiers.new('s', 'SOLIDIFY'); md.thickness = .03; md.offset = -1; r['fita'] = f
    aba = _reamostra([(305,278),(297,248),(310,212),(360,190),(430,178),(492,160),(530,142),(548,109)], 60) + _reamostra([(548,109),(559,140),(552,180),(512,200),(450,225),(390,246),(340,256),(305,278)], 60)[1:-1]
    q = curva('aba', polis=[aba], prof=.3, bis=.03, m=br, pai=cz, E=E, ox=427, oy=205); q.location.z = .34
    def pal(k, m, prof, bis, z):
        o = curva(k, d=LG[k], prof=prof, bis=bis, m=m, pai=g, E=E, ox=ox, oy=oy); o.location.z = z; r[k] = o
    pal('saudfarma', br, .3, .028, .17); pal('prime', mat('ouro_letra', '#FFBE33', metal=.85, rough=.3, emis=.28, ecor='#F0A010'), .16, .02, .1); pal('farmacia', br, .12, .006, .08); pal('rodrigo', br, .2, .022, .12)
    for i, (x, y, w, h) in enumerate([(112,519.5,107,4),(642,519.5,107,4),(292,584,277,3.4)]): o = caixa(f'fio{i}', (w * E, h * E, .05), .015, au, g, 3); o.location = ((x + w/2 - ox) * E, -(y + h/2 - oy) * E, .03); r[f'fio{i}'] = o
    return r
# ---------- iPhone: face para +Z, centro da tela na origem
TW, TH = .66, .66 * 2.1667
def celular(tela, pai=None, brilho=1.):
    g = vazio('fone', pai); r = .108; W, H, Z = TW + .05, TH + .05, .082; ti = mat('titanio', '#5A5550', metal=1, rough=.3); pr = mat('vidro_preto', '#040405', rough=.05, coat=1, coatr=.02)
    b = .016; placa('aro', rr(W, H, r + .022), [(b, -Z), (b*.4, -Z + b*.3), (0, -Z + b), (0, -b), (b*.4, -b*.3), (b, 0)], ti, g, 50); placa('frente', rr(W - .022, H - .022, r + .012), [(0, 0), (0, .001), (.002, .003)], pr, g)
    m = D.materials.new('tela'); m.use_nodes = True; bs = bsdf(m); bs.inputs['Base Color'].default_value = (0, 0, 0, 1); bs.inputs['Roughness'].default_value = .06; bs.inputs['Specular IOR Level'].default_value = .35; t = textura(m, tela, 'Emission Color'); bs.inputs['Emission Strength'].default_value = brilho; t.extension = 'EXTEND'
    me = D.meshes.new('tl'); pts = rr(TW, TH, r - .012); me.from_pydata([(x, y, .0042) for x, y in pts], [], [tuple(range(len(pts)))]); u = me.uv_layers.new(name='UVMap')
    for l in me.loops: x, y = pts[l.vertex_index]; u.data[l.index].uv = (x / TW + .5, y / TH + .5)
    me.materials.append(m); poe(D.objects.new('tl', me), g)
    for y, h in ((.36, .1), (.19, .15), (.0, .15)): caixa('bt', (.012, h, .03), .005, ti, g).location = (-W/2 - .002, y + .12, -Z/2)
    caixa('bt', (.012, .2, .03), .005, ti, g).location = (W/2 + .002, .22, -Z/2); g['mat'] = m.name; return g, t
# ---------- Poly Haven (CC0), em metros
def modelo(n, pai=None, esc=10):
    antes = set(D.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/{n}/{n}.gltf'); g = vazio(n, pai)
    for o in set(D.objects) - antes - {g}:
        if o.parent is None: o.parent = g
    g.scale = (esc,) * 3; return g
def ph_mat(n, tex, esc, box=True, ganho=None, extra=None):
    m = mat(n, rough=.5, **(extra or {}))
    if m.get('ok'): return m
    for s, e, d in (('diff', 'Base Color', 0), ('rough', 'Roughness', 1), ('nor', 'Normal', 1)):
        p = f'{PH}/tex/{tex}_{s}.jpg'
        if not os.path.exists(p): continue
        tx = textura(m, p, e, bool(d), esc, 'Object' if box else 'UV', box)
        if ganho and s == 'diff': hs = no(m, 'ShaderNodeHueSaturation'); hs.inputs['Value'].default_value, hs.inputs['Saturation'].default_value = ganho; liga(m, tx.outputs[0], hs.inputs['Color']); liga(m, hs.outputs[0], bsdf(m).inputs['Base Color'])
    m['ok'] = 1; return m
# ---------- luz e câmera
def ceu(hdr, f=1., giro=0., sat=1.):
    w = C.scene.world; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputWorld'); b = nt.nodes.new('ShaderNodeBackground'); e = nt.nodes.new('ShaderNodeTexEnvironment'); e.image = img(f'{PH}/hdri/{hdr}.hdr'); c = nt.nodes.new('ShaderNodeTexCoord'); m = nt.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value = (0, 0, giro)
    nt.links.new(c.outputs['Generated'], m.inputs[0]); nt.links.new(m.outputs[0], e.inputs[0]); hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; nt.links.new(e.outputs[0], hs.inputs['Color']); nt.links.new(hs.outputs[0], b.inputs[0]); b.inputs[1].default_value = f; nt.links.new(b.outputs[0], o.inputs[0])
def luz(loc, alvo, tam, w, c='#ffffff', tam2=None, pai=None, spread=180):
    l = D.lights.new('l', 'AREA'); l.energy = w; l.color = cor(c)[:3]; l.size = tam; l.spread = math.radians(spread)
    if tam2: l.shape = 'RECTANGLE'; l.size_y = tam2
    o = D.objects.new('l', l); o.location = loc; o.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return poe(o, pai)
def olha(pos, alvo, rol=0.):
    q = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y'); return (q.to_matrix().to_4x4() @ Matrix.Rotation(rol, 4, 'Z')).to_euler()
def camera(fn, f0, f1, lente=50, fst=2.8):
    """fn(t) -> dict(p, a, [foco], [lente], [f], [rol])"""
    c = D.cameras.new('cam'); o = D.objects.new('cam', c); poe(o); C.scene.camera = o; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.dof.use_dof = True; c.dof.aperture_blades = 9; c.clip_start = .01; ant = None
    for f in range(f0 - 1, f1 + 2):
        k = fn(f / FPS); o.location = k['p']; e = olha(k['p'], k['a'], k.get('rol', 0));
        if ant: e.make_compatible(ant)
        ant = e.copy(); o.rotation_euler = e; c.lens = k.get('lente', lente); c.dof.aperture_fstop = k.get('f', fst); fo = k.get('foco', k['a']); c.dof.focus_distance = (Vector(fo) - Vector(k['p'])).dot(Vector((0, 0, -1)).copy() if False else (e.to_matrix() @ Vector((0, 0, -1))))
        o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f); c.keyframe_insert('lens', frame=f); c.dof.keyframe_insert('focus_distance', frame=f); c.dof.keyframe_insert('aperture_fstop', frame=f)
    return o
def anima(o, fn, f0, f1):
    """fn(t) -> dict(loc, rot, esc, ver); assa quadro a quadro, com borrão de movimento."""
    ant = None
    for f in range(f0 - 1, f1 + 2):
        k = fn(f / FPS)
        if 'loc' in k: o.location = k['loc']; o.keyframe_insert('location', frame=f)
        if 'rot' in k:
            e = Euler(k['rot']); o.rotation_euler = e; o.keyframe_insert('rotation_euler', frame=f)
        if 'esc' in k: v = k['esc']; o.scale = (v,) * 3 if isinstance(v, (int, float)) else v; o.keyframe_insert('scale', frame=f)
        if 'ver' in k:
            for x in [o, *o.children_recursive]: x.hide_render = not k['ver']; x.keyframe_insert('hide_render', frame=f)
def anima_luz(o, fn, f0, f1):
    for f in range(f0 - 1, f1 + 2): o.data.energy = fn(f / FPS); o.data.keyframe_insert('energy', frame=f)
