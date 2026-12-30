import {EASE, type EaseName} from './motion';
/** Anima de `de` até `ate` entre os segundos a e b, com clamp. */
export const seg = (t: number, a: number, b: number, de = 0, ate = 1, ease: EaseName = 'softLand') =>
  de + (ate - de) * (t <= a ? 0 : t >= b ? 1 : EASE[ease]((t - a) / (b - a)));
export const mistura = (a: number, b: number, k: number) => a + (b - a) * k;
