/**
 * IDEAL FARMA: sorteio da moto elétrica, quarta 30/12/2026, 18h, ao vivo.
 * Conceito: a rua da loja é uma maquete e a festa se monta sozinha, uma fala por vez, do dia até a noite. Ver DIRECAO.md.
 */
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);
export const VOZ_FILE = 'audio/voz.wav';
/** Imagem antes da primeira palavra (s). */
export const N0 = 0.3;
/** Início de cada palavra na locução (s), alinhamento do ElevenLabs. Trecho 21.35 a 23.70 remontado em scripts/voz.py. */
export const P = {
  nesta: 0.24, quarta: 0.72, feira: 1.1, o1: 1.68, grande: 1.92, dia: 2.32, chegou: 2.56,
  a1: 3.28, ideal: 3.36, comemora: 4.16, dez: 4.8, anos: 5.04, historia: 5.4,
  e1: 6.0, ganha: 6.4, presente: 6.76, pode: 7.16, voce: 7.64,
  vamos: 8.32, sortear: 8.64, moto: 9.16, eletrica: 9.44, novinha: 10.0,
  ainda: 10.96, tempo: 11.52, cada: 12.04, cinquenta: 12.36, compras: 13.2, voceganha: 13.6, um: 14.1, cupom: 14.24,
  quanto: 14.85, comprar: 15.36, mais: 16.0, chances: 16.32, ganhar: 16.8,
  dia30: 17.44, trinta: 17.72, dezembro: 18.08, as: 18.48, dezoito: 18.64, ao: 19.52, vivo: 19.76, live: 20.4, com: 20.72, locutor: 20.88, fabiano: 21.38, sobrenome: 21.88,
  tem: 22.84, maisq: 23.13, pipoca: 23.72, frente: 24.32, loja: 24.72,
  chame: 25.41, familia: 25.76, convide: 26.24, amigos: 26.72, venha: 27.36, festa: 27.76,
  ideal2: 28.4, dez2: 29.44, cuidando: 30.64, de: 31.2, voce2: 31.28,
  e3: 31.95, sorte: 32.32, sobre: 33.32, duas: 33.68, rodas: 33.92, fim: 34.5,
} as const;
/** Segundo do vídeo em que a palavra começa. */
export const T = (k: keyof typeof P) => N0 + P[k];
export const DURATION = s(T('fim') + 3.0);
