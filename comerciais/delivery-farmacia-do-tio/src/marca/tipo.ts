import {GLIFOS} from './glifos';

export type Peso = 600 | 800 | 900;
/** Ajuste óptico entre pares (1/1000 em). */
const PARES: Record<string, number> = {
  Wh: -8, Wa: -38, We: -38, WE: -6, Vo: -45, Fa: -48, Fá: -40, FA: -60, Ca: -10, To: -75, Ti: -20, Pr: -12, Po: -20, LA: 6, LE: 0, SL: -4, AU: -14, CE: -6,
  AT: -62, TA: -62, sA: -22, AB: -10, RA: -16, AZ: -12, 'Z!': -10, 'A ': -20, ' A': -20, ' W': -15, 'á!': 0, 'a!': 0, ab: -4, já: 0, ja: 0, fá: -22, fa: -22,
  rm: -4, 'r ': -10, rt: -4, ro: -14, da: -4, av: -14, vi: -4, ve: -14, vo: -16, ry: 0, 'y ': -8, tá: -4, 'o,': -14,
};
export type Letra = {ch: string; d: string; x: number; bb: number[]};
/** Compõe uma linha. Medidas em px já no tamanho pedido; x começa na TINTA da primeira letra (não no respiro). */
export const compor = (texto: string, peso: Peso, tamanho: number, tracking = 0) => {
  const G = GLIFOS[peso], e = tamanho / 1000;
  let x = 0; const letras: Letra[] = [];
  const cs = [...texto];
  cs.forEach((ch, i) => {
    if (i) x += (PARES[cs[i - 1] + ch] ?? 0) + tracking;
    if (ch === ' ') {x += 235; return;}
    letras.push({ch, d: G[ch].d, x, bb: G[ch].bb});
    x += G[ch].av;
  });
  const ini = letras[0].x + letras[0].bb[0], u = letras[letras.length - 1], fim = u.x + u.bb[2];
  letras.forEach((l) => {l.x -= ini;});
  return {letras, escala: e, largura: (fim - ini) * e, versal: 708 * e};
};
export const largura = (texto: string, peso: Peso, tamanho: number, tracking = 0) => compor(texto, peso, tamanho, tracking).largura;
/** Tamanho que faz a linha ocupar exatamente `px` de largura. */
export const caber = (texto: string, peso: Peso, px: number, tracking = 0) => (1000 * px) / largura(texto, peso, 1000, tracking);
