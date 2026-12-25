/**
 * TOTAL DROGARIAS (Sena Madureira-AC): "É amanhã!", ofertas de Fecha Mês (28/12/2026), estilo varejão.
 * Conceito: a folha do dia 27 é arrancada do calendário e a loja inteira explode em oferta.
 */
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

export const VOZ_FILE = 'audio/voz.wav';
/** Imagem antes da primeira palavra (s). */
export const N0 = 0.3;
/** Início de cada palavra na locução (s), alinhamento do ElevenLabs (take 2). */
export const P = {
  e1: 0.08, amanha: 0.24, vinte: 1.04, oito: 1.44, de1: 1.68, dezembro: 1.88,
  voces: 2.64, pediram: 2.96, a1: 3.6, gente: 3.76, atendeu: 4.08,
  as: 5.02, tao: 5.16, esperadas: 5.36, ofertas: 5.92, de2: 6.44, fecha: 6.6, mes: 6.96, da: 7.2, total: 7.56, drogarias: 7.84,
  e2: 8.88, hora: 8.96, de3: 9.2, cuidar: 9.39, de4: 9.88, economizar: 9.92, de5: 10.56, verdade: 10.76,
  e3: 11.44, terminar: 11.68, o: 12.0, ano: 12.16, pagando: 12.4, menos: 12.96,
  fique: 13.68, olho: 14.08, no: 14.28, nosso: 14.4, instagram: 14.8, e4: 15.28, nao: 15.44, perca: 15.68, nenhuma: 16.08, oferta: 16.56,
  vem: 17.28, para: 17.48, a2: 17.6, total2: 17.76, drogarias2: 17.92, voce: 18.44, tambem: 18.83,
  vemFinal: 19.51, fim: 20.05,
} as const;
/** Frame absoluto em que a palavra começa. */
export const W = (k: keyof typeof P) => s(N0 + P[k]);
export const DURATION = W('fim') + s(2.5);

/** Primeiro frame de cada cena. A cena que entra faz a transição por cima da anterior. */
export const CUT = {
  s1: 0,
  s2: W('voces') - 8,
  s3: W('as') - 8,
  s4: W('e2') - 8,
  s5: W('e3') - 8,
  s6: W('fique') - 8,
  s7: W('vem') - 8,
  s8: W('vemFinal') - 3,
  s9: W('fim') + 8,
} as const;

/** Cores medidas na arte da marca; amarelo é o acento de varejo. */
export const C = {
  red: '#E0070C', redHi: '#FA0E12', redMid: '#C60405', redDeep: '#7D0506', night: '#240203', ink: '#2A0306',
  cyan: '#01D2FD', cyanHi: '#06EEF8', capsula: '#1C8ECC', capsulaDeep: '#12679A',
  white: '#FFFFFF', paper: '#FFF6F4', yellow: '#FFD21F', yellowHi: '#FFEA5C', amber: '#FFB400',
} as const;
export const HEAVY = '"Montserrat", sans-serif';
export const UI = '"Inter", sans-serif';
export const INSTA = '@totaldrogarias';
