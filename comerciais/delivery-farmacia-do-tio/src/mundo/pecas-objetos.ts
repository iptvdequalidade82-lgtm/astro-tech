import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {desenharRosto} from '../marca/logo';
import {mat, sombra, TINTA} from './materiais';

/** Peças de brinquedo reaproveitadas por motinha, objetos e personagem. */
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type P3 = [number, number, number];
export const NAVY = TINTA.azulEscuro;

const geos = new Map<string, THREE.BufferGeometry>();
const geo = <T extends THREE.BufferGeometry>(k: string, f: () => T) => {
  if (!geos.has(k)) geos.set(k, f());
  return geos.get(k) as T;
};
const malha = (g: THREE.BufferGeometry, cor: string, p: P3, r: P3 = [0, 0, 0]) => {
  const m = new THREE.Mesh(g, mat(cor));
  m.position.set(...p); m.rotation.set(...r);
  return m;
};
export const caixa = (w: number, h: number, d: number, raio: number, cor: string, p: P3 = [0, 0, 0], r: P3 = [0, 0, 0]) =>
  malha(geo(`c${[w, h, d, raio]}`, () => new RoundedBoxGeometry(w, h, d, 4, raio)), cor, p, r);
export const bola = (raio: number, cor: string, p: P3 = [0, 0, 0], esc: P3 = [1, 1, 1]) => {
  const m = malha(geo('bola', () => new THREE.SphereGeometry(1, 28, 20)), cor, p);
  m.scale.set(raio * esc[0], raio * esc[1], raio * esc[2]);
  return m;
};
export const rolo = (r1: number, r2: number, h: number, cor: string, p: P3 = [0, 0, 0], r: P3 = [0, 0, 0]) =>
  malha(geo(`r${[r1, r2, h]}`, () => new THREE.CylinderGeometry(r1, r2, h, 28)), cor, p, r);
export const rosca = (raio: number, tubo: number, cor: string, p: P3 = [0, 0, 0], r: P3 = [0, 0, 0], arco = Math.PI * 2) =>
  malha(geo(`t${[raio, tubo, arco]}`, () => new THREE.TorusGeometry(raio, tubo, 12, 36, arco)), cor, p, r);
/** Perfil girado (frascos, corpo): pontos [raio, y]. */
export const torno = (pts: [number, number][], cor: string, p: P3 = [0, 0, 0]) =>
  malha(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(28), 32), cor, p);
/** Forma 2D extrudada com quina arredondada, centrada em z. */
export const extrudar = (s: THREE.Shape | THREE.Shape[], fundo: number, quina: number, cor: string, p: P3 = [0, 0, 0], r: P3 = [0, 0, 0]) => {
  const g = new THREE.ExtrudeGeometry(s, {depth: Math.max(0.001, fundo - 2 * quina), bevelEnabled: quina > 0, bevelSize: quina, bevelThickness: quina, bevelSegments: 4, curveSegments: 20});
  g.translate(0, 0, -(fundo - 2 * quina) / 2);
  return malha(g, cor, p, r);
};
/** Tubo liso passando pelos pontos (alça, guidão, braço parado). */
export const tubo = (pts: P3[], raio: number, cor: string) => {
  const c = new THREE.CatmullRomCurve3(pts.map((q) => V(...q)));
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 24, raio, 12), mat(cor)), bola(raio, cor, pts[0]), bola(raio, cor, pts[pts.length - 1]));
  return g;
};

/** Membro dobrável: ombro/quadril → cotovelo/joelho → mão/pé. Junta com bolas, então nunca abre fresta. */
export const membro = (r: number, cor1: string, cor2: string, ponta: THREE.Object3D) => {
  const g = new THREE.Group();
  const cil = geo('cil', () => new THREE.CylinderGeometry(1, 1, 1, 18));
  const s1 = new THREE.Mesh(cil, mat(cor1)), s2 = new THREE.Mesh(cil, mat(cor2));
  const j0 = bola(r * 1.04, cor1), j1 = bola(r * 1.0, cor1), j2 = bola(r * 0.96, cor2);
  g.add(s1, s2, j0, j1, j2, ponta);
  const Y = V(0, 1, 0), d = V(0, 0, 0);
  const osso = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, raio: number) => {
    d.subVectors(b, a); const l = d.length() || 1e-4;
    m.position.addVectors(a, b).multiplyScalar(0.5); m.scale.set(raio, l, raio); m.quaternion.setFromUnitVectors(Y, d.divideScalar(l));
  };
  return {g, por(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) {
    osso(s1, a, b, r); osso(s2, b, c, r * 0.94);
    j0.position.copy(a); j1.position.copy(b); j2.position.copy(c); ponta.position.copy(c);
  }};
};
/** Cotovelo/joelho a partir das pontas e dos comprimentos; `polo` diz para que lado dobra. */
export const dobra = (a: THREE.Vector3, c: THREE.Vector3, l1: number, l2: number, polo: THREE.Vector3) => {
  const ac = new THREE.Vector3().subVectors(c, a);
  const L = Math.min(ac.length(), (l1 + l2) * 0.999);
  const n = ac.clone().normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const p = polo.clone().addScaledVector(n, -polo.dot(n)).normalize();
  return a.clone().addScaledVector(n, x).addScaledVector(p, h);
};

/** Carinha do logo (adesivo redondo), virada para +Z. */
let matRosto: THREE.MeshStandardMaterial | null = null;
export const carinha = (raio: number, p: P3 = [0, 0, 0], r: P3 = [0, 0, 0]) => {
  if (!matRosto) {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const x = c.getContext('2d')!; x.fillStyle = TINTA.amarelo; x.fillRect(0, 0, 512, 512); // amarelo até a borda: sem recorte serrilhado
    desenharRosto(x, 256, 256, 244, null);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    matRosto = new THREE.MeshStandardMaterial({map: tx, roughness: 0.62});
  }
  const m = new THREE.Mesh(geo('disco', () => new THREE.CircleGeometry(1, 48)), matRosto);
  m.position.set(...p); m.rotation.set(...r); m.scale.setScalar(raio);
  return m;
};

/* ---------- produtos: genéricos, sem marca ---------- */
const gota = (e: number) => {
  const s = new THREE.Shape(); s.moveTo(0, e); s.bezierCurveTo(e * 0.25, e * 0.45, e * 0.7, e * 0.05, e * 0.7, -e * 0.35);
  s.absarc(0, -e * 0.35, e * 0.7, 0, -Math.PI, true); s.bezierCurveTo(-e * 0.7, e * 0.05, -e * 0.25, e * 0.45, 0, e); return s;
};
const xampu = () => {
  const g = new THREE.Group();
  g.add(caixa(0.56, 0.84, 0.36, 0.17, TINTA.laranja, [0, -0.06, 0]), rolo(0.15, 0.17, 0.1, TINTA.branco, [0, 0.4, 0]),
    caixa(0.36, 0.2, 0.3, 0.07, TINTA.branco, [0, 0.52, 0]), caixa(0.42, 0.44, 0.05, 0.02, TINTA.branco, [0, -0.08, 0.175]), extrudar(gota(0.13), 0.05, 0.012, TINTA.azulClaro, [0, -0.08, 0.215]));
  return g;
};
const sabonete = () => {
  const g = new THREE.Group();
  g.add(caixa(0.86, 0.52, 0.32, 0.155, TINTA.rosa));
  const aro = rosca(0.2, 0.022, TINTA.branco, [0, 0, 0.155]); aro.scale.set(1.45, 0.8, 1); g.add(aro);
  ([[0.36, 0.27, 0.06, 0.14], [0.2, 0.34, 0.08, 0.1], [0.5, 0.12, 0.08, 0.09], [-0.38, -0.2, 0.12, 0.11], [-0.28, -0.29, 0.1, 0.07]] as const).forEach(([x, y, z, r]) => g.add(bola(r, TINTA.branco, [x, y, z])));
  return g;
};
const fralda = () => {
  const g = new THREE.Group();
  g.add(caixa(1.0, 0.86, 0.5, 0.18, TINTA.azulClaro), caixa(0.8, 0.6, 0.06, 0.028, TINTA.branco, [0, -0.03, 0.245]));
  // fralda: cintura larga, pernas cavadas
  const s = new THREE.Shape(); s.moveTo(-0.27, 0.17); s.lineTo(0.27, 0.17); s.lineTo(0.27, 0.05); s.quadraticCurveTo(0.1, 0.02, 0.09, -0.17); s.quadraticCurveTo(0, -0.2, -0.09, -0.17); s.quadraticCurveTo(-0.1, 0.02, -0.27, 0.05); s.closePath();
  g.add(extrudar(s, 0.07, 0.02, TINTA.creme, [0, -0.02, 0.3]), caixa(0.1, 0.08, 0.04, 0.015, TINTA.azul, [-0.22, 0.09, 0.335]), caixa(0.1, 0.08, 0.04, 0.015, TINTA.azul, [0.22, 0.09, 0.335]),
    tubo([[-0.2, 0.4, 0], [-0.16, 0.55, 0], [0.16, 0.55, 0], [0.2, 0.4, 0]], 0.035, TINTA.azul));
  return g;
};
const escova = () => {
  const g = new THREE.Group();
  g.add(caixa(0.15, 0.95, 0.12, 0.055, '#37C9A0', [0, -0.22, 0]), caixa(0.1, 0.3, 0.09, 0.04, '#37C9A0', [0, 0.35, 0]), caixa(0.2, 0.42, 0.1, 0.048, '#37C9A0', [0, 0.6, 0]), caixa(0.165, 0.34, 0.03, 0.012, TINTA.azulClaro, [0, -0.3, 0.055]));
  for (let i = 0; i < 4; i++) g.add(caixa(0.16, 0.078, 0.17, 0.02, i % 2 ? TINTA.azulClaro : TINTA.branco, [0, 0.46 + i * 0.093, 0.12]));
  return g;
};
const protetor = () => {
  const g = new THREE.Group();
  // bisnaga: vedação reta em cima, tampa larga embaixo
  const corpo = torno([[0.27, -0.3], [0.285, -0.05], [0.27, 0.2], [0.25, 0.46]], '#FFB21A'); corpo.scale.z = 0.62; g.add(corpo);
  g.add(caixa(0.56, 0.12, 0.2, 0.05, '#FFB21A', [0, 0.47, 0]), rolo(0.24, 0.24, 0.24, TINTA.branco, [0, -0.41, 0]));
  g.add(rolo(0.11, 0.11, 0.05, TINTA.branco, [0, 0.09, 0.18], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 8; i++) {const a = (i * Math.PI) / 4; g.add(caixa(0.085, 0.036, 0.04, 0.015, TINTA.branco, [Math.cos(a) * 0.175, 0.09 + Math.sin(a) * 0.175, 0.165], [0, 0, a]));}
  return g;
};
const hidratante = () => {
  const g = new THREE.Group();
  g.add(torno([[0.001, -0.46], [0.27, -0.46], [0.31, -0.36], [0.31, 0.12], [0.24, 0.24], [0.13, 0.28]], TINTA.branco), rolo(0.313, 0.313, 0.3, TINTA.rosa, [0, -0.13, 0]),
    rolo(0.12, 0.13, 0.12, TINTA.rosa, [0, 0.32, 0]), rolo(0.04, 0.04, 0.16, TINTA.branco, [0, 0.44, 0]), caixa(0.2, 0.1, 0.18, 0.045, TINTA.rosa, [0, 0.54, 0]), caixa(0.24, 0.07, 0.08, 0.03, TINTA.rosa, [0.15, 0.545, 0]));
  const c = new THREE.Shape(); c.moveTo(0, -0.1); c.bezierCurveTo(-0.17, 0.02, -0.1, 0.14, 0, 0.06); c.bezierCurveTo(0.1, 0.14, 0.17, 0.02, 0, -0.1);
  g.add(extrudar(c, 0.05, 0.012, TINTA.branco, [0, -0.13, 0.32]));
  return g;
};
export const PRODUTOS = [xampu, sabonete, fralda, escova, protetor, hidratante].map((f) => () => sombra(f()));

/* ---------- sacola: base em y=0, frente +Z, boca aberta ---------- */
export const SACOLA = {w: 1.5, h: 1.45, d: 0.95};
export const criarSacola = () => {
  const g = new THREE.Group(), {w, h, d} = SACOLA, e = 0.07;
  const parede = (larg: number, x: number, z: number, ry: number) => {
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry;
    p.add(caixa(larg, h - 0.16, e, 0.03, TINTA.amarelo, [0, h / 2 - 0.02, 0]), caixa(larg + 0.02, 0.2, e + 0.03, 0.04, TINTA.azul, [0, h - 0.1, 0]), caixa(larg + 0.02, 0.14, e + 0.02, 0.035, TINTA.azul, [0, 0.07, 0]));
    return p;
  };
  g.add(parede(w, 0, d / 2, 0), parede(w, 0, -d / 2, Math.PI), parede(d, w / 2, 0, Math.PI / 2), parede(d, -w / 2, 0, -Math.PI / 2), caixa(w, 0.08, d, 0.03, TINTA.amarelo, [0, 0.05, 0]));
  for (const z of [d / 2 + 0.05, -d / 2 - 0.05]) g.add(tubo([[-0.36, h - 0.14, z], [-0.36, h + 0.16, z], [-0.2, h + 0.4, z], [0.2, h + 0.4, z], [0.36, h + 0.16, z], [0.36, h - 0.14, z]], 0.05, TINTA.azul));
  sombra(g);
  g.add(carinha(0.48, [0, 0.67, d / 2 + 0.045]), carinha(0.48, [0, 0.67, -d / 2 - 0.045], [0, Math.PI, 0]));
  return g;
};

/* ---------- balão do WhatsApp: traçado do símbolo, extrudado. Raio ~1, frente +Z ---------- */
const ZAP = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z';
const ZAP_FORA = 'M20.463 3.488A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z';
const formas = (d: string) => {
  const dados = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  // SVG tem y para baixo: espelha os pontos em vez da malha, para as faces continuarem para fora
  return dados.paths.flatMap((p) => SVGLoader.createShapes(p)).map((s) => {
    const pts = s.getPoints(16).map((q) => new THREE.Vector2((q.x - 12.05) / 11.9, (11.9 - q.y) / 11.9)).reverse();
    // pontos quase repetidos nas emendas viram um dente no chanfro
    const limpos = pts.filter((q, i) => q.distanceTo(pts[(i + 1) % pts.length]) > 0.012);
    return new THREE.Shape(limpos);
  });
};
export const criarBalao = () => {
  const g = new THREE.Group();
  const fora = formas(ZAP_FORA), verde = extrudar(fora, 0.46, 0.05, TINTA.whatsapp);
  verde.scale.set(0.84, 0.84, 1);
  const branco = extrudar(fora, 0.36, 0.06, TINTA.branco);
  const fone = extrudar(formas(ZAP), 0.2, 0.03, TINTA.branco, [0, 0, 0.26]);
  const costas = fone.clone(); costas.rotation.y = Math.PI; costas.position.z = -0.26;
  g.add(branco, verde, fone, costas);
  return sombra(g);
};

/* ---------- bolinhas determinísticas (fumaça, rastro, confete) ---------- */
export const criarBolinhas = (n: number, cor: string) => {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), mat(cor), n);
  m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false;
  const x = new THREE.Matrix4();
  return {m, por(f: (i: number) => {p: THREE.Vector3; r: number} | null) {
    let algum = false;
    for (let i = 0; i < n; i++) {
      const b = f(i);
      if (b && b.r > 0.004) {algum = true; x.makeScale(b.r, b.r, b.r).setPosition(b.p);} else x.makeScale(0, 0, 0);
      m.setMatrixAt(i, x);
    }
    m.visible = algum; m.instanceMatrix.needsUpdate = true;
  }};
};
/** Ruído estável por índice, 0..1. */
export const acaso = (i: number, k = 0) => {const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s);};
