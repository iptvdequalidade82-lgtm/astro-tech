import {M} from '../tempos';
import {seg} from '../lib/tempo';
/** Cúbica monótona: passa nas chaves e não inventa vaivém. */
export const curva = (pares: [number, number][]) => {
  const ts = pares.map((p) => p[0]), vs = pares.map((p) => p[1]), n = ts.length, d = vs.slice(1).map((v, i) => (v - vs[i]) / (ts[i + 1] - ts[i]));
  const m = vs.map((_, i) => {
    if (i === 0) return d[0]; if (i === n - 1) return 0; if (d[i - 1] * d[i] <= 0) return 0;
    const h0 = ts[i] - ts[i - 1], h1 = ts[i + 1] - ts[i], a = 2 * h1 + h0, b = h1 + 2 * h0; return (a + b) / (a / d[i - 1] + b / d[i]);
  });
  return (t: number) => {
    if (t <= ts[0]) return vs[0]; if (t >= ts[n - 1]) return vs[n - 1];
    let i = 0; while (t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], x = (t - ts[i]) / h, x2 = x * x, x3 = x2 * x;
    return (2 * x3 - 3 * x2 + 1) * vs[i] + (x3 - 2 * x2 + x) * h * m[i] + (3 * x2 - 2 * x3) * vs[i + 1] + (x3 - x2) * h * m[i + 1];
  };
};
export const LETREIRO_Z = 22, LOMBADA_Z = 52, CASA_Z = -2.7;
export const chao = (z: number) => {const k = (z - LOMBADA_Z) / 5; return Math.abs(k) < 1 ? 1.15 * Math.cos((k * Math.PI) / 2) ** 2 : 0;};
export const sofaZ = curva([[0, 0.6], [0.55, 9], [M.bate, LETREIRO_Z], [2.3, 47], [3.1, 70], [M.freia, 90], [4.2, 95.6], [4.45, 96.4], [M.volta, 96.6], [5.15, 92], [5.95, 24], [6.3, 2], [M.pousa, CASA_Z]]);
export const motoZ = curva([[M.arranca, 101], [12.35, 93], [12.9, 68], [13.25, 50.5], [13.75, 27], [14.2, 10], [14.5, 4.6], [14.62, 4.3]]);
const achar = (f: (t: number) => number, z: number, a: number, b: number) => {const s = f(b) > f(a) ? 1 : -1; for (let i = 0; i < 40; i++) {const m = (a + b) / 2; if ((f(m) - z) * s < 0) a = m; else b = m;} return a;};
/** Voo na lombada: sai no topo, cai no asfalto. */
const voo = (f: (t: number) => number, a: number, b: number, dur: number, alto: number) => {
  const sai = achar(f, LOMBADA_Z, a, b), cai = sai + dur;
  return {sai, cai, y: (t: number) => {const u = (t - sai) / dur; return u > 0 && u < 1 ? Math.max(chao(f(t)), 1.15 * (1 - u) + 4 * alto * u * (1 - u)) : chao(f(t));}};
};
export const vooSofa = voo(sofaZ, 2, 3, 0.72, 1.7), vooMoto = voo(motoZ, 13, 13.6, 0.55, 1.6);
const vel = (f: (t: number) => number) => (t: number) => (f(t + 0.02) - f(t - 0.02)) / 0.04;
export const sofaV = vel(sofaZ), motoV = vel(motoZ);
/** Amassa e volta: 1 no impacto, some em ~0,4 s balançando. */
export const mola = (t: number, t0: number, dur = 0.5) => {const u = (t - t0) / dur; return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI * 3) * (1 - u) ** 2;};
export const naJanela = (t: number, a: number, b: number, sobe = 0.12, desce = 0.12) => seg(t, a, a + sobe, 0, 1, 'softInOut') * seg(t, b, b + desce, 1, 0, 'softInOut');
