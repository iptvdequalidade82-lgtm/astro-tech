import tempos from '../assets/locucao/tempos.json';
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);
export const VOZ_FILE = 'audio/viviane.mp3';
export const N0 = 0.3;
export type Palavra = keyof typeof tempos;
export const W = (p: Palavra) => s(N0 + tempos[p]);
export const FECHA = W('fim') + 24; // entra a assinatura
export const DURATION = FECHA + s(3.8);
export const C = {
  red: '#ED1B23',
  redDeep: '#C10E16',
  white: '#FFFFFF',
  paper: '#F6F4F2',
  ink: '#1D1D1F',
  green: '#25D366',
} as const;
export const TYPE = '"Rubik", sans-serif';
export const INFO = {
  whats: '(43) 98804-9927',
  disk: '(43) 3541-2278',
  insta: '@drogamaisurai',
  cidade: 'Uraí - PR',
};
