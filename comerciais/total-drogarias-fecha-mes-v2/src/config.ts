/**
 * TOTAL DROGARIAS: "É amanhã!", ofertas de Fecha Mês (28/12/2026), versão 2.
 * Conceito: as duas cápsulas do logo pilotam um carrinho de compras por um varejão em 3D. Uma tomada só, sem corte.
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
/** Segundo do vídeo em que a palavra começa. */
export const T = (k: keyof typeof P) => N0 + P[k];
export const DURATION = s(T('fim') + 2.5);


export const INSTA = '@totaldrogarias';
