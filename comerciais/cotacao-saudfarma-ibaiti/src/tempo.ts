import {EASE, type EaseName} from './motion';
export const seg = (t: number, a: number, b: number, de = 0, ate = 1, ease: EaseName = 'softLand') => de + (ate - de) * (t <= a ? 0 : t >= b ? 1 : EASE[ease]((t - a) / (b - a)));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Chaves [tempo, valor, curva do trecho que termina na chave]. */
export const chaves = (t: number, k: [number, number, EaseName?][]) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return seg(t, k[i - 1][0], k[i][0], k[i - 1][1], k[i][1], k[i][2] ?? 'softInOut'); return k[k.length - 1][1]; };
/** Tremor de impacto: 1 no instante a, some rápido, oscilando. */
export const treme = (t: number, a: number, f = 26, d = 9) => (t < a ? 0 : Math.exp(-(t - a) * d) * Math.cos((t - a) * f));
/** Queda livre: 0 enquanto alto, 1 no chão em `a`. */
export const queda = (t: number, a: number, dur = 0.34) => { const k = Math.max(0, Math.min(1, (t - a + dur) / dur)); return k * k; };
