// Objetos 3D da peça (render offline, fundo transparente).
// Luz padrão da peça: key quente de cima-esquerda (az -35°, el 50°), fill suave da direita,
// rim frio de trás-direita; sombra cai para baixo e para a direita.
import * as THREE from 'three';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const D2R = Math.PI / 180;
const COR = {
  wa: '#25D366', waEsc: '#1DA851', red: '#D73743', gray: '#353536', paper: '#F5F2EF', white: '#FFFFFF', yellow: '#FFC928',
};
// path oficial do ícone (o mesmo de WaGlyph em src/marca.tsx)
const WA_D = 'M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.95 12.95 0 0 0 16.04 29C23.2 29 29.04 23.18 29.04 16S23.2 3 16.04 3Zm0 23.78c-1.97 0-3.9-.53-5.58-1.53l-.4-.24-3.97 1.04 1.06-3.86-.26-.4A10.74 10.74 0 0 1 5.24 16c0-5.95 4.85-10.79 10.8-10.79S26.83 10.05 26.83 16s-4.84 10.78-10.79 10.78Zm5.92-8.07c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.27-.19.22-.38.25-.7.08-.33-.16-1.38-.51-2.62-1.62-.97-.86-1.62-1.93-1.81-2.26-.19-.33-.02-.5.14-.67.15-.15.33-.38.49-.57.16-.19.22-.33.33-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.76-1-2.41-.26-.63-.53-.55-.73-.56h-.62c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.71s1.17 3.15 1.33 3.36c.16.22 2.3 3.5 5.57 4.91.78.34 1.39.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38Z';
const CRUZ_D = 'M34 4 H66 V34 H96 V66 H66 V96 H34 V66 H4 V34 H34 Z';

/* ---------------- materiais ---------------- */
// Materiais "soft-gloss" de produto (DIRECAO-3D.md §4): roughness 0,25–0,35; clearcoat 0,3 só no ícone herói.
const phys = (o) => new THREE.MeshPhysicalMaterial({metalness: 0, ...o});
const mat = {
  waVerde: (cc = 0) => phys({color: COR.wa, roughness: 0.3, clearcoat: cc, clearcoatRoughness: 0.12}),
  branco: (cc = 0) => phys({color: '#F7F7F5', roughness: 0.3, clearcoat: cc, clearcoatRoughness: 0.12}),
  vermelho: () => phys({color: COR.red, roughness: 0.28}),
  perola: () => phys({color: '#F7F7F5', roughness: 0.25, sheen: 0.4, sheenColor: '#FFFFFF', sheenRoughness: 0.5}),
  cinzaPonto: () => phys({color: '#9EA3A8', roughness: 0.32}),
  grafite: () => new THREE.MeshPhysicalMaterial({color: '#5A5D63', metalness: 0.9, roughness: 0.38}), // alumínio acetinado, não cromo
  vidroPreto: () => phys({color: '#060607', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03}),
};

/* ---------------- geometria ---------------- */
function shapesFromSvg(d, {flipY = true, cx = 0, cy = 0, scale = 1} = {}) {
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const out = [];
  for (const p of data.paths) {
    for (const s of SVGLoader.createShapes(p)) {
      const conv = (pts) => pts.map((v) => new THREE.Vector2((v.x - cx) * scale, (flipY ? -(v.y - cy) : v.y - cy) * scale));
      const sp = s.extractPoints(48);
      const ns = new THREE.Shape(conv(sp.shape));
      for (const h of sp.holes) ns.holes.push(new THREE.Path(conv(h)));
      out.push(ns);
    }
  }
  return out;
}
const shapeArea = (s) => Math.abs(THREE.ShapeUtils.area(s.getPoints()));

function extrude(shapes, {depth, bt, bs, seg = 10, curveSeg = 24, crease = 32}) {
  let g = new THREE.ExtrudeGeometry(shapes, {depth, bevelEnabled: true, bevelThickness: bt, bevelSize: bs, bevelSegments: seg, curveSegments: curveSeg, steps: 1});
  g = toCreasedNormals(g, crease * D2R);
  return g;
}

function roundRectShape(w, h, r, cx = 0, cy = 0) {
  const s = new THREE.Shape();
  const x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0); s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x1, y1 - r); s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + r, y1); s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0 + r); s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

const shadowy = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

/* ---------------- objetos ---------------- */
// WhatsApp: aro branco (o balão do logo), miolo verde rebaixado, fone branco em relevo. Frente e verso.
function buildWa() {
  const g = new THREE.Group();
  const shapes = shapesFromSvg(WA_D, {cx: 16.04, cy: 16});
  shapes.sort((a, b) => shapeArea(b) - shapeArea(a));
  // shapes[0] = aro (com furo), shapes[1] = fone
  const aro = shapes[0], fone = shapes[1];
  const miolo = new THREE.Shape(aro.holes[0].getPoints().slice().reverse());
  const contorno = new THREE.Shape(aro.getPoints());
  void contorno;
  const ring = new THREE.Mesh(extrude([aro], {depth: 3.4, bt: 1.0, bs: 0.36, seg: 14}), mat.branco(0.3));
  ring.position.z = -1.7;
  g.add(shadowy(ring));
  const verde = new THREE.Mesh(extrude([miolo], {depth: 3.2, bt: 0.45, bs: 0.2, seg: 10}), mat.waVerde(0.3));
  verde.position.z = -1.6; // frente em +2.05, verso em -2.05 (aro vai a ±2.7)
  g.add(shadowy(verde));
  const foneGeo = extrude([fone], {depth: 0.35, bt: 0.42, bs: 0.2, seg: 10, crease: 40});
  const f1 = new THREE.Mesh(foneGeo, mat.branco(0.3));
  f1.position.z = 2.0; // topo ~ +2.77
  g.add(shadowy(f1));
  const f2 = new THREE.Mesh(foneGeo, mat.branco(0.3));
  f2.scale.z = -1; f2.position.z = -2.0;
  g.add(shadowy(f2));
  return g;
}

// Pin de localização: corpo vermelho almofadado + pérola branca embutida.
function buildPin() {
  const g = new THREE.Group();
  const d = 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Z';
  const shapes = shapesFromSvg(d, {cx: 12, cy: 11});
  const body = new THREE.Mesh(extrude(shapes, {depth: 1.6, bt: 1.55, bs: 1.05, seg: 18, crease: 50}), mat.vermelho());
  body.position.z = -0.8;
  g.add(shadowy(body));
  const pg = new THREE.SphereGeometry(2.55, 96, 64);
  for (const z of [1, -1]) {
    const p = new THREE.Mesh(pg, mat.perola());
    p.scale.set(1, 1, 0.5);
    p.position.set(0, 2, z * 2.05);
    g.add(shadowy(p));
  }
  return g;
}

function bubbleShape(w, h, r) {
  const s = new THREE.Shape();
  const x0 = -w / 2, y0 = -h / 2, x1 = w / 2, y1 = h / 2;
  s.moveTo(x0 + w * 0.36, y0);
  s.lineTo(x1 - r, y0); s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x1, y1 - r); s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + r, y1); s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0 + h * 0.34);
  // rabicho embaixo-esquerda
  s.quadraticCurveTo(x0 + w * 0.0, y0 - h * 0.02, x0 - w * 0.07, y0 - h * 0.2);
  s.quadraticCurveTo(x0 + w * 0.17, y0 - h * 0.14, x0 + w * 0.36, y0);
  return s;
}

function tick(pts, rad, m) {
  const g = new THREE.Group();
  const v = pts.map((p) => new THREE.Vector3(p[0], p[1], 0));
  for (let i = 0; i < v.length - 1; i++) {
    const a = v[i], b = v[i + 1];
    const len = a.distanceTo(b);
    const cap = new THREE.Mesh(new THREE.CapsuleGeometry(rad, len, 16, 48), m);
    cap.position.copy(a.clone().add(b).multiplyScalar(0.5));
    cap.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
    cap.scale.z = 0.75;
    g.add(shadowy(cap));
  }
  return g;
}

// Balões de conversa: 'digitando' (branco, três pontos), 'check' (verde, ✓✓ branco), 'wa' (branco, ícone verde)
function buildBolha(tipo) {
  const g = new THREE.Group();
  const w = 1.7, h = 1.18;
  const corpoMat = tipo === 'check' ? mat.waVerde() : mat.branco();
  const corpo = new THREE.Mesh(extrude([bubbleShape(w, h, 0.4)], {depth: 0.12, bt: 0.2, bs: 0.13, seg: 16, curveSeg: 32, crease: 45}), corpoMat);
  corpo.position.z = -0.06;
  g.add(shadowy(corpo));
  const zf = 0.06 + 0.2; // face frontal
  if (tipo === 'digitando') {
    const sg = new THREE.SphereGeometry(0.135, 64, 48);
    const m = mat.cinzaPonto();
    [-0.4, 0, 0.4].forEach((x, i) => {
      const s = new THREE.Mesh(sg, i === 1 ? mat.cinzaPonto() : m);
      s.scale.z = 0.55; s.position.set(x, 0.02, zf - 0.02);
      if (i === 1) s.material.color.set('#7E8389');
      g.add(shadowy(s));
    });
  } else if (tipo === 'check') {
    const m = mat.branco();
    const t1 = tick([[-0.5, 0.0], [-0.3, -0.21], [0.12, 0.25]], 0.072, m);
    const t2 = tick([[-0.08, -0.19], [0.36, 0.25]], 0.072, m);
    for (const t of [t1, t2]) { t.position.set(0.06, 0.0, zf); g.add(t); }
  } else if (tipo === 'wa') {
    const shapes = shapesFromSvg(WA_D, {cx: 16.04, cy: 16, scale: 0.75 / 26});
    const geo = extrude(shapes, {depth: 0.02, bt: 0.03, bs: 0.012, seg: 6, crease: 40});
    const m = new THREE.Mesh(geo, mat.waVerde());
    m.position.set(0, 0.0, zf - 0.02);
    g.add(shadowy(m));
  }
  return g;
}

/* ---------------- celular ---------------- */
const PH = {w: 0.74, h: 1.52, r: 0.125, esp: 0.085, bezel: 0.026};
PH.sw = PH.w - PH.bezel * 2; PH.sh = PH.h - PH.bezel * 2; PH.sr = PH.r - PH.bezel * 0.8;

async function telaContato() {
  const W = 1000, H = Math.round(W * PH.sh / PH.sw);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const F = (w, s) => `${w} ${s}px Rubik`;
  // fundo
  x.fillStyle = '#F6F3F0'; x.fillRect(0, 0, W, H);
  const hdr = 880;
  const gr = x.createLinearGradient(0, 0, 0, hdr);
  gr.addColorStop(0, '#E04450'); gr.addColorStop(1, '#C92F3B');
  x.fillStyle = gr; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, hdr - 60); x.quadraticCurveTo(W / 2, hdr + 50, 0, hdr - 60); x.closePath(); x.fill();
  // barra de status
  x.fillStyle = '#fff'; x.font = F(700, 44); x.textBaseline = 'middle'; x.fillText('9:41', 80, 84);
  x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 4; x.beginPath(); x.roundRect(W - 160, 66, 74, 36, 10); x.stroke();
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(W - 154, 72, 52, 24, 6); x.fill(); x.fillRect(W - 82, 76, 6, 16);
  for (let i = 0; i < 4; i++) { x.globalAlpha = i < 3 ? 1 : 0.4; x.beginPath(); x.roundRect(W - 280 + i * 22, 98 - (i + 1) * 9, 14, (i + 1) * 9, 3); x.fill(); }
  x.globalAlpha = 1;
  // avatar
  const ay = 420, ar = 175;
  x.save(); x.shadowColor = 'rgba(80,0,10,0.35)'; x.shadowBlur = 40; x.shadowOffsetY = 16;
  x.fillStyle = '#fff'; x.beginPath(); x.arc(W / 2, ay, ar, 0, Math.PI * 2); x.fill(); x.restore();
  x.save(); x.translate(W / 2 - 105, ay - 100); x.scale(2.1, 2.0); x.transform(1, 0, Math.tan(-12 * D2R), 1, 10, 0);
  const cz = new Path2D(CRUZ_D); x.fillStyle = COR.red; x.strokeStyle = COR.red; x.lineWidth = 7; x.lineJoin = 'round'; x.fill(cz); x.stroke(cz); x.restore();
  // nome
  x.textAlign = 'center'; x.fillStyle = '#fff';
  x.font = F(900, 96); x.fillText('Masterfarma', W / 2, 690);
  x.font = F(500, 52); x.globalAlpha = 0.9; x.fillText('Jardim Alegre · Telêmaco Borba', W / 2, 768); x.globalAlpha = 1;
  // linhas de número
  const nums = ['(42) 98869-7533', '(42) 98873-7640'];
  const wa = new Path2D(WA_D);
  nums.forEach((n, i) => {
    const y = 960 + i * 250;
    x.save(); x.shadowColor = 'rgba(40,20,20,0.10)'; x.shadowBlur = 30; x.shadowOffsetY = 10;
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(60, y, W - 120, 210, 44); x.fill(); x.restore();
    x.fillStyle = COR.wa; x.beginPath(); x.arc(170, y + 105, 66, 0, Math.PI * 2); x.fill();
    x.save(); x.translate(170 - 46, y + 105 - 46); x.scale(92 / 32, 92 / 32); x.fillStyle = '#fff'; x.fill(wa); x.restore();
    x.textAlign = 'left'; x.fillStyle = '#8A8A8C'; x.font = F(500, 38); x.fillText('WhatsApp', 268, y + 66);
    x.fillStyle = COR.gray; x.font = F(800, 66); x.fillText(n, 266, y + 138);
  });
  // botões
  const by = 1520;
  x.save(); x.shadowColor = 'rgba(18,140,75,0.35)'; x.shadowBlur = 36; x.shadowOffsetY = 14;
  x.fillStyle = COR.wa; x.beginPath(); x.roundRect(60, by, W - 120, 160, 80); x.fill(); x.restore();
  x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = F(800, 60);
  const tw = x.measureText('Salvar contato').width, ix = W / 2 - (tw + 80) / 2;
  x.fillText('Salvar contato', ix + 80, by + 82);
  x.strokeStyle = '#fff'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(ix, by + 80); x.lineTo(ix + 50, by + 80); x.moveTo(ix + 25, by + 55); x.lineTo(ix + 25, by + 105); x.stroke(); x.textAlign = 'center';
  const by2 = by + 200;
  x.strokeStyle = COR.red; x.lineWidth = 6; x.beginPath(); x.roundRect(63, by2, W - 126, 150, 75); x.stroke();
  x.fillStyle = COR.red; x.font = F(800, 54); x.fillText('Compartilhar contato', W / 2, by2 + 77);
  // indicador home
  x.fillStyle = '#1D1D1F'; x.beginPath(); x.roundRect(W / 2 - 170, H - 46, 340, 13, 7); x.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

function screenGeo(inset = 0) {
  const s = roundRectShape(PH.sw - inset, PH.sh - inset, PH.sr - inset / 2);
  const g = new THREE.ShapeGeometry(s, 32);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + PH.sw / 2) / PH.sw, (pos.getY(i) + PH.sh / 2) / PH.sh);
  return g;
}

async function buildPhone(tela) {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(extrude([roundRectShape(PH.w - 0.03, PH.h - 0.03, PH.r - 0.015)], {depth: PH.esp - 0.03, bt: 0.015, bs: 0.015, seg: 10, curveSeg: 32, crease: 40}), mat.grafite());
  corpo.position.z = -(PH.esp - 0.03) / 2;
  g.add(shadowy(corpo));
  const zf = PH.esp / 2;
  const vidro = new THREE.Mesh(new THREE.ShapeGeometry(roundRectShape(PH.w - 0.012, PH.h - 0.012, PH.r - 0.008), 32), mat.vidroPreto());
  vidro.position.z = zf + 0.0006;
  g.add(vidro);
  // botões laterais
  const bm = mat.grafite();
  const btn = (x, y, h) => { const b = new THREE.Mesh(new RoundedBoxGeometry(0.012, h, 0.03, 4, 0.006), bm); b.position.set(x, y, 0); g.add(shadowy(b)); };
  btn(PH.w / 2 + 0.002, 0.3, 0.2); btn(-PH.w / 2 - 0.002, 0.38, 0.11); btn(-PH.w / 2 - 0.002, 0.22, 0.11);
  const meta = {};
  if (tela === 'vazio') {
    const m = new THREE.MeshBasicMaterial({color: 0x000000, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.ZeroFactor, toneMapped: false});
    const scr = new THREE.Mesh(screenGeo(), m);
    scr.position.z = zf + 0.0012; scr.renderOrder = 10;
    g.add(scr);
    meta.tela = scr;
  } else {
    const tex = await telaContato();
    const scr = new THREE.Mesh(screenGeo(), new THREE.MeshBasicMaterial({map: tex, toneMapped: false}));
    scr.position.z = zf + 0.0012;
    g.add(scr);
    const brilho = new THREE.MeshPhysicalMaterial({color: 0x000000, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false});
    const gl = new THREE.Mesh(screenGeo(), brilho);
    gl.position.z = zf + 0.0018; g.add(gl);
  }
  // câmera frontal (furo)
  const cam = new THREE.Mesh(new THREE.CircleGeometry(0.017, 48), new THREE.MeshPhysicalMaterial({color: '#0A0A0C', roughness: 0.1, clearcoat: 1}));
  cam.position.set(0, PH.sh / 2 - 0.045, zf + 0.0024); g.add(cam);
  const lente = new THREE.Mesh(new THREE.CircleGeometry(0.007, 32), new THREE.MeshPhysicalMaterial({color: '#1B2433', roughness: 0.05, metalness: 0.2, clearcoat: 1}));
  lente.position.set(0.003, PH.sh / 2 - 0.042, zf + 0.003); g.add(lente);
  g.userData = meta;
  return g;
}

/* ---------------- estúdio ---------------- */
const dirFrom = (azDeg, elDeg) => {
  const az = azDeg * D2R, el = elDeg * D2R;
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
};

function studioEnv(renderer) {
  const s = new THREE.Scene();
  // cúpula com gradiente (céu claro, chão escuro quente)
  const geo = new THREE.SphereGeometry(20, 64, 32);
  const cols = [];
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 20;
    const c = new THREE.Color();
    if (y > 0) c.setRGB(0.46 + 0.2 * y, 0.46 + 0.2 * y, 0.47 + 0.21 * y);
    else c.setRGB(0.36 + 0.26 * y, 0.35 + 0.25 * y, 0.35 + 0.25 * y);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide})));
  const box = (dir, w, h, cor, k, dist = 9) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(cor).multiplyScalar(k), side: THREE.DoubleSide}));
    m.position.copy(dir.clone().multiplyScalar(dist)); m.lookAt(0, 0, 0); s.add(m);
  };
  box(dirFrom(-35, 50), 5.5, 3.6, '#FFFFFF', 13);   // key (softbox grande, quente)
  box(dirFrom(90, 0), 2.2, 9, '#FFF3E6', 2.0);   // fill (faixa vertical à direita)
  box(dirFrom(150, 20), 1.6, 8, '#AACDFF', 7);  // rim (faixa fria atrás-direita)
  box(dirFrom(-140, 20), 1.4, 7, '#FFFFFF', 2.0); // recorte atrás-esquerda
  box(new THREE.Vector3(0, 1, 0.05), 6, 6, '#FFFFFF', 1.6); // teto
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.035);
  pm.dispose();
  return rt.texture;
}

let R, envTex;
function getRenderer(w, h) {
  if (!R) {
    const canvas = document.createElement('canvas');
    document.body.appendChild(canvas);
    R = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: true});
    R.setClearColor(0x000000, 0);
    R.outputColorSpace = THREE.SRGBColorSpace;
    R.toneMapping = THREE.NeutralToneMapping;
    R.toneMappingExposure = 1.0;
    R.shadowMap.enabled = true;
    R.shadowMap.type = THREE.PCFSoftShadowMap;
    envTex = studioEnv(R);
  }
  R.setPixelRatio(1);
  R.setSize(w, h, false);
  return R;
}

function lights(scene, k = 1) {
  const key = new THREE.DirectionalLight('#FFFFFF', 2.1 * k);
  key.position.copy(dirFrom(-35, 50).multiplyScalar(8));
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  const sc = key.shadow.camera; sc.left = -1.6; sc.right = 1.6; sc.top = 1.6; sc.bottom = -1.6; sc.near = 2; sc.far = 16;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.012; key.shadow.radius = 6;
  scene.add(key);
  const fill = new THREE.DirectionalLight('#FFF3E6', 0.7 * k); fill.position.copy(dirFrom(90, 0).multiplyScalar(8)); scene.add(fill);
  const rim = new THREE.DirectionalLight('#AACDFF', 1.3 * k); rim.position.copy(dirFrom(150, 20).multiplyScalar(8)); scene.add(rim);
  scene.add(new THREE.HemisphereLight('#FFFFFF', '#6B5E58', 0.25 * k));
}

/* ---------------- enquadramento ---------------- */
function projectedBounds(obj, cam) {
  const v = new THREE.Vector3();
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  obj.updateMatrixWorld(true);
  obj.traverse((o) => {
    if (!o.isMesh) return;
    const p = o.geometry.attributes.position;
    const step = Math.max(1, Math.floor(p.count / 4000));
    for (let i = 0; i < p.count; i += step) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(cam);
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
  });
  return {x0, x1, y0, y1};
}

function fitCamera(obj, cam, margin) {
  cam.position.set(0, 0, 8); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  for (let it = 0; it < 4; it++) {
    const b = projectedBounds(obj, cam);
    const ext = Math.max((b.x1 - b.x0) / 2, (b.y1 - b.y0) / 2);
    const cxN = (b.x0 + b.x1) / 2, cyN = (b.y0 + b.y1) / 2;
    const dist = cam.position.z;
    const halfH = Math.tan(cam.fov * D2R / 2) * dist, halfW = halfH * cam.aspect;
    cam.position.x += cxN * halfW; cam.position.y += cyN * halfH;
    const rx = (b.x1 - b.x0) / 2 / margin, ry = (b.y1 - b.y0) / 2 / margin;
    void ext;
    cam.position.z = dist * Math.max(rx, ry);
    cam.lookAt(cam.position.x, cam.position.y, 0);
    cam.updateMatrixWorld();
  }
  return {x: cam.position.x, y: cam.position.y, z: cam.position.z};
}

function normalize(group, alvo = 2) {
  const box = new THREE.Box3().setFromObject(group);
  const size = box.getSize(new THREE.Vector3());
  const k = alvo / Math.max(size.x, size.y);
  const c = box.getCenter(new THREE.Vector3());
  const wrap = new THREE.Group();
  group.position.sub(c);
  wrap.add(group);
  wrap.scale.setScalar(k);
  return wrap;
}

const cacheFit = {};

async function build(obj) {
  if (obj === 'wa') return buildWa();
  if (obj === 'pin') return buildPin();
  if (obj.startsWith('bolha-')) return buildBolha(obj.slice(6));
  if (obj === 'phone-contato') return buildPhone('contato');
  if (obj === 'phone-vazio') return buildPhone('vazio');
  throw new Error('obj? ' + obj);
}

const objCache = {};
window.renderJob = async (job) => {
  const {obj, rot = [0, 0, 0], w = 2048, h = 2048, ss = 2, margin = 0.86, fitKey, fov = 22} = job;
  await document.fonts.ready;
  const W = w * ss, H = h * ss;
  const r = getRenderer(W, H);
  const scene = new THREE.Scene();
  scene.environment = envTex;
  scene.environmentIntensity = job.env ?? 0.8;
  lights(scene, job.luz ?? 1);
  if (!objCache[obj]) objCache[obj] = normalize(await build(obj));
  const o = objCache[obj];
  const holder = new THREE.Group();
  holder.add(o);
  holder.rotation.set(rot[0] * D2R, rot[1] * D2R, rot[2] * D2R, 'YXZ');
  scene.add(holder);
  const cam = new THREE.PerspectiveCamera(fov, W / H, 0.1, 100);
  if (fitKey && cacheFit[fitKey]) {
    const p = cacheFit[fitKey]; cam.position.set(p.x, p.y, p.z); cam.lookAt(p.x, p.y, 0); cam.updateMatrixWorld();
  } else {
    const p = fitCamera(holder, cam, margin);
    if (fitKey) cacheFit[fitKey] = p;
  }
  r.render(scene, cam);
  // metadados: cantos da tela (celular) em px da imagem final
  const meta = {};
  const tela = o.children[0]?.userData?.tela;
  if (tela) {
    const v = new THREE.Vector3();
    holder.updateMatrixWorld(true);
    meta.cantos = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => {
      v.set(sx * PH.sw / 2, sy * PH.sh / 2, 0).applyMatrix4(tela.matrixWorld).project(cam);
      return [+(((v.x + 1) / 2) * w).toFixed(2), +(((1 - v.y) / 2) * h).toFixed(2)];
    });
    meta.telaPx = {w: 1000, h: Math.round(1000 * PH.sh / PH.sw)};
    meta.telaRaio = Math.round(1000 * PH.sr / PH.sw);
  }
  // downsample (supersampling) num canvas 2D
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const cx = out.getContext('2d');
  cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
  if (ss === 2) cx.drawImage(r.domElement, 0, 0, w, h);
  else {
    const mid = document.createElement('canvas'); mid.width = w * 2; mid.height = h * 2;
    const mx = mid.getContext('2d'); mx.imageSmoothingQuality = 'high'; mx.drawImage(r.domElement, 0, 0, w * 2, h * 2);
    cx.drawImage(mid, 0, 0, w, h);
  }
  // caixa do objeto (alfa > 8), normalizada: o componente posiciona pelo objeto, não pela imagem
  const px = cx.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  meta.bbox = [x0 / w, y0 / h, (x1 + 1) / w, (y1 + 1) / h].map((v) => +v.toFixed(4));
  scene.remove(holder);
  return {png: out.toDataURL('image/png'), meta};
};

// fontes da marca para a tela do celular
const pesos = [500, 700, 800, 900];
await Promise.all(pesos.map(async (p) => {
  const f = new FontFace('Rubik', `url(/public/fonts/rubik-latin-${p}-normal.woff2)`, {weight: String(p)});
  await f.load(); document.fonts.add(f);
}));
window.pronto = true;
