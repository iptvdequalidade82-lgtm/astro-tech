/**
 * COMPRE CERTO SANTA MÔNICA — Reel "Vem aí o site".
 * Conceito: o "C" do logo é um ícone de carregamento. Locução: Márcio (escolhida). Sem trilha/SFX (nenhum enviado).
 */
import tempos from '../assets/locucao/tempos.json';

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

export const VOZ_FILE = 'audio/marcio.mp3';
export const N0 = 0.3;
export type Palavra = keyof (typeof tempos)['marcio'];
export const W = (p: Palavra) => s(N0 + tempos.marcio[p]);
export const DURATION = W('fim') + s(2.0);

/** Cores amostradas do logo enviado. */
export const C = {
  navy: '#0A0872',
  navyDeep: '#070552',
  blue: '#2B2FA3',
  blueHi: '#5249C4',
  royal: '#0B3E98',
  lime: '#8DC63F',
  limeHi: '#B3DD6A',
  white: '#FFFFFF',
} as const;

export const HEAVY = '"Montserrat", sans-serif';
export const UI = '"Inter Display", Inter, sans-serif';
