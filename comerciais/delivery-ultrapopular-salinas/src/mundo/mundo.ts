import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {DUR, HEIGHT, T, WHATSAPP, WIDTH} from '../config';
import {bal, kf, kv, pop, seg} from '../lib/tempo';
import {COR, ale, caixa, grupo, malha, mat, sombra, tela} from './base';
import {botao, celular, chave, etiqueta, gancho, medalha, papelLista, pino, pintaZap, porta, produto, sacola, seloZap, suporte, visto, type Msg, type Tex} from './pecas';

const PI = Math.PI;
/** Ganchos: medalha e chave. */
const MX = -12.1, KX = -7.6, HY = 4.2, HZ = -4.55;
export const M = {
  sai: T('só'), voa: T('ir'), bate: T('celular'), mundo: T('Na'), preco: T('consulta'), moto: T('entrega'), mesma: T('mesma'),
  lista: T('lista'), zap1: T('WhatsApp'), confere: T('confere'), valor: T('valor'), casa: T('receber'), conf: T('confirmar'), pedido: T('pedido'), end: T('endereço'),
  chame: T('Chame'), logo: T('Ultra', 2), zap2: T('WhatsApp', 2), aparece: T('aparece'), tela: T('tela'),
};

export const criarMundo = (canvas: HTMLCanvasElement, tex: Tex) => {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
  r.setPixelRatio(1); r.setSize(WIDTH, HEIGHT, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping; r.toneMappingExposure = 1;
  const cena = new THREE.Scene(); cena.background = new THREE.Color('#A60A12');
  const pm = new THREE.PMREMGenerator(r); cena.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; cena.environmentIntensity = 0.5;
  const cam = new THREE.PerspectiveCamera(30, WIDTH / HEIGHT, 1, 200);
  const sol = new THREE.DirectionalLight('#FFF8EE', 1.55); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 7; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.04;
  Object.assign(sol.shadow.camera, {left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 80}); cena.add(sol, sol.target, new THREE.HemisphereLight('#FFFFFF', '#FFEBD8', 0.75));

  // Casa: parede vermelha, rodapé, piso de madeira, porta, suporte com dois ganchos.
  const reboco = tela(1024, 1024, (c) => { c.fillStyle = '#B9060F'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 2600; i++) { c.fillStyle = ale(i) > 0.5 ? 'rgba(255,90,80,.016)' : 'rgba(90,0,0,.016)'; c.beginPath(); c.ellipse(ale(i, 1) * 1024, ale(i, 2) * 1024, 6 + ale(i, 3) * 36, 3 + ale(i, 4) * 12, ale(i, 5) * 3, 0, 7); c.fill(); } });
  const parede = mat('#fff', 0.85).clone(); parede.map = reboco;
  // A parede tem o vão da porta: três peças em volta dele.
  const pt = porta(); pt.g.scale.y = 0.9; pt.g.position.set(0, -9, -5.9); cena.add(pt.g); const vao = pt.W / 2 + 0.4, alto = -9 + (pt.H + 0.4) * 0.9;
  for (const [x0, x1, y0, y1] of [[-30, -vao, -9, 25], [vao, 30, -9, 25], [-vao, vao, alto, 25]]) {
    const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + (x0 + x1) / 2 + 30) / 34, (p.getY(i) + (y0 + y1) / 2 + 9) / 34);
    const o = malha(g, parede, (x0 + x1) / 2, (y0 + y1) / 2, -6); o.receiveShadow = true; cena.add(o);
  }
  for (const s of [-1, 1]) cena.add(sombra(caixa(25, 1.1, 0.3, 0.06, mat('#FFF7EC', 0.5), s * (vao + 0.4 + 12.5), -8.45, -5.85)));
  const tacos = tela(1024, 1024, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#C48A50', '#BA7F45', '#CB9259', '#B97C42'][i % 4]; c.fillRect(0, i * 128, 1024, 128); for (let k = 0; k < 16; k++) { c.strokeStyle = `rgba(95,52,18,${0.05 + ale(i, k) * 0.12})`; c.lineWidth = 2 + ale(k, i) * 3; c.beginPath(); const y = i * 128 + ale(i * 9 + k) * 128; c.moveTo(0, y); c.lineTo(1024, y + 8); c.stroke(); } c.fillStyle = 'rgba(60,30,8,.5)'; c.fillRect(0, i * 128, 1024, 4); c.fillRect((i * 370) % 1024, i * 128, 4, 128); } });
  tacos.wrapS = tacos.wrapT = THREE.RepeatWrapping; tacos.repeat.set(4, 2.4);
  const piso = malha(new THREE.PlaneGeometry(70, 42), new THREE.MeshStandardMaterial({map: tacos, roughness: 0.42}), 0, -9, 15); piso.rotation.x = -PI / 2; piso.receiveShadow = true; cena.add(piso);
  const tapete = sombra(caixa(7, 0.22, 3.4, 0.1, mat('#5A3420', 0.95), 0, -8.9, -2.6)); cena.add(tapete);
  const rack = suporte(); rack.position.set(-11.3, 4.9, -5.6); sombra(rack); cena.add(rack);
  for (const x of [MX, KX]) { const g = gancho(); g.position.set(x, HY, HZ - 0.12); cena.add(g); }

  // Estúdio da loja: duas metades amarelas que correm como portas.
  const metades = [-1, 1].map((s) => {
    const g = grupo(malha(new THREE.BoxGeometry(18, 46, 0.6), mat(COR.yellow, 0.7), s * 9, 0, -3.3), malha(new THREE.BoxGeometry(18, 30, 12), mat('#FFC21A', 0.6), s * 9, -21, 3), malha(new THREE.BoxGeometry(18, 0.5, 0.16), mat(COR.red, 0.4), s * 9, -6.7, 9.06));
    sombra(g); cena.add(g); return g;
  });
  const sol2 = malha(new THREE.CircleGeometry(6.6, 96), new THREE.MeshBasicMaterial({color: '#FFE169', toneMapped: false}), 0, -0.6, -2.95); cena.add(sol2);

  const ch = chave(); cena.add(ch);
  const cel = celular(tex); cena.add(cel.g);
  const med = medalha(tex); cena.add(med);
  const corrente = grupo(...Array.from({length: 26}, (_, i) => { const o = malha(new THREE.TorusGeometry(0.3, 0.085, 10, 24), mat('#DDE1E6', 0.16, 1), 0, 0.3 + i * 0.47, 0); o.rotation.y = i % 2 ? PI / 2 : 0; o.scale.y = 1.25; return o; })); med.add(corrente);
  const PR = [{n: 'xampu', a: 5.2, x: -3.75, y: -5.6, t: M.preco}, {n: 'curativo', a: 3.1, x: 4.0, y: -0.2, t: M.preco + 0.33}, {n: 'hidratante', a: 5.2, x: 3.75, y: -5.6, t: T('preços')}, {n: 'dental', a: 5, x: 0, y: 0, t: 99}] as const;
  const precoTxt = (c: CanvasRenderingContext2D, W: number, H: number) => { c.fillStyle = COR.red; c.textAlign = 'center'; c.font = '900 italic 190px Montserrat'; c.fillText('R$ ?', W / 2 - 8, H * 0.74); };
  const prods = PR.map((p) => { const o = produto(tex, p.n, p.a), e = etiqueta(2.5, 1.75, precoTxt, '#FFFFFF', 0.9), g = grupo(o, e); e.position.set(0, p.a * (p.n === 'curativo' ? 0.32 : 0.62), 0.5); cena.add(g); return {p, g, e, o}; });
  const moto = grupo(); { const im = tex.moto.image as HTMLImageElement, a = 6.6, o = malha(new THREE.PlaneGeometry((a * im.width) / im.height, a), new THREE.MeshBasicMaterial({map: tex.moto, alphaTest: 0.4, alphaToCoverage: true, toneMapped: false}), 0, a / 2, 0); o.castShadow = true; o.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tex.moto, alphaTest: 0.4}); moto.add(o); cena.add(moto); }
  const itens = ['Xampu', 'Creme dental', 'Hidratante', 'Curativo'];
  const papel = papelLista(itens); cena.add(papel);
  const selo = seloZap(); cena.add(selo);
  const linha = (['xampu', 'dental', 'hidratante', 'curativo'] as const).map((n, i) => { const o = produto(tex, n, [4.7, 4.5, 4.7, 2.7][i]); cena.add(o); const v = visto(); cena.add(v); return {o, v, x: [-3.85, -1.45, 1, 3.55][i], t: 11.78 + i * 0.13, k: M.confere + i * 0.2, alt: [4.7, 4.5, 4.7, 2.7][i]}; });
  const valor = etiqueta(6.4, 6.6, (c, W, H) => {
    c.textAlign = 'center'; c.fillStyle = COR.redDeep; c.font = '800 46px Montserrat'; c.fillText('Valor da sua lista', W / 2, H * 0.36);
    c.fillStyle = COR.red; c.font = '900 italic 250px Montserrat'; c.fillText('R$', W / 2 - 12, H * 0.75);
    c.fillStyle = COR.red; c.beginPath(); c.roundRect(60, H * 0.84, W - 120, 12, 6); c.fill();
  }, '#FFFFFF', 9); cena.add(valor);
  const bt = botao(); cena.add(bt.g); const ok = visto(); cena.add(ok);
  const pin = pino(); cena.add(pin); const sac = sacola(tex); cena.add(sac);
  const luzPorta = new THREE.PointLight('#FFF3C8', 0, 30, 1.2); luzPorta.position.set(0, -3, -8); cena.add(luzPorta);
  // Plaquinha do número, presa à medalha por duas correntes.
  const plaquinha = etiquetaNumero(); cena.add(plaquinha);

  const vis = (o: THREE.Object3D, v: boolean) => { o.visible = v; return v; };
  const olho = new THREE.Vector3();
  const atualizar = (t: number) => {
    // câmera
    const p = kv(t, [[0, [-6.4, 2.9, 20.4]], [M.sai, [-7.4, 2.7, 19.3], 'cruise'], [M.voa + 0.55, [-1.8, 1.7, 28], 'softInOut'], [M.bate, [-1.5, 1.5, 30], 'cruise'], [M.bate + 0.75, [-3.3, 0.5, 36.5], 'whip'], [M.mundo - 0.3, [-3, 0.4, 37], 'cruise'], [M.mundo, [0, 0, 39], 'softInOut'],
      [M.preco - 0.3, [0, 0, 37.6], 'cruise'], [M.preco + 0.2, [0.7, 0.3, 39]], [M.moto + 0.3, [-0.7, 0.2, 38.4], 'cruise'], [M.mesma + 0.35, [0, 1.6, 27.4], 'whip'], [9.45, [0, 1.5, 26.4], 'cruise'], [9.95, [-0.8, 0.2, 39.5], 'softInOut'], [11.5, [0.6, 0.1, 38.6], 'cruise'],
      [11.95, [0, -0.6, 38.6]], [14.35, [0.5, -0.4, 37.2], 'cruise'], [M.casa + 0.55, [0, -1.2, 36.5], 'softInOut'], [18.34, [0, -1.6, 34], 'cruise'], [19.0, [-11.75, 0.5, 34.2], 'softInOut'], [DUR, [-11.75, 0.45, 32.9], 'cruise']]);
    const l = kv(t, [[0, [KX + 0.1, 2.6, HZ]], [M.sai, [KX, 2.6, HZ], 'cruise'], [M.voa + 0.55, [-1.4, 1.6, -2], 'softInOut'], [M.bate, [-1.2, 1.5, -2]], [M.bate + 0.75, [-3.3, 0.5, -2], 'whip'], [M.mundo - 0.3, [-3, 0.4, -2], 'cruise'], [M.mundo, [0, 0, 0], 'softInOut'],
      [M.moto + 0.3, [0, 0, 0]], [M.mesma + 0.35, [0, 1.75, 0], 'whip'], [9.45, [0, 1.75, 0]], [9.95, [0, 0, 0], 'softInOut'], [11.5, [0, 0, 0]], [11.95, [0, -0.4, 0]], [14.35, [0, -0.4, 0]], [M.casa + 0.55, [0, -2, -6], 'softInOut'], [18.34, [0, -2.1, -6], 'cruise'], [19.0, [-11.75, 0.5, HZ], 'softInOut'], [DUR, [-11.75, 0.45, HZ], 'cruise']]);
    const tr = bal(t, M.bate, 0.35, 34, 9) + bal(t, M.valor, 0.12, 34, 9) + bal(t, M.logo, 0.2, 34, 9);
    cam.position.set(p[0] + tr, p[1] + tr * 0.7, p[2]); olho.set(l[0] + tr, l[1] + tr * 0.7, l[2]); cam.lookAt(olho);
    sol.position.set(l[0] - 9, 15, 26); sol.target.position.set(l[0], -1, -2); sol.target.updateMatrixWorld();

    // metades amarelas: fecham escondidas atrás da medalha, abrem em "receber"
    const ab = t < M.mundo + 0.14 ? 19 : seg(t, M.casa - 0.5, M.casa + 0.06, 0, 19, 'glide');
    metades.forEach((m, i) => { m.position.x = (i ? 1 : -1) * ab; m.visible = ab < 18.9; }); vis(sol2, ab < 0.05); sol2.scale.setScalar(1 + 0.03 * Math.sin(t * 2.2));

    // chave: no gancho, sai, é rebatida pelo celular e volta para o gancho
    const volta = M.bate + 0.62;
    const kp = kv(t, [[M.sai, [KX, HY, HZ]], [M.sai + 0.3, [KX + 0.3, HY + 0.9, -2.4], 'softLand'], [M.voa + 0.55, [-2.6, 1.6, 0], 'softInOut'], [M.bate, [-1.7, 1.5, 0.6], 'cruise'], [M.bate + 0.3, [-5.2, 3.6, -1.5], 'glide'], [volta, [KX, HY, HZ], 'gentleIn']]);
    ch.position.set(kp[0], kp[1], kp[2]);
    const noGancho = t < M.sai ? bal(t, -0.32, 0.55, 5.4, 1.1) + bal(t, M.sai - 0.4, 0.2, 9, 2.4) : bal(t, volta, 0.75, 6.4, 0.9);
    ch.rotation.z = noGancho + kf(t, [[M.sai, 0], [M.voa + 0.55, 1.3, 'softInOut'], [M.bate, 1.42, 'cruise'], [M.bate + 0.32, -1.3, 'glide'], [volta, 0, 'gentleIn']]) + (t > M.voa && t < M.bate ? 0.06 * Math.sin(t * 21) : 0);
    ch.rotation.y = kf(t, [[0, -0.35], [M.sai, 0.15, 'cruise'], [M.voa + 0.5, 0.5], [volta, 0]]) + (t > volta ? 0.22 * Math.sin((t - volta) * 2.1) * Math.exp(-(t - volta) * 0.05) : 0);
    vis(ch, t < M.mundo + 0.14 || t > 17.9);

    // celular
    if (vis(cel.g, (t > 2.35 && t < M.mundo + 0.14) || (t > 5.6 && t < M.casa - 0.3))) {
      const q = kv(t, [[2.36, [9, -15, 7, 0.3, -1.1, 1, 0.8]], [M.bate, [6.2, -0.4, 2, 0, -0.5, 0.2, 0.8], 'gentleIn'], [M.bate + 0.5, [-1.6, -1.5, 2, -0.04, -0.22, -0.03, 0.8], 'softLand'], [M.mundo - 0.2, [-1.5, -1.45, 2, -0.04, 0.05, 0, 0.8], 'cruise'], [M.mundo + 0.13, [0, -1.4, 2, -0.04, 0.12, 0, 0.8], 'cruise'], [M.mundo + 0.14, [0, -17, 1, -0.5, 0.9, 0, 0.78]], [5.62, [0, -17, 1, -0.5, 0.9, 0, 0.78]],
        [M.preco + 0.05, [0, -1.5, 1, -0.03, 0.2, 0, 0.78], 'snapSettle'], [M.moto + 0.3, [0, -1.5, 1, -0.03, -0.12, 0, 0.78], 'cruise'], [M.mesma + 0.35, [0, -1.9, 1, 0, 0, 0, 0.78], 'softLand'], [9.45, [0, -1.9, 1, 0, 0.05, 0, 0.78], 'cruise'], [9.95, [0, -1.6, 0, 0, 0.18, 0, 0.78]], [11.45, [0, -1.6, 0, 0, -0.14, 0, 0.78], 'cruise'],
        [11.9, [0, 0.55, -1, -0.03, 0.06, 0, 0.6], 'softLand'], [14.05, [0, 0.55, -1, -0.03, -0.1, 0, 0.6], 'cruise'], [M.casa - 0.4, [0, -20, 2, 0.5, -0.4, 0.2, 0.6], 'accelExit']]);
      const s = q[6]; cel.g.position.set(q[0], q[1], q[2]); cel.g.rotation.set(q[3], q[4], q[5] + bal(t, M.bate, 0.12, 15, 5)); cel.g.scale.setScalar(s * (1 + bal(t, M.zap1 + 0.1, 0.05, 20, 8)));
      const msgs: Msg[] = [{eu: true, txt: 'Oi! Quais os preços?', k: pop(t, M.preco + 0.1)}, {eu: true, txt: 'E vocês entregam?', k: pop(t, M.moto - 0.05)}, {eu: false, txt: 'Sim! Combinamos tudo por aqui.', k: pop(t, M.mesma + 0.12)}, {eu: true, txt: '', lista: itens, k: pop(t, M.zap1 + 0.1)}, {eu: false, txt: 'Tudo conferido! Segue o valor:', k: pop(t, M.valor - 0.55)}];
      cel.pinta(msgs, seg(t, M.zap1, M.zap1 + 0.35, 0, 300) + seg(t, M.valor - 0.6, M.valor - 0.3, 0, 260));
    }

    // medalha: tapa a tela, recua, sobe; no fim cai no gancho
    const f1 = t > M.mundo - 0.12 && t < 6.05, f2 = t > 18.5;
    if (vis(med, f1 || f2)) {
      if (f1) {
        const q = kv(t, [[M.mundo - 0.12, [-6, 3.5, 24, -0.5]], [M.mundo + 0.1, [0, 0.1, 29.2, 0], 'glide'], [M.mundo + 0.18, [0, 0, 29.2, 0]], [M.mundo + 0.62, [0, -0.7, 3, 0], 'softLand'], [T('você') - 0.18, [0, -0.6, 4.4, 0], 'cruise'], [T('você') + 0.18, [0, 22, 5, 0], 'accelExit']]);
        const s = 1.28; med.scale.setScalar(s); med.position.set(q[0], q[1] + 4.6 * s, q[2]); med.rotation.set(0, kf(t, [[M.mundo + 0.2, 0], [M.mundo + 0.62, -PI * 2 + 0.25, 'softLand'], [T('você'), -PI * 2 - 0.2, 'cruise']]), q[3] + bal(t, M.mundo + 0.45, 0.09, 6, 1.6));
      } else {
        const y = kf(t, [[18.5, 24], [M.logo, HY, 'gentleIn'], [M.logo + 0.1, HY + 0.35, 'glide'], [M.logo + 0.2, HY, 'gentleIn']]);
        med.scale.setScalar(0.88); med.position.set(MX, y, HZ + 0.25); med.rotation.set(0, bal(t, M.logo, 0.5, 4.5, 0.8), bal(t, M.logo, 0.16, 5.6, 0.75));
      }
      corrente.visible = f1 || t < M.logo;
    }

    // produtos com etiqueta "R$ ?"
    prods.forEach(({p, g, e}, i) => {
      if (!vis(g, t > p.t - 0.02 && t < M.moto + 0.12)) return;
      const k = pop(t, p.t), v = seg(t, M.moto - 0.32 + i * 0.05, M.moto - 0.02 + i * 0.05, 0, 1, 'gentleIn'), s = Math.max(0.001, k * (1 - 0.86 * v)), bx = motoX(t) - 3.1;
      g.position.set(p.x * (0.4 + 0.6 * k) * (1 - v) + bx * v, (p.y + 0.18 * Math.sin(t * 3 + i * 2)) * (1 - v) + (-2.6 + 3.4 * Math.sin(v * PI) * 0.5) * v, 3.6 + 2 * v); g.scale.setScalar(s); g.rotation.z = 0.07 * Math.sin(t * 2.4 + i * 1.7) - v * 1.4; e.rotation.z = bal(t, p.t + 0.08, 0.6, 9, 2.2) - 0.05;
    });
    if (vis(moto, t > 7.1 && t < 8.75)) { const x = motoX(t); moto.position.set(x, -6 + 0.05 * Math.sin(t * 60), 6.2); moto.rotation.z = kf(t, [[7.7, -0.0], [7.85, -0.07, 'glide'], [8.05, 0], [8.2, 0.09, 'glide'], [8.6, 0.04]]); }

    // lista de papel vira mensagem
    if (vis(papel, t > 9.5 && t < M.zap1 + 0.16)) {
      const q = kv(t, [[9.55, [2, 17, 8, 0.6, 1]], [10.05, [0, -1.3, 8, -0.05, 1], 'softLand'], [T('pelo'), [0, -1.1, 8, 0.03, 1], 'cruise'], [M.zap1 + 0.15, [1, 0.1, 1.2, 0, 0.12], 'gentleIn']]);
      papel.position.set(q[0], q[1], q[2]); papel.rotation.set(bal(t, 9.9, 0.3, 9, 3), bal(t, 9.8, 0.3, 7, 2.4), q[3] + bal(t, M.lista, 0.05, 16, 5)); papel.scale.setScalar(q[4]);
    }
    if (vis(selo, t > M.zap1 && t < 11.85)) { selo.position.set(3.35, 0.6 + 0.1 * Math.sin(t * 4), 2.2); selo.scale.setScalar(Math.max(0.001, pop(t, M.zap1) * 1.25 * seg(t, 11.55, 11.8, 1, 0, 'accelExit'))); selo.rotation.set(0, seg(t, M.zap1, M.zap1 + 0.6, -2.4, -0.15), 0.1); }

    // conferência
    linha.forEach(({o, v, x, t: ti, k, alt}, i) => {
      const some = seg(t, M.casa - 0.72 + i * 0.03, M.casa - 0.5 + i * 0.03, 0, 16, 'accelExit');
      if (vis(o, t > ti - 0.3 && t < M.casa)) { o.position.set(x, kf(t, [[ti - 0.3, 9], [ti, -6, 'gentleIn'], [ti + 0.09, -5.6, 'glide'], [ti + 0.18, -6, 'gentleIn']]) - some, 4 + (i % 2) * 0.4); const a = bal(t, k, 0.16, 18, 7); o.scale.set(1 - a, 1 + a, 1); }
      if (vis(v, t > k && t < M.casa)) { v.position.set(x + 0.55, -6 + alt - 0.1 - some, 5.2); v.scale.setScalar(Math.max(0.001, 0.82 * pop(t, k))); v.rotation.y = seg(t, k, k + 0.4, -1.8, 0); }
    });
    if (vis(valor, t > M.valor - 0.3 && t < M.casa + 0.1)) { valor.position.set(0, kf(t, [[M.valor - 0.28, 16], [M.valor, 2.3, 'gentleIn'], [M.valor + 0.1, 3, 'glide'], [M.valor + 0.2, 2.3, 'gentleIn'], [M.casa - 0.64, 2.3], [M.casa - 0.36, 18, 'accelExit']]), 8.4); valor.rotation.set(0, bal(t, M.valor, 0.5, 7, 1.6), 0.03 + bal(t, M.valor, 0.12, 6, 1.2)); }

    // porta, botão, endereço, sacola
    if (vis(bt.g, t > 15.4 && t < 17.4)) {
      const y = kf(t, [[15.45, -17], [T('é') + 0.06, -4.4, 'snapSettle'], [17.0, -4.3, 'cruise'], [17.3, -17, 'accelExit']]), ap = kf(t, [[M.pedido - 0.02, 0], [M.pedido + 0.06, 1, 'glide'], [M.pedido + 0.24, 0.35, 'softLand']]);
      bt.g.position.set(0, y, 7); bt.tampa.position.z = 0.15 - 0.55 * ap; bt.g.rotation.set(-0.14, 0.1 * Math.sin(t * 1.8), 0.02); bt.g.scale.setScalar(0.8 * (1 + 0.02 * Math.sin(t * 9) * (t < M.pedido ? 1 : 0)));
    }
    if (vis(ok, t > M.pedido + 0.06 && t < 17.4)) { ok.position.set(3.0, bt.g.position.y + 1.9, 8.4); ok.scale.setScalar(Math.max(0.001, 1.2 * pop(t, M.pedido + 0.06))); ok.rotation.y = seg(t, M.pedido + 0.06, M.pedido + 0.5, -2, 0); }
    if (vis(pin, t > 17.3)) { const py = kf(t, [[17.35, 14], [M.end, -9, 'gentleIn'], [M.end + 0.13, -8.1, 'glide'], [M.end + 0.26, -9, 'gentleIn']]); pin.position.set(3.1, py + 0.35, -1.4); const a = bal(t, M.end, 0.2, 20, 7); pin.scale.set(1.05 * (1 + a), 1.05 * (1 - a), 1.05 * (1 + a)); pin.rotation.y = seg(t, 17.35, M.end + 0.3, -4, -0.25); }
    const po = seg(t, M.end + 0.12, M.end + 0.55, 0, 1, 'softLand'); pt.folha.rotation.y = -1.75 * po - bal(t, M.end + 0.5, 0.06, 9, 3) - Math.abs(bal(t, T('casa'), 0.13, 11, 4)); luzPorta.intensity = 45 * po;
    if (vis(sac, t > M.end + 0.1)) { const k = pop(t, M.end + 0.16, 0.4); sac.position.set(-0.2, -8.8, kf(t, [[M.end + 0.12, -7.6], [M.end + 0.42, -2.3, 'softLand']])); sac.scale.set(1.06 * (2 - k) * Math.min(1, k * 2), 1.06 * Math.max(0.01, k), 1.06); }

    // plaquinha do número
    if (vis(plaquinha, t > M.zap2 - 0.3)) {
      const y = kf(t, [[M.zap2 - 0.28, -16], [M.zap2 + 0.02, -2.7, 'softLand']]); plaquinha.position.set(MX, y, HZ + 0.9); plaquinha.rotation.set(0, 0.05 * Math.sin(t * 1.6), bal(t, M.zap2, 0.09, 6.2, 1) + 0.008 * Math.sin(t * 2)); plaquinha.scale.setScalar(1 + bal(t, M.aparece, 0.07, 17, 6) + bal(t, M.tela, 0.07, 17, 6));
    }
    r.render(cena, cam);
  };
  return {atualizar, destruir: () => { pm.dispose(); r.dispose(); r.forceContextLoss(); }};
};
const motoX = (t: number) => kf(t, [[7.15, -13], [M.moto, 0.2, 'whip'], [8.12, 0.6, 'cruise'], [8.62, 16, 'accelExit']]);

/** Placa pendurada com o WhatsApp. Origem na borda de cima. */
const etiquetaNumero = () => {
  const W = 9.6, H = 2.5;
  const t = tela(1920, 500, (c) => {
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 1920, 500); c.fillStyle = '#25C15F'; c.beginPath(); c.roundRect(60, 70, 360, 360, 96); c.fill(); pintaZap(c, 110, 120, 260);
    c.fillStyle = COR.red; c.textBaseline = 'middle';
    if (WHATSAPP) { let f = 210; do { c.font = `900 ${f}px Montserrat`; f -= 4; } while (c.measureText(WHATSAPP).width > 1380); c.fillText(WHATSAPP, 470, 262); }
    else { c.setLineDash([34, 22]); c.strokeStyle = '#D3101A'; c.lineWidth = 8; c.beginPath(); c.roundRect(470, 80, 1390, 340, 40); c.stroke(); c.font = '800 118px Montserrat'; c.textAlign = 'center'; c.fillText('Número da loja aqui', 1165, 258); }
  });
  const f = malha(new THREE.PlaneGeometry(W - 0.5, (W - 0.5) * (500 / 1920)), new THREE.MeshBasicMaterial({map: t, toneMapped: false}), 0, -H / 2, 0.26); f.userData.semSombra = true;
  const g = grupo(caixa(W, H, 0.5, 0.22, mat('#FFFFFF', 0.4), 0, -H / 2, 0), f);
  for (const x of [-1.15, 1.15]) for (let i = 0; i < 2; i++) { const o = malha(new THREE.TorusGeometry(0.2, 0.06, 10, 22), mat('#DDE1E6', 0.16, 1), x * (1 - i * 0.02), 0.16 + i * 0.31, -0.3); o.rotation.y = i % 2 ? PI / 2 : 0; o.scale.y = 1.2; g.add(o); }
  return sombra(g);
};
