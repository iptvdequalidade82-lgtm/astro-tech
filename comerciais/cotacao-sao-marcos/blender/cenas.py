"""Planos do comercial. uso: python cenas.py PLANO [--q 0,30,60 | --de A --ate B --passo N] [--pct 100] [--spp 48] [--saida out/r]
Quadros são globais (30 por segundo, tempo da narração). Pula quadro já pronto, então dá para dividir entre máquinas."""
import sys, os, argparse; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import *
q = lambda t: round(t * FPS)
INI = {'s1': 0, 's2': q(P['o1'] - .05), 's3': q(P['e1'] - .1), 's4': q(P['envie'] - .1), 's5b': q(P['nossa'] - .06), 's5c': q(P['e2'] - .04), 's5d': q(P['tudo'] - .06), 's8': q(P['encontrou'] - .08), 's5e': q(P['avise'] - .06), 's9': q(P['aqui'] - .1), 's10': q(P['consulte'] - .06), 's6': q(P['esta'] - .12), 's5f': q(P['e4'] - .02), 's7': q(P['peca'] - .05), 'fim': q(FIM_)}
ORD = list(INI); FIM = {k: INI[ORD[i + 1]] - 1 for i, k in enumerate(ORD[:-1])}
def palco(c=TEMA['palco'], brilho=.14):
    """Ciclorama vermelho laqueado: chão e fundo numa peça só, sem linha de horizonte."""
    m = mat('palco', c, rough=brilho, coat=.35, coatr=.04); n = ruido(m, .9, .03, 2, .05)
    pr = [(-14, 0), (3.2, 0)] + [(3.2 + 2.2 * math.sin(a), 2.2 - 2.2 * math.cos(a)) for a in [math.pi / 2 * i / 16 for i in range(1, 17)]] + [(5.4, 14)]
    vs = [(x, y, z) for y, z in pr for x in (-16, 16)]; o = malha('palco', vs, [(2*i, 2*i + 1, 2*i + 3, 2*i + 2) for i in range(len(pr) - 1)], m); return o
def chuva(n, f0, f1, area, t0, dt, seed=1, g=5.5, rep=True, z1=4.5, chao=0.038, mundo=None, paleta=('verm', 'bran', 'ouro')):
    """Cápsulas em câmera lenta: caem, quicam e assentam deitadas."""
    r = random.Random(seed); ms = mats_caps(); pares = [('verm', 'bran'), ('verm', 'ouro'), ('bran', 'ouro'), ('verm', 'bran')]
    for i in range(n):
        a, b = pares[i % 4]; c = capsula(ms[a], ms[b]); x, y = area(r); tl = t0 + r.random() * dt; vz = 2.2 + r.random() * .8; dx, dy = r.uniform(-.25, .25), r.uniform(-.25, .25); w = [r.uniform(-5, 5) for _ in 'xyz']; yaw = r.random() * 6.28
        def fn(t, x=x, y=y, tl=tl, vz=vz, dx=dx, dy=dy, w=w, yaw=yaw):
            d = t - tl
            if d < 0: z = chao - vz * d + (-.35 * d * d if 0 else 0) + .9 * d * d; k = 0
            else:
                z = chao; T = 0
                for h in (.24, .07, .015):
                    dur = 2 * math.sqrt(2 * h / g)
                    if d < T + dur: u = d - T; z = chao + math.sqrt(2 * h * g) * u - g * u * u / 2; break
                    T += dur
                k = suave(d / .75)
            m = min(d, .9) if d > 0 else d * .35; giro = lambda j: (w[j] * d if d < 0 else w[j] * (1 - math.exp(-4 * d)) / 4)
            return dict(loc=(x + dx * m, y + dy * m, z), rot=(mix(giro(0) + .8, math.pi / 2, k), mix(giro(1) + .4, 0, k), yaw + giro(2)))
        anima(c, fn, f0, f1)
def produtos(pai=None):
    amb = plastico_claro('ambar', '#C9580E', .10, .03, 1.1); br = mat('pead', '#F7F5F0', rough=.32, sss=.3, coat=.2); vm = mat('tampa_v', '#C4060A', rough=.3, coat=.3); az = mat('tampa_a', '#0E4FA8', rough=.3, coat=.3); ms = mats_caps()
    a = frasco('capsulas', amb, br, .33, .98, pai, True); b = frasco('comprimidos', br, az, .3, .8, pai); xa = mat('xarope', '#4A1602', rough=.05, coat=1, coatr=.03); c = frasco('xarope', xa, br, .27, 1.12, pai, None, .62)
    d = blister(ms['verm'], ms['bran'], pai=pai); return a, b, c, d
def s1(f0, f1):
    palco(); ceu('studio_small_09', .22, 1.2)
    luz((-3.5, -1.5, 4.5), (0, .4, .8), 1.6, 250, '#fff1df', 2.6); L2 = luz((3.6, 1.6, 2.6), (0, .3, .7), 1.2, 170, '#ffc36b', 3); luz((0, 3.4, 5), (0, .6, 0), 3, 90, TEMA['luz'])
    fx = luz((-3, -3.5, 1.2), (0, 0, .7), .5, 0, '#ffdf9e', 3.5, spread=50)
    w, h = 1.5, 2.1; pap = folha('receita', w, h, A + '/tex/receita.png', lambda u, v: ((u - .5) * w, .10 * math.cos((u - .5) * 3.0) + .55 * v + .05 * math.sin(v * 3), v * h * .965)); pap.location = (.0, .62, .01); md = pap.modifiers.new('s', 'SOLIDIFY'); md.thickness = .004
    a, b, c, d = produtos(); po = [(-.56, .02, 0), (.66, -.06, 0), (.10, .20, 0), (.05, -.55, 0)]
    a.rotation_euler.z = .12; b.rotation_euler.z = -.2; c.rotation_euler.z = -.03
    TT = [P['receita'] + .62, P['tres'] + .02, P['ou'] + .02, P['quatro'] + .08]
    def pousa(o, loc, tl, rz, ang=(0, 0)):
        def fn(t):
            k = clamp((t - tl + .42) / .42); z = 3.4 * (1 - k * k); d = t - tl; q_ = math.exp(-9 * d) * math.sin(24 * d) if d > 0 else 0
            return dict(loc=(loc[0], loc[1], loc[2] + z + max(0, q_) * .05), rot=(ang[0] + .05 * q_ + .25 * (1 - k), ang[1] + .035 * q_, rz + .9 * (1 - k)), ver=t > tl - .42)
        anima(o, fn, f0, f1)
    pousa(a, po[0], TT[0], .12); pousa(c, po[2], TT[1], -.03); pousa(b, po[1], TT[2], -.2); pousa(d, (.06, -.60, .43), TT[3], -.12, (math.radians(62), 0))
    ms = mats_caps(); ap = blister(ms['ouro'], ms['bran']); ap.location = (-.5, -.62, .02); ap.rotation_euler.z = .7; pousa(ap, (-.52, -.66, .02), TT[3] + .1, .7)
    chuva(30, f0, f1, lambda r: (r.uniform(-1.5, 1.5), r.uniform(-1.6, .5)), .05, 2.4, 5)
    anima_luz(fx, lambda t: 260 * math.exp(-((t - P['quatro'] - .25) / .22) ** 2), f0, f1)
    def cam(t): return dict(p=spline(t, [(0, (.42, -.62, 1.86)), (.95, (.02, -1.95, 1.72)), (1.7, (-.35, -4.6, 1.75)), (3.2, (-.02, -5.6, 1.62))]), a=spline(t, [(0, (-.10, .8, 1.80)), (.95, (-.02, .8, 1.60)), (1.7, (0, .3, 1.12)), (3.2, (0, .2, 1.16))]), foco=spline(t, [(0, (-.12, .8, 1.7)), (.95, (0, .8, 1.3)), (1.6, (0, .0, .7)), (3.2, (0, -.1, .6))]), f=chaves(t, [(0, .9), (1, 1.0), (1.8, 1.6)]), rol=chaves(t, [(0, .16), (1.5, 0, mais)]))
    camera(cam, f0, f1, 50)
def ambiente_logo(f0, f1, z=0):
    ceu('studio_small_03', .16, .6); m = mat('parede', TEMA['parede'], rough=.42, spec=.25); ruido(m, 1.4, .05, 3, .05)
    malha('parede', [(-30, z, -30), (30, z, -30), (30, z, 30), (-30, z, 30)], [(0, 1, 2, 3)], m)
def s3(f0, f1):
    ambiente_logo(f0, f1); pai = vazio('pl'); pai.rotation_euler = (math.pi / 2, 0, 0); pai.location = (0, -.12, 0); L = logo(pai)
    luz((-5, -7, 6), (0, 0, 1), 4, 330, '#fff4e6', 5); luz((6, -3, 1), (0, 0, 0), 1.5, 260, '#ffc061', 6); luz((0, -2.2, 7.5), (0, 0, 1.5), 5, 120, TEMA['luz'], 1.2)
    luz((0, -5, 0), (0, 0, .8), 2, 0, TEMA['luz'], 2, spread=110)
    var = vazio('var'); fita = luz((0, -3.2, 1.4), (0, 0, 1.4), .3, 130, '#fff0cc', 6, spread=140); anima(fita, lambda t: dict(loc=(chaves(t, [(P['aqui'], -6.5), (P['prime'] + .5, 6.5, lambda x: x), (P['rodrigo'], -6.5, lambda x: 0 if x < 1 else 1), (P['voce'], 6.5, lambda x: x)]), -3.4, 0)), f0, f1)
    r = random.Random(4); ms = mats_caps()
    for i in range(16):
        c = capsula(ms[('verm', 'bran', 'ouro')[i % 3]], ms[('bran', 'ouro', 'bran')[i % 3]], None, .62, .11); al = i % 2; y = r.uniform(-7, -1.5); k = 1 + y / 24.5; x = r.uniform(-3.7, 3.7) * k; z0 = r.uniform(4.1, 6.2) * k if al else r.uniform(-8.0, -5.4) * k; v = r.uniform(.12, .3); e = [r.uniform(0, 6) for _ in 'abc']
        anima(c, lambda t, x=x, y=y, z0=z0, v=v, e=e: dict(loc=(x + .15 * math.sin(t + e[0]), y, z0 + v * (t - 6)), rot=(e[0] + .5 * t, e[1] + .35 * t, e[2])), f0, f1)
    def letras(k, t0, dy=.5, dur=.45):
        o = L[k]; b = o.location.copy(); anima(o, lambda t: dict(loc=(b.x, b.y, b.z + 2.2 * (1 - sai((t - t0) / dur, 5))), ver=t > t0), f0, f1)
    letras('saudfarma', P['saud'] - .12); letras('prime', P['prime'] - .1); letras('farmacia', P['farmacia'] - .1); letras('rodrigo', P['rodrigo'] - .1)
    for i, t0 in enumerate((P['prime'] + .1, P['prime'] + .1, P['farmacia'] - .1)): anima(L[f'fio{i}'], lambda t, t0=t0: dict(esc=(max(.001, mais((t - t0) / .4)), 1, 1)), f0, f1)
    anima(L['cz'], lambda t: dict(rot=(0, mix(-1.9, 0, sai((t - P['aqui'] + .12) / .95, 4)), 0)), f0, f1)
    T0 = P['aqui'] - .12
    def cam(t): return dict(p=spline(t, [(T0, (-1.1, -4.2, 2.3)), (T0 + .62, (-.5, -7.0, 1.9)), (T0 + 1.3, (.2, -24.5, -.3)), (P['voce'], (.5, -22.6, -.4))]), a=spline(t, [(T0, (.0, 0, 2.05)), (T0 + .62, (0, 0, 1.75)), (T0 + 1.3, (0, 0, -.35)), (P['voce'], (0, 0, -.4))]), foco=(0, -.7, 0), f=chaves(t, [(T0, .22), (T0 + 1.2, .3)]), rol=chaves(t, [(T0, -.12), (T0 + 1.2, 0, mais)]))
    camera(cam, f0, f1, 62)
HOOKS = []
def carteira(pai=None):
    """Carteira de couro dobrada, abertura para -Y."""
    g = vazio('carteira', pai); m = ph_mat('couro', 'brown_leather', 1.05, True, (2.0, 1.2), dict(coat=.35, coatr=.22)); W, H = 1.32, 1.0; [setattr(x.inputs['Strength'], 'default_value', 3.) for x in m.node_tree.nodes if x.type == 'NORMAL_MAP']; es = mat('forro', '#3b2013', rough=.75); lin_ = mat('linha', '#E2B877', rough=.7)
    pts = rr(W, H, .1, 8, 2); perf = [(.03, 0), (.008, .005), (0, .018), (0, .034), (.008, .05), (.03, .058), (.075, .064), (.09, .060), (.105, .066)]
    b = placa('baixo', pts, perf, m, g); c = vazio('dobra', g, (0, H/2 - .03, .10)); t = placa('cima', pts, perf, m, c); t.location = (0, -H/2 + .03, .02); placa('forro', rr(W - .05, H - .05, .08, 8, 2), [(0, .062), (.0, .09)], es, g)
    lom = torno('lombada', [(0, -W/2 + .05), (.085, -W/2 + .05), (.095, -W/2 + .08), (.095, W/2 - .08), (.085, W/2 - .05), (0, W/2 - .05)], m, g, 32, 60); lom.rotation_euler = (0, math.pi/2, 0); lom.location = (0, H/2 - .05, .095)
    r2 = rr(W - .13, H - .13, .06, 8, 2); per = _anel(r2, .036)
    me = None
    for i, (x, y, a) in enumerate(per):
        if me is None: o = torno('ponto', [(0, -.011), (.0035, -.010), (.0045, 0), (.0035, .010), (0, .011)], lin_, t, 8, 80); me = o.data
        else: o = D.objects.new('ponto', me); poe(o, t)
        o.location = (x, y, .063); o.rotation_euler = (math.pi/2, 0, a + math.pi/2)
    return g, c
def _anel(pts, passo):
    out, res = [], 0
    for a, b in zip(pts, pts[1:] + pts[:1]):
        L = math.dist(a, b); ang = math.atan2(b[1] - a[1], b[0] - a[0])
        while res < L: k = res / L if L else 0; out.append((mix(a[0], b[0], k), mix(a[1], b[1], k), ang)); res += passo
        res -= L
    return out
def moeda(pai=None):
    """Moeda dourada sem valor nem brasão: não reproduz dinheiro real."""
    o = ouro(); g = vazio('moeda', pai); torno('m', [(0, -.012), (.095, -.012), (.10, -.018), (.118, -.018), (.123, -.012), (.123, .012), (.118, .018), (.10, .018), (.095, .012), (0, .012)], o, g, 64, 25)
    for z in (.013, -.013):
        for d in ((.13, .045, .010), (.045, .13, .010)): caixa('x', d, .003, o, g, 2).location.z = z
    return g
def s2(f0, f1):
    palco(TEMA['palco'], .16); ceu('studio_small_09', .22, 2.2); luz((-3.2, -.5, 4), (0, -.4, 0), 1.6, 190, '#fff2e2', 2.4); luz((3.4, 1.8, 2.2), (0, 0, 0), 1, 150, '#ffbf66', 3); luz((0, 3, 3), (0, 0, 0), 3, 60, TEMA['luz'])
    g, dob = carteira(); g.location = (0, .62, 0); g.rotation_euler.z = .06; W, H = .98, .98 * 2.028; T0 = P['o1'] - .1; TB = 999.
    def sai_(t): return chaves(t, [(T0, .30), (P['total'] + .12, H * .80, lambda x: sai(x, 2.6)), (P['compra'] + .25, H * .955), (P['e1'], H * .975, lambda x: x)])
    def forma(t):
        l = sai_(t)
        def f(u, v):
            d = l - v * H; x = (u - .5) * W
            if d < 0: return (x * .98, .1 - d * .55, .10)
            e = l - d; z = .10 * math.exp(-(d / .28) ** 2) + .012 + .035 * math.sin(d * 5.2 + 2.2 * (t - T0)) ** 2 * min(1, d) + .02 * (u - .5) ** 2 * 4; y = .1 - d
            if e < .22: a = (.22 - e) / .22; z += .13 * a * a; y += .05 * a * a
            return (x, y, z)
        return f
    nx, ny = 16, 120; pap = folha('cupom', W, H, A + '/tex/cupom.png', forma(f0 / FPS), None, None, nx, ny); pap.location = (0, .05, 0); pap.rotation_euler.z = .06
    def h(t):
        f = forma(t); pap.data.vertices.foreach_set('co', [c for j in range(ny + 1) for i in range(nx + 1) for c in f(i / nx, j / ny)]); pap.data.update(); pap.hide_render = t > TB + .05
    HOOKS.append(h)
    anima(dob, lambda t: dict(rot=(-.16 * (1 - suave((t - TB + .02) / .12)) - (.05 * math.exp(-10 * (t - TB - .1)) * math.sin(30 * (t - TB - .1)) if t > TB + .1 else 0), 0, 0)), f0, f1)
    anima(g, lambda t: dict(loc=(0, .62 + .12 * 0, max(0, .10 * math.sin(math.pi * clamp((t - TB - .08) / .26)))), rot=(0, 0, .06 + .05 * suave((t - TB) / .3))), f0, f1)
    r = random.Random(12)
    for i in range(18):
        m = moeda(); x, y = r.uniform(-1.25, 1.25), r.uniform(-1.9, 1.5); 
        if i % 2: x, y = [(-.5, -.15), (.15, -.3), (.62, -.05), (.9, .3), (-.95, .4), (-.85, -.05), (.4, -.6), (-.2, -.62), (.95, .9)][i // 2]
        elif abs(x) < .72: x = math.copysign(.8 + r.random() * .4, x)
        yaw = r.random() * 6; t0 = TB + .08 + r.random() * .06; v = r.uniform(1.6, 2.7)
        def fn(t, x=x, y=y, yaw=yaw, t0=t0, v=v, i_=i % 2, e=r.uniform(-9, 9)):
            d = t - t0; T = 2 * v / 6.5
            if 0 < d < T: return dict(**ver(t), loc=(mix(x * .5, x, d / T) if i_ else x, mix(.5, y, d / T) if i_ else y, .02 + v * d - 3.25 * d * d), rot=(e * d, .4 * e * d, yaw))
            return dict(loc=(x, y, .02), rot=(0, 0, yaw), **ver(t))
        ver = (lambda t, t0=t0: dict(ver=t > t0)) if i % 2 else (lambda t: {})
        anima(m, fn, f0, f1)
    luz((-1.5, -2.6, 2.2), (0, .3, 0), .8, 60, '#ffe2b0'); chuva(10, f0, f1, lambda r: (r.choice([-1, 1]) * r.uniform(.75, 1.2), r.uniform(-1.8, 1.4)), 0, .1, 9)
    def cam(t): return dict(p=spline(t, [(T0, (.5, -1.5, 1.5)), (P['total'] + .2, (.12, -2.6, 3.0)), (P['e1'], (-.05, -2.35, 2.9))]), a=spline(t, [(T0, (.05, .1, .1)), (P['total'] + .2, (0, -.98, 0)), (P['e1'], (0, -1.0, 0))]), f=chaves(t, [(T0, .5), (P['total'], 1.1), (P['e1'], 1.1)]), rol=chaves(t, [(T0, .14), (P['total'] + .2, .0, mais)]))
    camera(cam, f0, f1, 46)
def sacola(pai=None):
    """Sacola de papel vermelha com o logo."""
    g = vazio('sacola', pai); m = mat('kraft', '#C00408', rough=.6, spec=.3); W, Dp, H = 1.0, .5, 1.25; n = 14
    ruido(m, 5, .1, 4, .03) if not m.get('ok') else None; m['ok'] = 1
    def lado(eixo, s):
        vs = []; fs = []
        for j in range(n + 1):
            for i in range(n + 1):
                u, v = i / n - .5, j / n; amassa = .02 * math.sin(7 * u + 5 * v * s) * math.sin(3 * v + u) * v
                if eixo == 'y': vs.append((u * W, s * (Dp / 2) + amassa, v * H))
                else: vs.append((s * W / 2 - s * .13 * v * v * (1 - abs(2 * u)), u * Dp, v * H))
        fs = [(j*(n+1) + i, j*(n+1) + i + 1, (j+1)*(n+1) + i + 1, (j+1)*(n+1) + i) for j in range(n) for i in range(n)]; malha('lado', vs, fs, m, g)
    for e in 'xy':
        for s in (-1, 1): lado(e, s)
    lm = mat('logo_sac', rough=.55); t = textura(lm, A + '/tex/logo-plano.png'); liga(lm, t.outputs[1], bsdf(lm).inputs['Alpha']); w = .8; h = w * 1380 / 1480; malha('lg', [(-w/2, -Dp/2 - .012, .16), (w/2, -Dp/2 - .012, .16), (w/2, -Dp/2 - .012, .16 + h), (-w/2, -Dp/2 - .012, .16 + h)], [(0, 1, 2, 3)], lm, g, uv=lambda c, p: (c.x / w + .5, (c.z - .16) / h))
    cd = mat('cordao', '#F3E3C2', rough=.8)
    for s in (-1, 1):
        cu = D.curves.new('alca', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .014; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
        for b, c in zip(sp.bezier_points, ((-.2, 0, 0), (0, .05 * s, .34), (.2, 0, 0))): b.co = c; b.handle_left_type = b.handle_right_type = 'AUTO'
        cu.materials.append(cd); o = D.objects.new('alca', cu); poe(o, g); o.location = (0, s * (Dp/2 - .02), H - .06)
    return g
def sala(f0, f1, noite=False):
    """Mesa de madeira e sofá de verdade (Poly Haven, CC0), luz de janela."""
    ceu('lythwood_room', 1.0, 2.4, .38); md = ph_mat('mesa', 'oak_veneer_01', .33, True, (.95, .92), dict(coat=.25, coatr=.2)); caixa('mesa', (9, 5.2, .3), .05, md).location = (0, .9, -.15)
    sf = modelo('sofa_02'); sf.location = (.3, 9.5, -4.4); sf.rotation_euler.z = 0; vm = mat('almofada', TEMA['almofada'], rough=.9, sheen=.4); ruido(vm, 6, .25, 4, .05)
    for x, a in ((-1.7, .2), (2.3, -.25)): o = caixa('alm', (3.2, 1.0, 3.0), .45, vm, None, 8); o.location = (x, 8.6, .9); o.rotation_euler = (-.25, a, a)
    pl = modelo('potted_plant_04'); pl.location = (-1.55, 1.55, 0)
    luz((-5, 1.5, 5), (0, .3, .4), 3, 620, '#ffeedd', 4); luz((4, -3, 4), (0, 0, .5), 3, 150, '#ffffff')
def fone(f0, f1):
    g, tx = celular(f'{A}/out/tela/' + sorted(os.listdir(A + '/out/tela'))[0], None, 1.0); arqs = sorted(os.listdir(A + '/out/tela')); im0 = tx.image
    def h(t):
        f = max(INI['s4'], min(INI['s7'] - 1, round(t * FPS))); n = [a for a in arqs if int(re.findall(r'\d+', a)[-1]) == f][0]; i = D.images.load(f'{A}/out/tela/{n}'); velho = tx.image; tx.image = i
        if velho and velho != i: D.images.remove(velho)
    HOOKS.append(h); return g
EM_PE = math.radians(80)
def conversa(f0, f1, qual):
    sala(f0, f1); g = fone(f0, f1); S0, S1 = P['envie'] - .16, P['lista'] + .12
    if qual != 'd':
        modelo('tea_set_01'); oc = modelo('round_spectacles'); oc.location = (1.0, -.55, 0); oc.rotation_euler.z = -.6
    pap = folha('receita', 1.5, 2.1, A + '/tex/receita.png', lambda u, v: ((u - .5) * 1.5, (v - .5) * 2.1, .012 + .03 * (2*u - 1) ** 2 * v), None, None, 16, 30); pap.location = (-.62, .55, 0); pap.rotation_euler.z = .34
    def pf(t):
        k = mais((t - S0) / (S1 - S0)); return dict(loc=(mix(.12, 0, k), mix(-.25, -.1, k), mix(.10, .735, k) + .28 * math.sin(math.pi * k)), rot=(EM_PE * k, 0, mix(-.32, 0, k) ))
    anima(g, pf, f0, f1)
    return pf
def s4(f0, f1):
    conversa(f0, f1, ''); T0 = P['envie'] - .1
    def cam(t): return dict(p=spline(t, [(T0, (1.1, -2.3, 1.5)), (P['lista'] + .1, (.35, -2.9, 1.35)), (P['nossa'], (.12, -2.35, 1.10))]), a=spline(t, [(T0, (.05, -.2, .1)), (P['lista'] + .1, (0, 0, .95)), (P['nossa'], (0, 0, 1.08))]), foco=spline(t, [(T0, (.12, -.3, .1)), (P['lista'] + .1, (0, -.12, .8)), (P['nossa'], (0, -.12, .8))]), f=chaves(t, [(T0, .5), (P['lista'], .7)]), rol=chaves(t, [(T0, -.07), (P['lista'], 0)]))
    camera(cam, f0, f1, 50)
def deriva(a, b, A0, B0, lente, f=.8, rol=(0, 0)):
    """Câmera que nunca para dentro do plano."""
    def cam(t): k = (t - a) / (b - a); k = .55 * sai(k, 3) + .45 * k; return dict(p=mixv(A0[0], B0[0], k), a=mixv(A0[1], B0[1], k), f=f, rol=mix(rol[0], rol[1], k))
    return cam
def s5b(f0, f1): conversa(f0, f1, ''); camera(deriva(P['nossa'], P['e2'], ((-1.0, -2.0, 1.15), (-.0, -.1, 1.14)), ((-.62, -2.1, 1.05), (-.0, -.1, 1.08)), 58), f0, f1, 58)
def s5c(f0, f1): conversa(f0, f1, ''); camera(deriva(P['e2'], P['tudo'], ((.45, -2.3, .85), (.0, -.1, 1.08)), ((.12, -2.02, .95), (.0, -.1, 1.04)), 58), f0, f1, 58)
def s5d(f0, f1): conversa(f0, f1, ''); camera(deriva(P['tudo'], P['encontrou'], ((-.25, -3.0, 1.15), (.0, 0, .98)), ((.55, -5.0, 1.35), (.12, 0, .98)), 50), f0, f1, 50)
def s5e(f0, f1): conversa(f0, f1, ''); camera(deriva(P['avise'], P['aqui'], ((.75, -2.5, 1.0), (.02, -.1, 1.10)), ((.3, -2.1, 1.05), (.02, -.1, 1.12)), 58, rol=(-.05, 0)), f0, f1, 58)
def s5f(f0, f1): conversa(f0, f1, ''); camera(deriva(P['e4'], P['peca'], ((-.7, -2.5, 1.25), (.0, -.1, 1.10)), ((-.2, -2.1, 1.08), (.0, -.1, 1.12)), 58, rol=(.05, 0)), f0, f1, 58)
def etiqueta(tex, w=1.5, h=2.0, pai=None, prof=.03, borda='#E9E4DA'):
    """Etiqueta de preço de papel grosso, com ilhós e barbante. Origem no ilhós; face para -Y."""
    g = vazio('etq', pai); r = vazio('r', g, (0, 0, 0)); r.rotation_euler = (math.pi / 2, 0, 0); c = .30
    pts = []
    for x, y, n in ((-w/2, -h, 0), (w/2, -h, 0), (w/2, -c + .16, 1), (w/2 - c, .16, 1), (-w/2 + c, .16, 1), (-w/2, -c + .16, 1)): pts.append((x, y))
    def quina(p, r_=.07):
        o = []
        for i, b in enumerate(p):
            a, d = p[i - 1], p[(i + 1) % len(p)]; u = Vector((a[0] - b[0], a[1] - b[1])).normalized() * r_; v = Vector((d[0] - b[0], d[1] - b[1])).normalized() * r_
            for k in range(7): t = k / 6; o.append(((1-t)**2 * (b[0]+u.x) + 2*t*(1-t) * b[0] + t*t * (b[0]+v.x), (1-t)**2 * (b[1]+u.y) + 2*t*(1-t) * b[1] + t*t * (b[1]+v.y)))
        return o
    pts = quina(pts); bd = mat('papel_etq', borda, rough=.7); placa('corpo', pts, [(.006, -prof), (0, -prof + .006), (0, -.006), (.006, 0)], bd, r)
    m = mat('face_' + os.path.basename(tex), rough=.5, coat=.15, coatr=.3); textura(m, tex); H = h + .16
    malha('face', [(x, y, .0015) for x, y in pts], [tuple(range(len(pts)))], m, r, uv=lambda c, p: (c.x / w + .5, (c.y + h) / H))
    torno('ilhos', [(.045, -prof - .008), (.085, -prof - .008), (.09, 0), (.085, .012), (.06, .018), (.045, .01)], ouro(), r, 48, 30); torno('furo', [(0, .003), (.047, .003)], mat('furo', '#1a0b08', rough=.9), r, 32)
    fio = mat('barbante', '#EAD9B8', rough=.9)
    for s_ in (-1, 1):
        cu = D.curves.new('fio', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .011; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
        for b, co in zip(sp.bezier_points, ((0, s_ * .03, -.03), (.035 * s_, 0, .45), (0, 0, 6))): b.co = co; b.handle_left_type = b.handle_right_type = 'AUTO'
        cu.materials.append(fio); o = D.objects.new('fio', cu); poe(o, g)
    return g
def pendulo(t, t0, a=.42, w=5.2, c=1.25): d = t - t0; return a * math.exp(-c * d) * math.cos(w * d) if d > 0 else a
def s8(f0, f1):
    """Encontrou mais barato? Uma etiqueta sem preço balança no estúdio."""
    palco(); ceu('studio_small_09', .22, 1.2); T0 = f0 / FPS
    luz((-3.4, -2.6, 4.2), (0, 0, 1.4), 1.6, 270, '#fff1df', 2.6); luz((3.6, .8, 2.8), (0, 0, 1.4), 1.1, 190, '#ffc36b', 3.2); luz((0, 3.4, 5), (0, .6, 0), 3, 100, TEMA['luz'])
    for i, (x, y, z, e, d) in enumerate(((0, 0, 2.42, 1, .0), (-1.35, 2.0, 2.95, .8, .12), (1.45, 2.6, 2.55, .8, .2))):
        g = etiqueta(A + '/tex/etiqueta-preco.png'); g.scale = (e,) * 3
        anima(g, lambda t, x=x, y=y, z=z, d=d, i=i: dict(loc=(x, y, z + 2.6 * (1 - sai((t - T0 + .16 - d) / .42, 4))), rot=(.04 * math.sin(3.1 * t + i), pendulo(t, T0 + d, .40 if i % 2 == 0 else -.4), .30 * math.exp(-1.4 * (t - T0)) * math.sin(4.1 * (t - T0) + i))), f0, f1)
    chuva(14, f0, f1, lambda r: (r.uniform(-1.4, 1.4), r.uniform(-1.0, 1.6)), T0 - .6, .8, 31)
    camera(deriva(T0, P['avise'], ((.5, -5.4, 1.5), (0, 0, 1.62)), ((-.12, -4.7, 1.6), (0, 0, 1.62)), 50, 1.4, (-.05, 0)), f0, f1, 50)
def s9(f0, f1):
    """Fazemos de tudo: os remédios juntos e a etiqueta da casa por cima."""
    palco(); ceu('studio_small_09', .2, 1.2); T0 = f0 / FPS
    luz((-3.5, -2.4, 4.6), (0, .2, 1.2), 1.7, 270, '#fff1df', 2.6); luz((3.6, .8, 2.8), (0, .3, 1.0), 1.1, 190, '#ffc36b', 3.2); luz((0, 3.4, 5), (0, .6, 0), 3, 95, TEMA['luz'])
    a, b, c, d = produtos(); a.location = (-.66, .05, 0); a.rotation_euler.z = .12; b.location = (.70, .0, 0); b.rotation_euler.z = -.2; c.location = (.05, .34, 0); d.location = (.06, -.46, .42); d.rotation_euler = (math.radians(62), 0, -.1)
    g = etiqueta(A + '/tex/etiqueta-logo.png', 1.7, 1.55); TT = P['super2'] - .28
    anima(g, lambda t: dict(loc=(0, .55, 3.02 + 2.8 * (1 - sai((t - TT) / .42, 4))), rot=(.03 * math.sin(2.7 * t), pendulo(t, TT + .1, .30, 4.6, 1.0), .22 * math.exp(-1.1 * max(0, t - TT)) * math.sin(3.6 * (t - TT)) + .03 * math.sin(1.3 * t))), f0, f1)
    chuva(26, f0, f1, lambda r: (r.uniform(-1.4, 1.4), r.uniform(-1.5, .6)), T0 + .1, 3.0, 17)
    camera(lambda t: dict(p=spline(t, [(T0, (-1.0, -3.3, .9)), (P['super2'] + .2, (-.35, -6.3, 1.75)), (P['consulte'], (.35, -5.9, 1.7))]), a=spline(t, [(T0, (0, .1, .75)), (P['super2'] + .2, (0, .3, 1.55)), (P['consulte'], (0, .3, 1.55))]), foco=(0, .25, 1.2), f=1.3, rol=chaves(t, [(T0, .06), (P['super2'], 0)])), f0, f1, 50)
def s10(f0, f1):
    """Compare: duas cotações lado a lado, as duas em aberto."""
    palco(TEMA['palco'], .16); ceu('studio_small_09', .22, 2.2); T0 = f0 / FPS
    luz((-3.2, -.5, 4), (0, -.2, 0), 1.6, 200, '#fff2e2', 2.4); luz((3.4, 1.8, 2.2), (0, 0, 0), 1, 150, '#ffbf66', 3); luz((0, 3, 3), (0, 0, 0), 3, 60, TEMA['luz'])
    W, H = .98, .98 * 2.028
    for i, (tx, x, y, rz, t0) in enumerate((('cupom-outra', -.60, .10, .09, T0 - .1), ('cupom-nossa', .60, -.02, -.06, P['condicoes'] - .15))):
        pap = folha(tx, W, H, f'{A}/tex/{tx}.png', lambda u, v, i=i: ((u - .5) * W, (v - .5) * H, .015 + .10 * abs(2 * v - 1) ** 3 + .03 * math.sin(4 * v + i) ** 2 + .02 * (2*u - 1) ** 2), None, None, 14, 50)
        anima(pap, lambda t, x=x, y=y, rz=rz, t0=t0, i=i: (lambda k: dict(loc=(x + (1.6 if i else -1.6) * (1 - k), y - 2.2 * (1 - k), .55 * (1 - k)), rot=(.35 * (1 - k), 0, rz + (.6 if i else -.6) * (1 - k))))(sai((t - t0) / .5, 4)), f0, f1)
    chuva(12, f0, f1, lambda r: (r.choice([-1, 1]) * r.uniform(1.15, 1.5), r.uniform(-1.5, 1.5)), 0, .1, 9)
    camera(lambda t: dict(p=spline(t, [(T0, (-.75, -2.0, 2.6)), (P['condicoes'], (-.25, -1.9, 3.6)), (P['compare'] - .15, (.02, -1.75, 4.95)), (P['esta'], (.05, -1.6, 5.15))]), a=spline(t, [(T0, (-.55, .05, 0)), (P['condicoes'], (-.2, .05, 0)), (P['compare'] - .15, (0, .2, 0)), (P['esta'], (0, .24, 0))]), f=1.2, rol=chaves(t, [(T0, .10), (P['compare'], 0)])), f0, f1, 46)
def s6(f0, f1):
    sala(f0, f1); T0 = P['esta'] - .12; pap = folha('receita', 1.5, 2.1, A + '/tex/receita.png', lambda u, v: ((u - .5) * 1.5, (v - .5) * 2.1, .012 + .05 * (2*u - 1) ** 2 * (.3 + v) + .02 * math.sin(3 * v)), None, None, 24, 40); pap.location = (0, .05, 0); pap.rotation_euler.z = .05
    ms = mats_caps(); b = blister(ms['verm'], ms['bran']); b.location = (-1.02, -.55, .01); b.rotation_euler.z = .35; c = frasco('capsulas', plastico_claro('ambar', '#C9580E', .10, .03, 1.1), mat('pead', '#F7F5F0', rough=.32, sss=.3, coat=.2), .3, .95, None, True); c.location = (-1.05, .95, 0)
    for i, (x, y, a) in enumerate([(.95, -.5, .4), (1.12, -.75, 1.9), (.86, -.95, 2.8)]): k = capsula(ms['verm'], ms['bran']); k.location = (x, y, .038); k.rotation_euler = (math.pi/2, 0, a)
    g = fone(f0, f1); TF = P['foto'] + .06
    anima(g, lambda t: dict(loc=(chaves(t, [(P['tire'] - .12, 1.5), ((P['tire'] + .3) - .02, .0, lambda x: sai(x, 4))]), chaves(t, [(P['tire'] - .12, -3.4), ((P['tire'] + .3) - .02, -.12, lambda x: sai(x, 4))]) + .01 * math.sin(3 * t), 1.55 - .02 * math.sin(2 * t)), rot=(chaves(t, [(P['tire'] - .12, .5), ((P['tire'] + .3), .13, lambda x: sai(x, 4))]), 0, chaves(t, [(P['tire'] - .12, -.7), ((P['tire'] + .3), .02, lambda x: sai(x, 4))]))), f0, f1)
    fl = luz((0, .1, 1.35), (0, .1, 0), .3, 0, '#ffffff'); anima_luz(fl, lambda t: 900 * math.exp(-(t - TF) * 11) if t >= TF else 0, f0, f1)
    camera(lambda t: dict(p=spline(t, [(T0, (.4, -1.7, 2.7)), (P['maos'], (.0, -.95, 4.6)), (P['e4'], (0, -.75, 4.35))]), a=spline(t, [(T0, (0, .5, 0)), (P['maos'], (0, .22, 0)), (P['e4'], (0, .16, .4))]), foco=spline(t, [(T0, (0, .4, 0)), (P['tire'], (0, .1, .1)), ((P['tire'] + .3), (0, 0, 1.5)), (P['e4'], (0, 0, 1.55))]), f=1.0, rol=chaves(t, [(T0, .12), (P['maos'], 0, mais)])), f0, f1, 44)
def s7(f0, f1):
    palco(TEMA['palco'], .15); ceu('studio_small_09', .16, 1.2); T0 = f0 / FPS; pai = vazio('pl'); pai.rotation_euler = (math.pi/2, 0, 0); L = logo(pai); pai.scale = (.25,) * 3
    k0 = lambda t: sai((t - T0) / .55, 4); anima(pai, lambda t: dict(loc=(0, .9, 2.79 + .012 * math.sin(1.6 * t)), rot=(math.pi/2, 0, mix(-.75, 0, k0(t)) + .03 * math.sin(1.1 * (t - T0)))), f0, f1)
    luz((-3.5, -3.2, 5.2), (0, .5, 1.6), 2, 270, '#fff3e4', 2.6); luz((3.8, .2, 3), (0, .6, 1.5), 1.1, 190, '#ffc165', 4); luz((0, 3.6, 5), (0, .8, 1), 3, 90, TEMA['luz'])
    fx = luz((0, -2.4, 2.6), (0, .9, 2.6), .12, 90, '#fff0cc', 2.6, spread=110); anima(fx, lambda t: dict(loc=(chaves(t, [(P['super3'] - .3, -2.6), (P['fim'] + .5, 2.8, lambda x: x)]), -1.6, 2.7)), f0, f1)
    a, b, c, d = produtos(); a.location = (-.62, .05, 0); a.rotation_euler.z = .12; b.location = (.68, .0, 0); b.rotation_euler.z = -.2; c.location = (.05, .30, 0); d.location = (.06, -.42, .42); d.rotation_euler = (math.radians(62), 0, -.1)
    chuva(34, f0, f1, lambda r: (r.uniform(-1.3, 1.3), r.uniform(-1.5, .7)), T0 - .3, 2.2, 21)
    camera(lambda t: dict(p=spline(t, [(T0, (-.55, -7.0, 2.2)), (T0 + .5, (-.1, -7.7, 2.0)), (FIM_, (.05, -7.35, 1.95))]), a=spline(t, [(T0, (0, .4, 1.86)), (T0 + .5, (0, .4, 1.76)), (FIM_, (0, .4, 1.77))]), foco=(0, .5, 1.8), f=1.2), f0, f1, 58)
CENAS = {k: v for k, v in globals().items() if k[0] == 's' and k[1:2].isdigit()}
if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('plano'); a.add_argument('--q'); a.add_argument('--de', type=int); a.add_argument('--ate', type=int); a.add_argument('--passo', type=int, default=1); a.add_argument('--pct', type=int, default=100); a.add_argument('--spp', type=int, default=48); a.add_argument('--saida', default=A + '/out/r'); a.add_argument('--salva'); z = a.parse_args()
    s = limpa(); f0, f1 = INI[z.plano], FIM[z.plano]; qs = [int(x) for x in z.q.split(',')] if z.q else range(f0 if z.de is None else max(f0, z.de), (f1 if z.ate is None else min(f1, z.ate)) + 1, z.passo)
    CENAS[z.plano](f0, f1); s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = 1080, 1920, z.pct; s.cycles.samples = z.spp; os.makedirs(z.saida, exist_ok=True); import time
    if z.salva: bpy.ops.wm.save_as_mainfile(filepath=z.salva)
    for f in qs:
        p = f'{z.saida}/{f:04d}.png'
        if os.path.exists(p): continue
        t = time.time(); s.frame_set(f); [h(f / FPS) for h in HOOKS]; s.render.filepath = p + '.tmp.png'; bpy.ops.render.render(write_still=True); os.rename(p + '.tmp.png', p); print(z.plano, f, f'{time.time() - t:.1f}s', flush=True)
