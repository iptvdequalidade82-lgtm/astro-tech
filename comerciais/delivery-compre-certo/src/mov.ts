import {Easing} from 'remotion';
export const E = {
  pousa: Easing.bezier(0.16, 1, 0.3, 1), // entrada: chega e assenta
  sai: Easing.bezier(0.6, 0, 0.9, 0.35), // saída e queda
  cruza: Easing.bezier(0.65, 0, 0.2, 1), // câmera
  deriva: Easing.bezier(0.35, 0.1, 0.5, 1),
};
export const c01 = (v: number) => Math.min(1, Math.max(0, v));
export const vai = (t: number, a: number, dur: number, de: number, para: number, e = E.pousa) => de + (para - de) * e(c01((t - a) / dur));
/** Mola com um único rebote: 0 -> 1. */
export const mola = (t: number, a: number, w = 13, z = 0.55) => {
  const x = t - a; if (x <= 0) return 0; const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + ((z * w) / wd) * Math.sin(wd * x));
};
/** Tranco que morre rápido, para impacto. */
export const tranco = (t: number, a: number, amp: number, dur = 0.45) => {
  const x = t - a; if (x < 0 || x > dur) return 0; return amp * Math.exp(-x * 9) * Math.cos(x * 62);
};
/** matrix3d que leva o retângulo w×h aos 4 cantos (TL, TR, BR, BL). */
export const cantos = (w: number, h: number, q: [number, number][]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const D = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / D, k = (dx1 * dy3 - dx3 * dy1) / D;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
};
