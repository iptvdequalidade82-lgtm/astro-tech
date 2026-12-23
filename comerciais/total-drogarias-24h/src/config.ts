/**
 * TOTAL DROGARIAS (Sena Madureira-AC) — Reel "24 horas", formato sirene.
 * Conceito: "a luz que não apaga" — o giroflex vermelho e ciano da marca abre o vídeo no escuro,
 * atravessa as cenas e continua aceso no fechamento, porque a loja não fecha.
 */
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

export const VOZ_FILE = 'audio/voz.wav';
/** Sirene sozinha antes da primeira palavra (s). */
export const N0 = 0.8;
/** Início de cada palavra na locução (s), alinhamento do ElevenLabs (take 2). */
export const P = {
  atencao: 0.22, sena: 0.88, madureira: 1.2,
  precisou: 2.21, de: 2.52, medicamentos: 2.64, produtos: 3.44, perfumaria: 4.08, ou: 4.8, itens: 4.96, farmacia: 5.36,
  vem: 6.24, para: 6.48, total: 7.07, drogarias: 7.28,
  aqui: 8.24, voce: 8.56, conta: 8.88, com: 9.08, atendimento: 9.2, vinte: 9.84, quatro: 10.12, horas: 10.48,
  sempre: 10.96, pronto: 11.4, para2: 11.72, atender: 11.84, voce2: 12.2,
  ese: 12.96, preferir: 13.28, entregamos: 13.76, no: 14.32, conforto: 14.56, sua: 15.24, casa: 15.52,
  melhor: 16.15, preco: 16.64, da: 16.96, cidade: 17.12, quem: 17.76, comparou: 18.0, economizou: 18.64,
  nao: 19.6, perca: 19.84, tempo: 20.24, venha: 20.67, total2: 21.31, drogarias2: 21.48, voce3: 22.08, tambem: 22.48,
  vemFinal: 23.05, fim: 23.5,
} as const;
/** Frame absoluto em que a palavra começa. */
export const W = (k: keyof typeof P) => s(N0 + P[k]);
export const DURATION = W('fim') + s(3.5);

/** Primeiro frame de cada cena. */
export const CUT = {
  s1: 0,
  s2: W('precisou') - 6,
  s3: W('vem') - 6,
  s4: W('aqui') - 6,
  s5: W('ese') - 6,
  s6: W('melhor') - 6,
  s7: W('nao') - 6,
  s8: W('vemFinal') - 4,
  s9: W('fim') + 14,
} as const;

/** Cores medidas na arte enviada (drogaria total (1).jpeg). */
export const C = {
  red: '#E0070C',
  redHi: '#FA0E12',
  redMid: '#C60405',
  redDeep: '#7D0506',
  night: '#240203',
  ink: '#2A0306',
  cyan: '#01D2FD',
  cyanHi: '#06EEF8',
  capsula: '#1C8ECC',
  capsulaDeep: '#12679A',
  white: '#FFFFFF',
  paper: '#FFF6F4',
  yellow: '#FFD21F', // só na cena de preço (as promoções deles usam amarelo)
} as const;

export const HEAVY = '"Montserrat", sans-serif';
export const UI = '"Inter", sans-serif';

/** Dados enviados pelo Felipe. */
export const FONE = '(68) 99911-4046';
export const INSTA = '@totaldrogarias';
