/**
 * motion.ts — biblioteca de movimento para Remotion (Brandify).
 * Curvas medidas portadas do motionmaxxing (Apache-2.0, ver licencas/).
 * Uso: copie para src/lib/motion.ts do projeto Remotion.
 *
 *   const y = anim(frame, { from: 64, to: 0, start: 10, ease: "softLand" });
 *
 * Regra: nunca interpolate linear solto. Toda propriedade passa por anim()/keys().
 */
import { interpolate } from "remotion";

type Ease = (t: number) => number;

const powerOut = (p: number): Ease => (t) => 1 - Math.pow(1 - t, p);
const powerIn = (p: number): Ease => (t) => Math.pow(t, p);
const expoOut = (k: number): Ease => {
  const d = 1 - Math.exp(-k);
  return (t) => (1 - Math.exp(-k * t)) / d;
};
const snapRamp = (w: number, tau: number): Ease => {
  const n = w * (1 - Math.exp(-1 / tau)) + (1 - w);
  return (t) => (w * (1 - Math.exp(-t / tau)) + (1 - w) * t) / n;
};
const snapOver = (A: number, ta: number, td: number): Ease => {
  const f = (t: number) => (1 + A * Math.exp(-t / td)) * (1 - Math.exp(-t / ta));
  const n = f(1);
  return (t) => f(t) / n;
};
const spring = (c: number, om: number): Ease => {
  const f = (t: number) => 1 - Math.exp(-c * t) * (Math.cos(om * t) + (c / om) * Math.sin(om * t));
  const n = f(1);
  return (t) => f(t) / n;
};
const smoothP = (p: number): Ease => (t) => {
  const a = Math.pow(t, p), b = Math.pow(1 - t, p);
  return a / (a + b);
};
const guard = (f: Ease): Ease => (t) => (t <= 0 ? 0 : t >= 1 ? 1 : f(t));

/** 12 curvas medidas em 53 filmes feitos por motion designers. */
export const EASE = {
  crashIn: guard(snapOver(2.0, 0.19, 0.218)), // bate e passa um pouco do ponto (pico 1,18)
  popOver: guard(spring(2.67, 4.36)),         // overshoot tardio e leve (1,08)
  bounceHard: guard(spring(1.34, 5.07)),      // overshoot grande 1,48 — raramente
  snapSettle: guard(snapRamp(0.942, 0.118)),  // entrada herói / logo / CTA
  softLand: guard(expoOut(3.41)),             // cavalo de batalha: texto e painéis
  whip: guard(powerOut(2.52)),                // movimento grande desacelerando forte
  glide: guard(powerOut(1.7)),                // ease-out suave, movimentos médios
  cruise: guard((t) => t),                    // fades, derivas, contadores
  softInOut: guard(smoothP(1.42)),            // S simétrico para opacidade / blur
  gentleIn: guard(powerIn(2.07)),             // aceleração leve
  accelExit: guard(powerIn(2.6)),             // saída
  crashOut: guard(powerIn(3.97)),             // acelera forte para dentro de um corte
} as const;

export type EaseName = keyof typeof EASE;

/** Duração padrão (frames a 30 fps) de cada curva. */
export const EASE_FRAMES: Record<EaseName, number> = {
  crashIn: 10, popOver: 15, bounceHard: 22, snapSettle: 11, softLand: 12, whip: 7,
  glide: 10, cruise: 9, softInOut: 9, gentleIn: 9, accelExit: 13, crashOut: 17,
};

/** Curva padrão por papel — ver SKILL.md. */
export const ROLE: Record<string, EaseName> = {
  entrada: "softLand",
  heroi: "snapSettle",
  cta: "snapSettle",
  saida: "accelExit",
  deriva: "cruise",
  fade: "softInOut",
  cortePunch: "crashOut",
};

const fpsScale = (fps: number) => fps / 30;

/** Anima um valor entre from e to começando em `start` (frames). */
export function anim(
  frame: number,
  o: { from: number; to: number; start?: number; frames?: number; ease?: EaseName; fps?: number },
): number {
  const ease = o.ease ?? "softLand";
  const len = Math.max(1, Math.round((o.frames ?? EASE_FRAMES[ease]) * fpsScale(o.fps ?? 30)));
  const s = o.start ?? 0;
  return interpolate(frame, [s, s + len], [o.from, o.to], {
    easing: EASE[ease],
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/**
 * Keyframes: [[frame, valor, ease?]]. A ease pertence ao segmento que TERMINA nessa chave.
 *   keys(frame, [[0, 0], [12, 1, "softLand"], [40, 1], [50, 0, "accelExit"]])
 */
export function keys(frame: number, k: Array<[number, number, EaseName?]>): number {
  if (frame <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    const [f0, v0] = k[i - 1];
    const [f1, v1, e] = k[i];
    if (frame <= f1) {
      const t = (frame - f0) / Math.max(1e-6, f1 - f0);
      return v0 + (v1 - v0) * EASE[e ?? "softLand"](t);
    }
  }
  return k[k.length - 1][1];
}

/** Salto de escala em 1 frame (lê como corte) + cauda softLand. Revelação de produto/tela. */
export function snapReveal(frame: number, at: number, from: number, to: number, tailFrames = 12): number {
  if (frame < at) return from;
  const snapped = from + (to - from) * 0.6; // ~60% do trajeto no frame do salto
  if (frame === at) return snapped;
  return snapped + (to - snapped) * EASE.softLand(Math.min(1, (frame - at) / tailFrames));
}

/** Clique com peso: aperta rápido (glide), solta devagar (softLand), sem bounce. */
export function press(frame: number, at: number, depth = 0.94, down = 2, up = 3): number {
  if (frame < at) return 1;
  if (frame <= at + down) return 1 + (depth - 1) * EASE.glide((frame - at) / down);
  return depth + (1 - depth) * EASE.softLand(Math.min(1, (frame - at - down) / up));
}

/** Push de câmera da cena inteira (1.00 → 1.06). Único quase-linear permitido. */
export const cameraPush = (frame: number, total: number, amount = 0.06) =>
  1 + amount * EASE.cruise(Math.min(1, frame / Math.max(1, total)));

/** Stagger: atraso por índice com leve desaceleração (choreografia). */
export const stagger = (i: number, step = 3, decay = 0.9) =>
  Math.round(step * ((1 - Math.pow(decay, i)) / (1 - decay)));
