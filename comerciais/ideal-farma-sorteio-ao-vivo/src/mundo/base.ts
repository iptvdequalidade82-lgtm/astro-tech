import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {GLIFOS} from './glifos';
import {vestir, type Sup} from './superficies';

export const COR = {azul: '#0A86CE', azulEsc: '#0B4FA0', navy: '#0A1F5C', red: '#E5141B', redDeep: '#8E0A10', white: '#FFFFFF', creme: '#FFF3DF', yellow: '#FFC21A', verde: '#56B947', cinza: '#A9AEBB', preto: '#1C1F27'};
/** Todo módulo é função pura de t (s): o render é paralelo e fora de ordem. */
export interface Modulo {grupo: THREE.Object3D; atualizar(t: number): void}

const cache = new Map<string, THREE.MeshStandardMaterial>();
/** Material PBR com relevo, rugosidade e albedo da superfície pedida. */
export const mat = (cor: string, rug = 0.32, metal = 0, sup: Sup = 'plastico', esc = 1) => {
  const k = `${cor}|${rug}|${metal}|${sup}|${esc}`;
  if (!cache.has(k)) cache.set(k, vestir(new THREE.MeshStandardMaterial({color: cor, roughness: rug, metalness: metal}), sup, 0, esc));
  return cache.get(k)!;
};
/** Pintura com verniz: base levemente metálica e camada lisa por cima. */
export const laca = (cor: string, rug = 0.42, metal = 0.25) => {
  const k = `laca|${cor}|${rug}|${metal}`;
  if (!cache.has(k)) cache.set(k, vestir(new THREE.MeshPhysicalMaterial({color: cor, roughness: rug, metalness: metal, clearcoat: 1, clearcoatRoughness: 0.05}), 'plastico'));
  return cache.get(k)!;
};
/** Cor que emite acima de 1: é o que alimenta o brilho no acabamento. */
export const emite = (cor: string, k: number) => new THREE.MeshBasicMaterial({color: new THREE.Color(cor).multiplyScalar(k)});
export const CROMO = () => mat('#E8EDF4', 0.14, 1, 'metal');
export const OURO = () => mat('#FFC22E', 0.24, 0.9, 'metal');
export const luzPura = (cor: string) => new THREE.MeshBasicMaterial({color: cor});

export const sombra = <O extends THREE.Object3D>(o: O, recebe = true) => {
  o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = recebe; } });
  return o;
};
export const malha = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const caixa = (w: number, h: number, d: number, r: number, m: THREE.Material, x = 0, y = 0, z = 0) => malha(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
/** Ruído fixo por índice, 0..1. */
export const ale = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

const formas = (d: string, e: number, ex: number, dx: number) => {
  const sp = new THREE.ShapePath();
  for (const [, c, r] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = r.trim() ? r.trim().split(/ +/).map(Number) : [];
    const p = n.map((v, i) => (i % 2 ? v * e * ex : (v - dx) * e));
    if (c === 'M') sp.moveTo(p[0], p[1]);
    else if (c === 'L') sp.lineTo(p[0], p[1]);
    else if (c === 'Q') sp.quadraticCurveTo(p[0], p[1], p[2], p[3]);
    else if (c === 'C') sp.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]);
  }
  // A fonte é TrueType: contorno externo em sentido horário
  return sp.toShapes(false);
};
export type Letra = {o: THREE.Group; x: number; i: number; w: number};
export type Texto = {grupo: THREE.Group; letras: Letra[]; alt: number; larg: number};
/** Letras 3D separadas, base em y=0, centradas em x. estica = altura extra; contorno = casca de outra cor atrás. */
export const texto3D = (str: string, o: {larg?: number; cap?: number; estica?: number; prof?: number; frente: THREE.Material; lado: THREE.Material; contorno?: THREE.Material; track?: number}): Texto => {
  const {estica = 1, prof = 0.6, track = -8} = o;
  const cs = [...str]; let x = 0;
  const pos = cs.map((c) => { if (c === ' ') { const p = x; x += 250; return p; } const p = x; x += GLIFOS[c].a + track; return p; });
  const total = x - track;
  const e = o.larg ? o.larg / total : o.cap! / 700;
  const cap = 700 * e * estica;
  const grupo = new THREE.Group(); const letras: Letra[] = [];
  const b = Math.min(0.075, cap * 0.045);
  cs.forEach((c, i) => {
    if (c === ' ') return;
    const a = GLIFOS[c].a, f = formas(GLIFOS[c].d, e, estica, a / 2);
    const g = new THREE.Group();
    g.add(malha(new THREE.ExtrudeGeometry(f, {depth: prof, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b * 0.6, bevelSegments: 3, curveSegments: 7}), [o.frente, o.lado], 0, 0, -prof / 2));
    if (o.contorno) g.add(malha(new THREE.ExtrudeGeometry(f, {depth: prof * 0.6, bevelEnabled: true, bevelThickness: b * 0.7, bevelSize: b, bevelOffset: cap * 0.075, bevelSegments: 2, curveSegments: 6}), o.contorno, 0, 0, -prof / 2 - prof * 0.16));
    const px = (pos[i] + a / 2 - total / 2) * e;
    g.position.x = px; grupo.add(g); letras.push({o: g, x: px, i: letras.length, w: a * e});
  });
  sombra(grupo);
  return {grupo, letras, alt: cap, larg: total * e};
};

/** Foto recortada em pé, base em y=0. */
export const cartao = (tex: THREE.Texture, w: number, h: number) => {
  const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0);
  return malha(g, matFoto(tex));
};
const fotos = new Map<THREE.Texture, THREE.MeshBasicMaterial>();
export const matFoto = (tex: THREE.Texture) => {
  if (!fotos.has(tex)) fotos.set(tex, new THREE.MeshBasicMaterial({map: tex, alphaTest: 0.45, alphaToCoverage: true, side: THREE.DoubleSide, color: '#F4F2F2'}));
  return fotos.get(tex)!;
};

/** Bezier cúbica monótona por chaves [tempo, valor]: passa por todas sem passar do ponto. */
export const trilho = (ch: [number, number][]) => {
  const n = ch.length, h: number[] = [], dl: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) { h[i] = ch[i + 1][0] - ch[i][0]; dl[i] = (ch[i + 1][1] - ch[i][1]) / h[i]; }
  m[0] = dl[0]; m[n - 1] = dl[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = dl[i - 1] * dl[i] <= 0 ? 0 : (3 * (h[i - 1] + h[i])) / ((2 * h[i] + h[i - 1]) / dl[i - 1] + (h[i] + 2 * h[i - 1]) / dl[i]);
  return (t: number) => {
    if (t <= ch[0][0]) return ch[0][1];
    if (t >= ch[n - 1][0]) return ch[n - 1][1];
    let i = 0; while (t > ch[i + 1][0]) i++;
    const u = (t - ch[i][0]) / h[i], u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ch[i][1] + (u3 - 2 * u2 + u) * h[i] * m[i] + (-2 * u3 + 3 * u2) * ch[i + 1][1] + (u3 - u2) * h[i] * m[i + 1];
  };
};
