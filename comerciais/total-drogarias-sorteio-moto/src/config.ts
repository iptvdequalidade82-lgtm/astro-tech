/**
 * TOTAL DROGARIAS — Reel "Sorteio da moto 0 km".
 * Conceito: "0 km" — números que rolam como um hodômetro (tipografia, não painel falso).
 * Locução: Márcio (escolhida). Sem trilha/SFX (nenhum pacote enviado).
 */
import tempos from '../assets/locucao/tempos.json';

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

export const VOZ_FILE = 'audio/marcio.mp3';
export const N0 = 0.3;
export type Palavra = keyof typeof tempos;
export const W = (p: Palavra) => s(N0 + tempos[p]);
export const DURATION = W('fim') + s(2.2);

/** Cores amostradas do logo enviado. */
export const C = {
  red: '#E50A10',
  redHi: '#FF2A2A',
  redDeep: '#9A0008',
  redInk: '#7A0006',
  cyan: '#19C6F0',
  cyanDeep: '#0EA5D6',
  capsula: '#3D8FD6',
  white: '#FFFFFF',
  off: '#FFFFFF',
  ink: '#2A0306',
  rule: 'rgba(255,255,255,0.22)',
  ruleInk: 'rgba(42,3,6,0.12)',
} as const;

export const HEAVY = '"Montserrat", sans-serif';
export const UI = '"Inter Display", Inter, sans-serif';
