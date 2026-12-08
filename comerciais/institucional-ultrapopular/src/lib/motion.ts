import {Easing, interpolate, spring} from 'remotion';
import {FPS} from '../config';

/** Curvas da peça. Nada linear, exceto o push de câmera contínuo. */
export const EASE = {
  out: Easing.bezier(0.22, 1, 0.36, 1), // entrada padrão (expo-like)
  in: Easing.bezier(0.55, 0, 0.78, 0.2), // saída rápida
  inOut: Easing.bezier(0.76, 0, 0.24, 1), // transições / morph
  snap: Easing.bezier(0.16, 1, 0.3, 1),
  soft: Easing.bezier(0.45, 0, 0.2, 1),
};

type E = (t: number) => number;

/** interpolate com clamp e curva. */
export const tw = (f: number, a: number, b: number, from: number, to: number, ease: E = EASE.out) =>
  interpolate(f, [a, b], [from, to], {
    easing: ease,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** Progresso 0→1 entre a e b. */
export const prog = (f: number, a: number, b: number, ease: E = EASE.out) => tw(f, a, b, 0, 1, ease);

/** Spring de entrada: assenta rápido, com no máximo ~2% de overshoot (nada de quique de desenho animado). */
export const pop = (f: number, start: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
  spring({
    frame: f - start,
    fps: FPS,
    config: {damping: Math.max(19, cfg.damping ?? 19), stiffness: cfg.stiffness ?? 170, mass: cfg.mass ?? 0.9},
  });

/** Spring sem overshoot visível (assentamento suave). */
export const settle = (f: number, start: number, stiffness = 120) =>
  spring({frame: f - start, fps: FPS, config: {damping: 26, stiffness, mass: 1}});

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
