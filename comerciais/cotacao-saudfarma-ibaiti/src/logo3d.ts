import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {LOGO} from './logoPaths';
import {seg, treme} from './tempo';
/** Unidade: 1 = largura da palavra SAUDFARMA (707 px do print). Origem no centro do logo. */
const E = 1 / 707, OX = 430, OY = 408;
export const formas = (d: string) => new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`).paths.flatMap((p) => SVGLoader.createShapes(p));
const ext = (s: THREE.Shape | THREE.Shape[], p: number, b = 1.6, z = 0) => { const g = new THREE.ExtrudeGeometry(s, {depth: p, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b * 0.7, bevelSegments: 4, curveSegments: 14}); g.translate(-OX, -OY, z); g.scale(E, -E, E); const ix = g.index; if (ix) { for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 2)); ix.setX(i + 2, a); } } else for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], v = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let j = 0; j < v; j++) { const q = a.array[i * v + j]; a.array[i * v + j] = a.array[(i + 2) * v + j]; a.array[(i + 2) * v + j] = q; } } g.computeVertexNormals(); return g; };
const V = (a: number[][]) => a.map(([x, y]) => new THREE.Vector2(x, y));
const curva = (sup: number[][], inf: number[][]) => { const s = new THREE.Shape(); s.moveTo(sup[0][0], sup[0][1]); s.splineThru(V(sup.slice(1))); s.splineThru(V(inf.slice(1))); return s; };
const rr = (x: number, y: number, w: number, h: number, r: number) => { const s = new THREE.Shape(); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
export const formaCruz = () => { const s = new THREE.Shape(), r = 25; const p: [number, number, number][] = [[378, 76, r], [480, 76, r], [480, 152, 3], [552, 152, r], [552, 250, r], [480, 250, 3], [480, 334, r], [378, 334, r], [378, 250, 3], [299, 250, r], [299, 152, r], [378, 152, 3]]; const n = p.length; p.forEach(([x, y, q], i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], da = Math.hypot(a[0] - x, a[1] - y), db = Math.hypot(b[0] - x, b[1] - y), x1 = x + (a[0] - x) / da * q, y1 = y + (a[1] - y) / da * q; if (i) s.lineTo(x1, y1); else s.moveTo(x1, y1); s.quadraticCurveTo(x, y, x + (b[0] - x) / db * q, y + (b[1] - y) / db * q); }); s.closePath(); return s; };
const SUP = [[311.5, 286.4], [309.4, 265.6], [329, 237], [375.6, 208.6], [435, 193], [502.6, 171], [534, 150], [546.7, 132], [550.6, 108.8]], INF = [[550.6, 108.8], [553.7, 131], [545.4, 159], [513, 190.5], [456, 219], [404, 241], [352, 250], [323.7, 265.6], [311.5, 286.4]];
const cres = (k: number, s: number[][]) => s.map(([x, y], i) => [x, y + (i === 0 || i === s.length - 1 ? 0 : k)]);
export const branco = () => new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2});
export const ouro = () => new THREE.MeshStandardMaterial({color: '#FFC02E', roughness: 0.24, metalness: 1, envMapIntensity: 2.1});
export const cruz = (m: THREE.Material) => { const o = new THREE.Mesh(ext(formaCruz(), 26, 8, 0), m); o.castShadow = true; return o; };
/** Centro da cruz dentro do logo. */
export const CRUZ = new THREE.Vector3((427 - OX) * E, -(205 - OY) * E, 0);
export const criarLogo = () => {
  const g = new THREE.Group(), mB = branco(), mO = new THREE.MeshPhysicalMaterial({color: '#FFC22E', roughness: 0.3, metalness: 0.35, clearcoat: 0.6, emissive: '#B87400', emissiveIntensity: 0.25}), corte = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const gc = document.createElement('canvas'); gc.width = 512; gc.height = 8; { const c = gc.getContext('2d')!, d = c.createLinearGradient(0, 0, 512, 0); ([[0, '#FFE27A'], [0.05, '#E3A31A'], [0.14, '#A85C04'], [0.22, '#E9A81C'], [0.31, '#FFF6B0'], [0.38, '#F6C22C'], [0.52, '#A65A02'], [0.62, '#E9A51A'], [0.71, '#FFF8BE'], [0.79, '#E2A01A'], [0.88, '#B56A06'], [0.95, '#F3BE35'], [1, '#FFF0A0']] as [number, string][]).forEach(([k, v]) => d.addColorStop(k, v)); c.fillStyle = d; c.fillRect(0, 0, 512, 8); }
  const tf = new THREE.CanvasTexture(gc); tf.colorSpace = THREE.SRGBColorSpace; const mF = new THREE.MeshPhysicalMaterial({map: tf, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15, emissive: '#fff', emissiveMap: tf, emissiveIntensity: 0.22, clippingPlanes: [corte]}); const mE = new THREE.MeshStandardMaterial({color: '#6E1206', roughness: 0.5, clippingPlanes: [corte]}); const mA = branco(); mA.clippingPlanes = [corte];
  const cz = new THREE.Group(); const c0 = cruz(mB); c0.geometry.translate(-CRUZ.x, -CRUZ.y, 0); cz.position.copy(CRUZ); cz.add(c0); g.add(cz);
  const fita = new THREE.Group();
  const aba = new THREE.Mesh(ext(curva([[305, 278], [297, 248], [310, 212], [360, 190], [430, 178], [492, 160], [530, 142], [548, 109]], [[548, 109], [559, 140], [552, 180], [512, 200], [450, 225], [390, 246], [340, 256], [305, 278]]), 30, 3, 4), mA);
  const borda = new THREE.Mesh(ext(curva(cres(-4, SUP), cres(3, INF)), 6, 1, 38), mE), fio = new THREE.Mesh(ext(curva(SUP, INF), 8, 3, 42), mF);
  { const q = fio.geometry.attributes.position, u = fio.geometry.attributes.uv; for (let i = 0; i < q.count; i++) u.setXY(i, (q.getX(i) / E + OX - 308) / 246, 0.5); }
  [aba, borda, fio].forEach((m) => { m.castShadow = true; fita.add(m); }); g.add(fita);
  const letras = (d: string, m: THREE.Material, p: number) => { const fs = formas(d).map((f) => { const b = new THREE.Box2().setFromPoints(f.getPoints()); return {f, x: b.min.x, y: (b.min.y + b.max.y) / 2}; }).sort((a, b) => a.x - b.x); return fs.map(({f}) => { const o = new THREE.Mesh(ext(f, p, 1.6), m); o.castShadow = true; g.add(o); return o; }); };
  const S = letras(LOGO.saudfarma, mB, 26), Pr = letras(LOGO.prime, mO, 14), Fa = letras(LOGO.farmacia, mB, 10), Ro = letras(LOGO.rodrigo, mB, 18);
  const fios = [[112, 519.5, 107, 4], [642, 519.5, 107, 4], [292, 584, 277, 3.4]].map(([x, y, w, h]) => { const o = new THREE.Mesh(ext(rr(x, y, w, h, 1.6), 3, 0.5), mO), c = (x + w / 2 - OX) * E; o.geometry.translate(-c, 0, 0); o.position.x = c; g.add(o); return o; });
  /** a: SaudFarma, b: Prime, c: Farmácia do, d: Rodrigo, f: fita (s). */
  const atualizar = (t: number, q: {a: number; b: number; c: number; d: number; f: number}) => {
    const sobe = (os: THREE.Mesh[], t0: number, st: number, dy: number, dur = 0.42) => os.forEach((o, i) => { const k = seg(t, t0 + i * st, t0 + i * st + dur, 0, 1, 'popOver'); o.visible = t > t0 + i * st; o.position.y = -dy * (1 - k); o.position.z = (1 - k) * 0.25; o.rotation.x = (1 - k) * -1.1; });
    sobe(S, q.a, 0.035, 0.13); sobe(Pr, q.b, 0.04, 0.05, 0.3); sobe(Fa, q.c, 0.018, 0.05, 0.3); sobe(Ro, q.d, 0.03, 0.09, 0.36);
    fios.forEach((o, i) => { const k = seg(t, q.b + 0.1 + (i === 2 ? 0.2 : 0), q.b + 0.45 + (i === 2 ? 0.2 : 0)); o.visible = k > 0; o.scale.x = Math.max(0.001, k); });
    const k = seg(t, q.f, q.f + 0.5, 0, 1, 'softInOut'), w = g.localToWorld(new THREE.Vector3((290 + 280 * k - OX) * E, 0, 0)); corte.constant = w.x; fita.visible = k > 0;
    cz.scale.setScalar(1 + 0.05 * treme(t, q.f + 0.42, 20, 8));
  };
  return {g, cz, atualizar};
};
