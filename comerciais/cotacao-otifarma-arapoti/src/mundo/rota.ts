import {P} from '../config';
import {trilho} from './base';
type V = [number, number, number];
export const RAIO = 0.95;
export const BUMPERS: {c: [number, number]; cor: string; hits: number[]}[] = [
  {c: [-3.5, -17], cor: '#F0323C', hits: []}, {c: [3.5, -20.5], cor: '#FF8A1F', hits: []}, {c: [-3.5, -26], cor: '#8B4DE0', hits: []}, {c: [3.5, -29.5], cor: '#F2489A', hits: []}];
export const FLIP1 = 2.62, FLIP2 = P.faca + 0.05, DISCO: V = [0, 2.2, -53.5], TOQUE = P.oti;
/** Toques nas farmácias, no ritmo da fala: [tempo, farmácia]. */
const seq: [number, number][] = [[2.98, 0], [P.de1, 1], [P.farmacia1 + 0.04, 2], [3.86, 1], [P.farmacia2 + 0.02, 3], [4.52, 2]];
seq.forEach(([t, i]) => BUMPERS[i].hits.push(t));
const ini: [number, number] = [0, 4.6], fim: [number, number] = [0, -37.6];
const contato = seq.map(([, i], k) => {
  const c = BUMPERS[i].c, a = k ? BUMPERS[seq[k - 1][1]].c : ini, b = k < seq.length - 1 ? BUMPERS[seq[k + 1][1]].c : fim;
  const u = (p: number[]) => {const x = p[0] - c[0], z = p[1] - c[1], l = Math.hypot(x, z); return [x / l, z / l];};
  const ua = u(a), ub = u(b), x = ua[0] + ub[0], z = ua[1] + ub[1], l = Math.hypot(x, z) || 1;
  return [c[0] + (x / l) * 3.0, c[1] + (z / l) * 3.0];
});
export const HITS = seq.map(([t, i], k) => ({t, i, x: contato[k][0], z: contato[k][1]}));
/** [tempo, x, y, z, altura do arco que CHEGA aqui] */
type K = [number, number, number, number, number];
const papel: K[] = [[2.52, 0, RAIO, ini[1], 0], [FLIP1, 0, RAIO, ini[1], 0], ...HITS.map((h): K => [h.t, h.x, RAIO, h.z, 0.7]), [FLIP2, fim[0], RAIO, fim[1], 0.5],
  [TOQUE, 0, 4.15, -55.2, 7.5], [TOQUE + 0.42, 0.9, 4.15, -55.2, 2.4], [TOQUE + 0.76, -0.4, 4.15, -55.2, 1.4], [TOQUE + 1.02, 0, 4.15, -55.2, 0.7], [P.mandar - 0.4, 0, 4.15, -55.2, 0.05], [P.mandar + 0.2, -2.55, 3.9, -72, 5.5]];
export const ITENS_T = [P.confere, P.confere + 0.27, P.itens, P.itens + 0.27];
export const ITENS_X = [-3.75, -1.25, 1.25, 3.75];
export const SAIDA = P.whats + 0.2, BATE = P.informa, PULO = P.compra + 0.32, BOTAO = P.confirma, VIRA = P.pedido;
const verde: K[] = [[SAIDA, 1.6, 6.4, -76.4, 0], [P.nossa, 0, RAIO, -91, 3], ...ITENS_T.map((t, i): K => [t, ITENS_X[i], RAIO, -95.6, i ? 1.8 : 1.2]), [BATE, 1.5, RAIO, -114.4, 1.5],
  [P.quanto, -2.6, RAIO, -111.5, 1.2], [P.fica + 0.1, -1.2, RAIO, -114.4, 0.8], [P.compra, 0, RAIO, -111, 1.4], [PULO, 0, RAIO, -110.6, 0.3], [P.gostou + 0.42, 0, RAIO, -128, 11], [P.voce, 0, RAIO, -130.5, 1.8], [BOTAO, 0, 3.0, -136, 6], [VIRA, 0, 3.4, -136, 3.4]];
export const LANDS = [P.gostou + 0.42, P.voce];
const sacola: K[] = [[VIRA, 0, 2.4, -136, 0], [P.combina - 0.02, 0, 2.2, -136, 0.6], [P.combina + 0.3, 2.4, 0.2, -143.5, 3.2], [P.entrega, -1.8, 0.2, -152.5, 3], [P.casa, 0, 0.7, -157.6, 4.6], [P.casa + 0.3, 0, 0.7, -157.6, 0.7]];
export const HOPS = [P.combina + 0.3, P.entrega, P.casa];
const em = (r: K[]) => (t: number): V => {
  if (t <= r[0][0]) return [r[0][1], r[0][2], r[0][3]];
  for (let i = 1; i < r.length; i++) if (t <= r[i][0]) {
    const a = r[i - 1], b = r[i], u = (t - a[0]) / (b[0] - a[0]);
    return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + 4 * b[4] * u * (1 - u), a[3] + (b[3] - a[3]) * u];
  }
  const f = r[r.length - 1]; return [f[1], f[2], f[3]];
};
export const posPapel = em(papel), posVerde = em(verde), posSacola = em(sacola);
/** Câmera: foco (x, y, z), distância e inclinação em graus. */
export const cam = {
  z: trilho([[0, -1.6], [2.4, -2.2], [2.64, -2.7], [3.02, -15], [3.6, -23], [4.6, -31], [5.2, -40], [P.oti - 0.1, -54.4], [7.0, -55.2], [P.mandar + 0.1, -76], [P.whats + 0.35, -77.6], [P.nossa + 0.3, -97.4], [P.itens + 0.3, -98.6], [P.informa + 0.25, -119.6], [P.compra + 0.15, -120.2], [P.gostou + 0.45, -135.4], [P.pedido, -136.8], [P.entrega, -154.4], [P.casa + 0.35, -156], [P.oti2 + 0.1, -186], [23.6, -186.01]]),
  y: trilho([[0, 0.8], [2.4, 0.6], [5.2, 0.5], [6, 1.6], [7.8, 2], [10.4, 2.2], [11.3, 0.6], [12.4, 0.8], [13, 2.6], [14, 2.6], [14.9, 1], [17, 1.2], [18.2, 1.6], [P.oti2 + 0.1, 11.6], [23.6, 11.7]]),
  d: trilho([[0, 27.4], [0.5, 27.6], [2.4, 28], [3, 31], [4.8, 31], [6.1, 30], [7, 28.6], [8, 31], [10.3, 29.6], [11.3, 31], [12.4, 30], [13, 31], [14, 29.8], [14.9, 31], [16.4, 29.6], [17.4, 32], [18.2, 30.5], [P.oti2 + 0.15, 37.5], [23.6, 35.6]]),
  p: trilho([[0, 50], [2.4, 46], [3.4, 50], [5, 47], [6.1, 44], [11, 45], [14, 41], [15, 45], [17.4, 40], [18.2, 37], [P.oti2 + 0.15, 1], [23.6, 0]]),
};
