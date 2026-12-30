import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {GLIFOS} from './glifos';
import {seg} from '../lib/tempo';
export const COR = {azul: '#2F80E4', azulClaro: '#63AEFF', azulFundo: '#123F96', noite: '#0A2A6B', verde: '#2FA56F', verdeVivo: '#25D366', branco: '#FFFFFF', amarelo: '#FFCE1F', vermelho: '#F0323C', laranja: '#FF8A1F', roxo: '#8B4DE0', rosa: '#F2489A', gelo: '#E9F3FF'};
/** Todo módulo é função pura de t (s): o render é paralelo e fora de ordem. */
export interface Modulo {grupo: THREE.Object3D; atualizar(t: number): void}
const cache = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (cor: string, rug = 0.32, metal = 0) => {
  const k = `${cor}|${rug}|${metal}`;
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({color: cor, roughness: rug, metalness: metal}));
  return cache.get(k)!;
};
export const luz = (cor: string) => new THREE.MeshBasicMaterial({color: cor});
export const sombra = <O extends THREE.Object3D>(o: O, recebe = true) => {o.traverse((m) => {if ((m as THREE.Mesh).isMesh) {m.castShadow = true; m.receiveShadow = recebe;}}); return o;};
export const malha = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) => {const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o;};
export const caixa = (w: number, h: number, d: number, r: number, m: THREE.Material, x = 0, y = 0, z = 0) => malha(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
export const ale = (i: number, k = 0) => {const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v);};
export const tela = (w: number, h: number, f: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const formas = (d: string, e: number, dx: number) => {
  const sp = new THREE.ShapePath();
  for (const [, c, r] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const p = (r.trim() ? r.trim().split(/ +/).map(Number) : []).map((v, i) => (i % 2 ? v * e : (v - dx) * e));
    if (c === 'M') sp.moveTo(p[0], p[1]); else if (c === 'L') sp.lineTo(p[0], p[1]); else if (c === 'Q') sp.quadraticCurveTo(p[0], p[1], p[2], p[3]);
  }
  return sp.toShapes(false);
};
/** Palavra 3D em pé: letras separadas, base em y=0, casca azul-marinho. Entra letra a letra e some murchando para a mesa. */
export const palavra = (str: string, o: {cap: number; larg?: number; cor: string; lado?: string; casca?: string; x?: number; y?: number; z: number; entra: number; sai?: number; segue?: (t: number) => number; tomba?: number; passo?: number}): Modulo => {
  let x = 0; const cs = [...str]; const pos = cs.map((c) => {const p = x; x += c === ' ' ? 260 : GLIFOS[c].a + 14; return p;});
  const e = Math.min(o.cap / 700, (o.larg ?? 10.6) / x), cap = e * 700, prof = cap * 0.28, b = cap * 0.03;
  const grupo = new THREE.Group(), frente = new THREE.MeshStandardMaterial({color: o.cor, roughness: 0.35, emissive: o.cor, emissiveIntensity: 0.2}), lado = mat(o.lado ?? COR.noite), casca = mat(o.casca ?? '#071C4E', 0.8);
  const L: THREE.Group[] = [];
  cs.forEach((c, i) => {
    if (c === ' ') return;
    const a = GLIFOS[c].a, f = formas(GLIFOS[c].d, e, a / 2), g = new THREE.Group();
    g.add(malha(new THREE.ExtrudeGeometry(f, {depth: prof, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b * 0.5, bevelSegments: 2, curveSegments: 6}), [frente, lado], 0, 0, 0));
    g.add(malha(new THREE.ExtrudeGeometry(f, {depth: prof * 0.7, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: cap * 0.075, bevelSegments: 2, curveSegments: 5}), casca, 0, 0, -prof * 0.12));
    g.position.x = (pos[i] + a / 2 - x / 2) * e; grupo.add(g); L.push(g);
  });
  sombra(grupo, false); grupo.position.set(o.x ?? 0, o.y ?? 0.1, o.z);
  const tomba = o.tomba ?? -0.62, passo = o.passo ?? 0.022;
  return {grupo, atualizar(t) {
    const sai = o.sai ?? 1e9; grupo.visible = t > o.entra - 0.1 && t < sai + 0.45; if (!grupo.visible) return; if (o.segue) grupo.position.z = o.segue(t) + o.z;
    L.forEach((g, i) => {
      const a = o.entra - 0.07 + i * passo, k = seg(t, a, a + 0.34, 0, 1, 'popOver'), s = seg(t, sai + i * 0.012, sai + 0.24 + i * 0.012, 1, 0, 'accelExit');
      g.scale.setScalar(Math.max(0.0001, Math.min(1, k * 1.2) * s)); g.scale.y = Math.max(0.0001, k * s);
      g.rotation.x = tomba + seg(t, a, a + 0.3, -0.9, 0, 'softLand'); g.position.y = Math.sin(t * 2.2 + i * 0.5) * 0.05;
    });
  }};
};
/** Curva cúbica monótona por chaves [tempo, valor]. */
export const trilho = (ch: [number, number][]) => {
  const n = ch.length, h: number[] = [], dl: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) {h[i] = ch[i + 1][0] - ch[i][0]; dl[i] = (ch[i + 1][1] - ch[i][1]) / h[i];}
  m[0] = dl[0]; m[n - 1] = dl[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = dl[i - 1] * dl[i] <= 0 ? 0 : (3 * (h[i - 1] + h[i])) / ((2 * h[i] + h[i - 1]) / dl[i - 1] + (h[i] + 2 * h[i - 1]) / dl[i]);
  return (t: number) => {
    if (t <= ch[0][0]) return ch[0][1]; if (t >= ch[n - 1][0]) return ch[n - 1][1];
    let i = 0; while (t > ch[i + 1][0]) i++;
    const u = (t - ch[i][0]) / h[i], u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ch[i][1] + (u3 - 2 * u2 + u) * h[i] * m[i] + (-2 * u3 + 3 * u2) * ch[i + 1][1] + (u3 - u2) * h[i] * m[i + 1];
  };
};
/** Batida: 0 antes, salta a 1 no toque e decai. */
export const golpe = (t: number, em: number, dur = 0.3) => (t < em || t > em + dur ? 0 : Math.pow(1 - (t - em) / dur, 2));
