import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mat, TINTA} from './materiais';
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export type P3 = [number, number, number];
export type Tinta = string | THREE.Material;
const geos = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => {if (!geos.has(k)) geos.set(k, f()); return geos.get(k)!;};
export const malha = (g: THREE.BufferGeometry, cor: Tinta, p: P3 = [0, 0, 0], r: P3 = [0, 0, 0]) => {
  const m = new THREE.Mesh(g, typeof cor === 'string' ? mat(cor) : cor); m.position.set(...p); m.rotation.set(...r); m.castShadow = m.receiveShadow = true; return m;
};
export const caixa = (w: number, h: number, d: number, raio: number, cor: Tinta, p?: P3, r?: P3) => malha(geo(`c${[w, h, d, raio]}`, () => new RoundedBoxGeometry(w, h, d, 5, raio)), cor, p, r);
export const bola = (raio: number, cor: Tinta, p?: P3, esc: P3 = [1, 1, 1]) => {const m = malha(geo('bola', () => new THREE.SphereGeometry(1, 36, 26)), cor, p); m.scale.set(raio * esc[0], raio * esc[1], raio * esc[2]); return m;};
export const rolo = (r1: number, r2: number, h: number, cor: Tinta, p?: P3, r?: P3) => malha(geo(`r${[r1, r2, h]}`, () => new THREE.CylinderGeometry(r1, r2, h, 32)), cor, p, r);
export const rosca = (raio: number, tubo: number, cor: Tinta, p?: P3, r?: P3, arco = Math.PI * 2) => malha(geo(`t${[raio, tubo, arco]}`, () => new THREE.TorusGeometry(raio, tubo, 12, 40, arco)), cor, p, r);
export const torno = (pts: [number, number][], cor: Tinta, p?: P3) => malha(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(28), 36), cor, p);
export const extrudar = (s: THREE.Shape | THREE.Shape[], fundo: number, quina: number, cor: Tinta, p?: P3, r?: P3) => {
  const g = new THREE.ExtrudeGeometry(s, {depth: Math.max(0.001, fundo - 2 * quina), bevelEnabled: quina > 0, bevelSize: quina, bevelThickness: quina, bevelSegments: 4, curveSegments: 20}); g.translate(0, 0, -(fundo - 2 * quina) / 2); return malha(g, cor, p, r);
};
export const tubo = (pts: P3[], raio: number, cor: Tinta) => {
  const g = new THREE.Group(); g.add(malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => V(...q))), 24, raio, 12), cor), bola(raio, cor, pts[0]), bola(raio, cor, pts[pts.length - 1])); return g;
};
/** Membro dobrável: ombro/quadril, cotovelo/joelho, mão/pé. */
export const membro = (r: number, cor1: Tinta, cor2: Tinta, ponta: THREE.Object3D) => {
  const g = new THREE.Group(), cil = geo('cil', () => new THREE.CylinderGeometry(1, 1, 1, 22));
  const s1 = malha(cil, cor1), s2 = malha(cil, cor2), j0 = bola(r * 1.04, cor1), j1 = bola(r, cor1), j2 = bola(r * 0.94, cor2);
  g.add(s1, s2, j0, j1, j2, ponta); const Y = V(0, 1, 0), d = V(0, 0, 0);
  const osso = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, raio: number) => {d.subVectors(b, a); const l = d.length() || 1e-4; m.position.addVectors(a, b).multiplyScalar(0.5); m.scale.set(raio, l, raio); m.quaternion.setFromUnitVectors(Y, d.divideScalar(l));};
  return {g, por(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, fino = 1) {osso(s1, a, b, r * fino); osso(s2, b, c, r * 0.92 * fino); j1.scale.setScalar(r * fino); j2.scale.setScalar(r * 0.94 * fino); j0.position.copy(a); j1.position.copy(b); j2.position.copy(c); ponta.position.copy(c);}};
};
export const dobra = (a: THREE.Vector3, c: THREE.Vector3, l1: number, l2: number, polo: THREE.Vector3) => {
  const ac = c.clone().sub(a), L = Math.max(0.05, Math.min(ac.length(), (l1 + l2) * 0.999)), n = ac.normalize(), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return a.clone().addScaledVector(n, x).addScaledVector(polo.clone().addScaledVector(n, -polo.dot(n)).normalize(), h);
};
export const acaso = (i: number, k = 0) => {const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s);};
/** Partículas sem estado: posição e raio são função do índice. */
export const criarBolinhas = (n: number, cor: Tinta) => {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), typeof cor === 'string' ? mat(cor) : cor, n), x = new THREE.Matrix4(); m.frustumCulled = false;
  return {m, por(f: (i: number) => {p: THREE.Vector3; r: number} | null) {
    let algum = false;
    for (let i = 0; i < n; i++) {const b = f(i); if (b && b.r > 0.004) {algum = true; x.makeScale(b.r, b.r, b.r).setPosition(b.p);} else x.makeScale(0, 0, 0); m.setMatrixAt(i, x);}
    m.visible = algum; m.instanceMatrix.needsUpdate = true;
  }};
};

/** Rosto no estilo do avatar do logo: olho com branco, íris e brilho, sobrancelha e boca que muda. Centro da cabeça na origem, frente +Z. */
export const criarRosto = (r: number, iris: string, sobr: string) => {
  const g = new THREE.Group(), olhos: THREE.Group[] = [], palp: THREE.Mesh[] = [], sob: THREE.Object3D[] = [];
  for (const l of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(l * r * 0.37, r * 0.1, r * 0.86); o.rotation.y = l * 0.24;
    o.add(bola(r * 0.2, '#FFFFFF', [0, 0, 0], [1, 1.1, 0.45]), bola(r * 0.125, iris, [-l * r * 0.02, 0, r * 0.062], [1, 1.05, 0.4]), bola(r * 0.07, '#15110F', [-l * r * 0.02, 0, r * 0.1], [1, 1, 0.4]), bola(r * 0.032, new THREE.MeshBasicMaterial({color: '#fff'}), [-l * r * 0.02 + r * 0.045, r * 0.055, r * 0.118]));
    olhos.push(o); g.add(o);
    const p = rosca(r * 0.15, r * 0.028, sobr, [l * r * 0.37, r * 0.02, r * 0.93], [0, l * 0.3, 0.35], Math.PI - 0.7); palp.push(p); g.add(p); // olho fechado, sorrindo
    const s = tubo([[-r * 0.17, -r * 0.02, 0], [0, r * 0.045, r * 0.03], [r * 0.17, -r * 0.02, 0]], r * 0.04, sobr); s.position.set(l * r * 0.38, r * 0.42, r * 0.86); s.rotation.set(0, l * 0.35, -l * 0.17); sob.push(s); g.add(s);
    g.add(bola(r * 0.16, '#EE9484', [l * r * 0.62, -r * 0.24, r * 0.66], [1, 0.7, 0.4]));
  }
  g.add(bola(r * 0.12, TINTA.pele, [0, -r * 0.1, r * 1.0], [1, 0.95, 0.9]));
  const naPele = (x: number, y: number, folga: number): P3 => [x * r, y * r, r * (Math.sqrt(Math.max(0, 1 - x * x * 0.9 - y * y)) + folga)];
  const fechada = tubo([naPele(-0.26, -0.33, 0.0), naPele(-0.13, -0.43, 0.01), naPele(0, -0.46, 0.01), naPele(0.13, -0.43, 0.01), naPele(0.26, -0.33, 0.0)], r * 0.03, '#7A2F2B');
  const aberta = new THREE.Group(), oh = new THREE.Group();
  const meia = new THREE.Shape(); meia.moveTo(-0.3 * r, 0); meia.quadraticCurveTo(0, 0.06 * r, 0.3 * r, 0); meia.bezierCurveTo(0.27 * r, -0.4 * r, -0.27 * r, -0.4 * r, -0.3 * r, 0);
  const dente = new THREE.Shape(); dente.moveTo(-0.25 * r, 0); dente.quadraticCurveTo(0, 0.05 * r, 0.25 * r, 0); dente.quadraticCurveTo(0, -0.12 * r, -0.25 * r, 0);
  aberta.add(extrudar(meia, r * 0.05, r * 0.012, '#6B1F22'), extrudar(dente, r * 0.03, r * 0.008, '#FFFFFF', [0, -0.015 * r, r * 0.028]), bola(r * 0.12, '#E46A6A', [0, -0.21 * r, r * 0.012], [1.1, 0.5, 0.2]));
  aberta.position.set(0, -0.31 * r, r * 0.925); aberta.rotation.x = 0.3;
  oh.add(bola(r * 0.16, '#6B1F22', [0, 0, 0], [0.9, 1.15, 0.3])); oh.position.set(0, -0.44 * r, r * 0.88); oh.rotation.x = 0.4;
  g.add(fechada, aberta, oh);
  /** boca: 0 sorriso, 1 aberta, 2 susto. arregala 0..1. feliz: olhos fechados de alegria. */
  return {g, por(t: number, boca: 0 | 1 | 2, arregala = 0, feliz = false, olhar = 0, baixo = 0) {
    fechada.visible = boca === 0; aberta.visible = boca === 1; oh.visible = boca === 2;
    const f = t % 3.1, pisca = feliz ? 0 : 1 - 0.95 * Math.max(0, 1 - Math.abs(f - 2.6) / 0.08);
    olhos.forEach((o, i) => {
      o.visible = !feliz; o.scale.set(1 + 0.22 * arregala, Math.max(0.05, pisca) * (1 + 0.32 * arregala), 1);
      for (let k = 1; k < 4; k++) {const c = o.children[k] as THREE.Mesh; c.position.x = -(i ? 1 : -1) * r * 0.02 + (k === 3 ? r * 0.045 : 0) + olhar * r * 0.06; c.position.y = (k === 3 ? r * 0.055 : 0) - baixo * r * 0.07;}
    });
    palp.forEach((p) => {p.visible = feliz;}); sob.forEach((s) => {s.position.y = r * (0.42 + 0.13 * arregala + (feliz ? 0.06 : 0));});
  }};
};
/** Mão: palma e polegar. `joinha` ergue o polegar. */
export const criarMao = (r: number, pele: string, lado: 1 | -1) => {
  const g = new THREE.Group(), pol = new THREE.Group(); g.add(bola(r, pele, [0, 0, 0], [0.95, 1.05, 0.85]), pol); pol.add(tubo([[0, 0, 0], [0, r * 0.95, 0]], r * 0.34, pele)); pol.position.set(lado * r * 0.5, r * 0.25, r * 0.25);
  const dedos = new THREE.Group(); for (let i = 0; i < 4; i++) dedos.add(tubo([[-lado * r * 0.75, r * (0.55 - i * 0.38), r * 0.35], [0, r * (0.55 - i * 0.38), r * 0.85], [lado * r * 0.5, r * (0.55 - i * 0.38), r * 0.55]], r * 0.22, pele)); g.add(dedos);
  return {g, joinha(k: number, tam = 1) {dedos.visible = k > 0.3; pol.rotation.z = -lado * (1 - k) * 1.0; pol.scale.setScalar(1 + 0.35 * k); g.scale.setScalar((1 + 0.18 * k) * tam);}};
};
