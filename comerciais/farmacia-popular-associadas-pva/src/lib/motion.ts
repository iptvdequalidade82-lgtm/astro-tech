import {Easing, interpolate, spring} from 'remotion';
import {FPS} from '../config';

/** Uma curva por papel. Personalidade da peça: lúdica contida (rebote só no pouso das etiquetas). */
export const EASE = {
  land: Easing.bezier(0.16, 1, 0.3, 1), // texto e painel entrando (12 f)
  exit: Easing.bezier(0.55, 0, 0.9, 0.35), // saída (6 a 9 f)
  inOut: Easing.bezier(0.76, 0, 0.24, 1), // câmera e transição
  soft: Easing.bezier(0.45, 0, 0.2, 1),
  cruise: Easing.bezier(0.35, 0.3, 0.65, 0.7), // deriva da cena inteira
};
type E = (t: number) => number;
export const tw = (f: number, a: number, b: number, from: number, to: number, ease: E = EASE.land) =>
  interpolate(f, [a, b], [from, to], {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const prog = (f: number, a: number, b: number, ease: E = EASE.land) => tw(f, a, b, 0, 1, ease);
/** Pouso com leve rebote: etiquetas e objetos 3D. */
export const pop = (f: number, start: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
  spring({frame: f - start, fps: FPS, config: {damping: cfg.damping ?? 14, stiffness: cfg.stiffness ?? 190, mass: cfg.mass ?? 0.8}});
/** Pêndulo amortecido, em graus: etiqueta pendurada que levou um tranco em `start`. */
export const pendulo = (f: number, start: number, amp = 14, periodo = 22, cai = 26) =>
  f < start ? 0 : amp * Math.exp(-(f - start) / cai) * Math.sin(((f - start) / periodo) * Math.PI * 2);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
