import tempos from '../assets/locucao/tempos.json';
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);
export const VOZ_FILE = 'audio/betina.mp3';
export const N0 = 0.3;
export type Palavra = keyof typeof tempos;
export const W = (p: Palavra) => s(N0 + tempos[p]);
export const DURATION = W('fim') + s(3.6);
export const C = {
  red: '#F90102',
  redDeep: '#B5060A',
  navy: '#0D1B3D',
  navy2: '#172B5C',
  paper: '#F5F6F8',
  white: '#FFFFFF',
  ink: '#0D1B3D',
  green: '#25D366',
} as const;
export const TYPE = '"Barlow Condensed", sans-serif';
export const INFO = {whats: '(43) 99803-0901', insta: '@farmaciadoromildo', cidade: 'SANTO ANTÔNIO DA PLATINA - PR'};
