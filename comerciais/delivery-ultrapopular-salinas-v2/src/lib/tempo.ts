import {EASE, type EaseName} from './motion';
export const seg = (t: number, a: number, b: number, de = 0, ate = 1, ease: EaseName = 'softLand') =>
  de + (ate - de) * (t <= a ? 0 : t >= b ? 1 : EASE[ease]((t - a) / (b - a)));
type K<V> = [number, V, EaseName?];
/** Chaves em segundos; a ease pertence ao trecho que termina na chave. Aceita números ou vetores. */
export const kf = (t: number, k: K<number>[]): number => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return seg(t, k[i - 1][0], k[i][0], k[i - 1][1], k[i][1], k[i][2] ?? 'softInOut');
  return k[k.length - 1][1];
};
export const kv = (t: number, k: K<number[]>[]) => k[0][1].map((_, j) => kf(t, k.map(([a, v, e]) => [a, v[j], e] as K<number>)));
/** Balanço amortecido que começa em t0 (pêndulo empurrado). */
export const bal = (t: number, t0: number, amp: number, w = 7, d = 1.7) => (t < t0 ? 0 : amp * Math.exp(-d * (t - t0)) * Math.sin(w * (t - t0)));
/** Surge do nada com um único tipo de rebote. */
export const pop = (t: number, a: number, dur = 0.42) => seg(t, a, a + dur, 0, 1, 'popOver');
