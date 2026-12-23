import * as THREE from 'three';
import {seg} from '../lib/tempo';
import {BOCA_LOGO, COVINHAS, COVINHA_ESPESSURA, OLHOS_LOGO, ROSTO_LOGO} from '../marca/logo';
import {BOCA, OLHOS} from './rota';
import {COR} from '../config';
import {matChao, TINTA} from './materiais';

/** Formas chapadas do chão. As do rosto terminam EXATAMENTE no traçado de src/marca/logo.ts, para casar com o 2D. */
const K = 31 / ROSTO_LOGO.rx;
type XZ = [number, number];
const doLogo = (x: number, y: number): XZ => [(x - ROSTO_LOGO.cx) * K, (y - ROSTO_LOGO.cy) * K];
const numeros = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const cubica = (p: number[]) => {
  const v = (i: number) => {const [x, z] = doLogo(p[i], p[i + 1]); return new THREE.Vector2(x, z);};
  return new THREE.CubicBezierCurve(v(0), v(2), v(4), v(6));
};

/** Fita com N pares de bordas; `por(i)` devolve borda de cima (lado -Z) e de baixo. */
const fita = (n: number, material: THREE.Material, y: number, fase: (i: number) => number) => {
  const g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(n * 6), 3), nor = new Float32Array(n * 6), fa = new Float32Array(n * 2), idx: number[] = [];
  for (let i = 0; i < n; i++) {nor[i * 6 + 1] = nor[i * 6 + 4] = 1; fa[i * 2] = fa[i * 2 + 1] = fase(i); if (i < n - 1) {const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);}}
  g.setAttribute('position', pos); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('fase', new THREE.BufferAttribute(fa, 1)); g.setIndex(idx);
  const m = new THREE.Mesh(g, material); m.receiveShadow = true; m.frustumCulled = false; m.position.y = y;
  return {m, por(i: number, a: XZ, b: XZ) {pos.setXYZ(i * 2, a[0], 0, a[1]); pos.setXYZ(i * 2 + 1, b[0], 0, b[1]);}, pronto() {pos.needsUpdate = true;}};
};
/** Bordas de uma fita de meia-largura l ao longo de uma curva, com pontas redondas. */
const bordas = (c: THREE.Curve<THREE.Vector3>, n: number, l: number, de = 0, ate = 1): [XZ, XZ][] => {
  const L = c.getLength() * (ate - de), r: [XZ, XZ][] = [], pts = 9;
  for (let i = 0; i < n; i++) {
    let s: number, w = l;
    if (i < pts) {const a = (i / pts) * Math.PI / 2; s = -l * Math.cos(a); w = l * Math.sin(a);} else if (i >= n - pts) {const a = ((n - 1 - i) / pts) * Math.PI / 2; s = L + l * Math.cos(a); w = l * Math.sin(a);} else s = ((i - pts) / (n - 1 - 2 * pts)) * L;
    const u = Math.min(1, Math.max(0, de + (s / L) * (ate - de))), p = c.getPointAt(u), t = c.getTangentAt(u), fora = s < 0 ? s : s > L ? s - L : 0;
    const x = p.x + t.x * fora, z = p.z + t.z * fora;
    r.push([[x + t.z * w, z - t.x * w], [x - t.z * w, z + t.x * w]]);
  }
  return r;
};
const mix = (a: XZ, b: XZ, k: number): XZ => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

export const curva = (...p: XZ[]) => new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');

/** Estrada → boca: a largura constante afina nas pontas e engorda no meio, até virar a boca do logo. */
export const criarBoca = () => {
  const N = 150, d = numeros(BOCA_LOGO); // M a, C b c d, L e, C f g h
  const cima = cubica(d.slice(0, 8)), baixo = cubica(d.slice(8, 16));
  const f = fita(N, matChao(TINTA.azul, COR.azul), 0.05, () => 0), rua = bordas(BOCA, N, 1.5);
  const fim = rua.map((_, i): [XZ, XZ] => {const u = i / (N - 1), a = cima.getPointAt(u), b = baixo.getPointAt(1 - u); return [[a.x, a.y], [b.x, b.y]];});
  let antes = -1;
  return {malha: f.m, atualizar(t: number) {
    const k = seg(t, 16.35, 17.1, 0, 1, 'softInOut');
    if (k === antes) return; antes = k;
    rua.forEach((r, i) => f.por(i, mix(r[0], fim[i][0], k), mix(r[1], fim[i][1], k)));
    f.pronto();
  }};
};
/** Rua ou calçada comum: some afinando até zero. */
export const criarFita = (c: THREE.Curve<THREE.Vector3>, larg: number, cor: string, y: number, sai: number, de = 0, ate = 1) => {
  const n = Math.max(30, Math.round(c.getLength() * 1.6)), f = fita(n, matChao(cor, COR.amarelo), y, () => 0), b = bordas(c, n, larg / 2, de, ate);
  let antes = -1;
  return {malha: f.m, atualizar(t: number) {
    const k = seg(t, sai, sai + 0.42, 1, 0, 'accelExit');
    f.m.visible = k > 0;
    if (k === antes) return; antes = k;
    b.forEach(([p, q], i) => {const m = mix(p, q, 0.5); f.por(i, mix(m, p, k), mix(m, q, k));});
    f.pronto();
  }};
};
/** Anel do rosto. Antes é o calçadão claro em volta da cidade; o azul corre de baixo para os dois lados. */
export const criarAnel = (cor: string) => {
  const n = 181, m = matChao(cor, COR.azul), e = ROSTO_LOGO.espessura * K;
  const f = fita(n, m, 0.035, (i) => Math.abs(i / (n - 1) - 0.5) * 2);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 - (i / (n - 1)) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    f.por(i, [c * (31 - e), s * (ROSTO_LOGO.ry * K - e)], [c * 31, s * ROSTO_LOGO.ry * K]);
  }
  f.pronto();
  return {malha: f.m, atualizar(t: number) {m.pinta.value = seg(t, 16.3, 16.86, 0, 1, 'softInOut');}};
};
/** Lago → olho: margem ondulada de água clara vira elipse azul. */
export const criarLago = (i: number) => {
  const n = 48, o = OLHOS[i], L = OLHOS_LOGO[i], mAgua = matChao(TINTA.agua, COR.azul), [cx, cz] = doLogo(L.cx, L.cy), giro = (L.giro * Math.PI) / 180;
  const g = new THREE.CircleGeometry(1, n); g.rotateX(-Math.PI / 2); g.setAttribute('fase', new THREE.BufferAttribute(new Float32Array(n + 2), 1));
  const agua = new THREE.Mesh(g, mAgua); agua.receiveShadow = true; agua.position.y = 0.09;
  const areia = new THREE.Mesh(g.clone(), matChao(TINTA.parede, COR.amarelo)); areia.receiveShadow = true; areia.position.y = 0.065;
  const lado = i ? -1 : 1;
  const forma = (malha: THREE.Mesh, k: number, folga: number, escala: number) => {
    const p = malha.geometry.attributes.position;
    p.setXYZ(0, (o.x + lado * 0.5) * (1 - k) + cx * k, 0, o.z * (1 - k) + cz * k);
    for (let j = 0; j <= n; j++) {
      const a = -(j / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const r = 1 + 0.13 * Math.sin(2 * a + 0.8 + i * 2.1) + 0.08 * Math.sin(3 * a + i);
      const lx = o.x + lado * 0.5 + c * r * (o.rx * 1.55 + folga) * escala, lz = o.z + s * r * (o.rz * 0.86 + folga) * escala;
      const ex = c * L.rx * K, ez = s * L.ry * K, fx = cx + ex * Math.cos(giro) - ez * Math.sin(giro), fz = cz + ex * Math.sin(giro) + ez * Math.cos(giro);
      p.setXYZ(j + 1, lx + (fx - lx) * k, 0, lz + (fz - lz) * k);
    }
    p.needsUpdate = true;
  };
  return {malhas: [areia, agua], atualizar(t: number) {
    const k = seg(t, 16.34, 16.88, 0, 1, 'softInOut'), s = seg(t, 16.35, 16.75, 1, 0, 'accelExit');
    forma(agua, k, 0, 1); areia.visible = s > 0; forma(areia, 0, 0.45, s);
    mAgua.pinta.value = seg(t, 16.44, 16.84, 0, 1, 'softInOut');
  }};
};
/** Covinhas da boca: só existem no fim. */
export const criarCovinhas = () => COVINHAS.map((d) => {
  const q = cubica(numeros(d)), c = curva(...Array.from({length: 9}, (_, i): XZ => {const p = q.getPointAt(i / 8); return [p.x, p.y];}));
  const n = 40, f = fita(n, matChao(COR.azul, COR.azul), 0.07, () => 0), b = bordas(c, n, (COVINHA_ESPESSURA / 2) * K);
  return {malha: f.m, atualizar(t: number) {
    const k = seg(t, 16.8, 17.1, 0, 1, 'softLand'); f.m.visible = k > 0;
    const m = mix(b[20][0], b[20][1], 0.5); b.forEach(([p, r], i) => f.por(i, mix(m, p, k), mix(m, r, k))); f.pronto();
  }};
});
/** Canteiro/gramado/praça chapado, de contorno livre. */
export const criarTerreno = (forma: THREE.Shape, cor: string, x: number, z: number, y: number, sai: number) => {
  const g = new THREE.ShapeGeometry(forma, 14); g.rotateX(-Math.PI / 2); g.setAttribute('fase', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1));
  const m = new THREE.Mesh(g, matChao(cor, COR.amarelo)); m.receiveShadow = true; m.position.set(x, y, z);
  return {malha: m, atualizar(t: number) {const k = seg(t, sai, sai + 0.42, 1, 0, 'accelExit'); m.visible = k > 0; m.scale.set(k || 1e-4, 1, k || 1e-4);}};
};
