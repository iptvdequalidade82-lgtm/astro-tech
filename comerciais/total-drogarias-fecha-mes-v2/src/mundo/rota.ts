import {T} from '../config';
import {trilho} from './base';

/** Frente do mundo = -z. Tudo é medido em d (metros percorridos): z = -d. */
export const EST = {amanha: 13, dia28: 35, placa1: 53, placa2: 68, placa3: 84, fecha: 101, cuidar: 123, econ: 141, placa4: 160, menos: 167, celular: 192, perca: 218, loja: 242};
/** Batidas que mandam no movimento (s). */
export const B = {
  bate: T('vinte') - 0.02, abre28: T('voces') - 0.08, fecha: T('fecha'), mes: T('mes'), marca: T('total') - 0.05,
  passaFecha: T('e2') + 0.02, cuidar: T('cuidar'), saiCuidar: T('de4') - 0.02, econ: T('economizar'), verdade: T('de5'), saiEcon: T('e3') + 0.1,
  pagando: T('pagando'), menos: T('menos') + 0.02, salta: T('fique') - 0.05, tela: T('e4') - 0.02, perca: T('nao'), oferta: T('oferta'), saiPerca: T('vem') + 0.1,
  tambem: T('voce'), entra: T('vemFinal') - 0.06, vem: T('vemFinal'), fim: T('fim') + 0.1, marcaLoja: T('total2') - 0.02,
};
/** Distância do carrinho. */
export const dCarro = trilho([
  [0, 1.4], [0.9, 1.9], [1.12, 3.2], [B.bate, 11.6], [1.75, 17.5], [2.45, 23.5], [B.abre28, 33], [3.3, 39], [4.0, 45.5], [4.6, 54], [5.1, 60], [5.7, 66.5], [6.6, 76], [7.3, 91.5], [8.5, 95],
  [B.passaFecha, 98.5], [9.45, 111], [9.95, 113.5], [B.saiCuidar + 0.14, 119], [10.5, 128], [11.3, 132], [B.saiEcon, 139.5], [12.1, 150], [12.9, 155], [13.5, 157.5], [B.salta + 0.02, 161], [14.35, 175], [15.1, 180],
  [B.tela, 190], [15.95, 201], [16.9, 205], [B.saiPerca, 212.5], [18.0, 226], [18.9, 230], [B.entra - 0.12, 231.5], [B.entra + 0.32, 243], [30, 247],
]);
const pulo = (t: number, a: number, b: number, h: number) => (t <= a || t >= b ? 0 : 4 * h * ((t - a) / (b - a)) * (1 - (t - a) / (b - a)));
/** Altura do carrinho: salta o MENOS! esmagado e mergulha na tela. */
export const yCarro = (t: number) => pulo(t, B.salta - 0.06, B.salta + 0.5, 3.1) + pulo(t, B.tela - 0.22, B.tela + 0.24, 2.6) + pulo(t, B.bate + 0.02, B.bate + 0.3, 0.35) + pulo(t, B.passaFecha + 0.02, B.passaFecha + 0.36, 0.7);
/** Ziguezague de piloto. */
export const xCarro = (t: number) => trilho([[0, 0], [1.2, 0], [1.9, -0.55], [2.6, 0], [3.4, 0.8], [4.3, -0.8], [5.2, 0.7], [6.4, -0.3], [7.2, -0.6], [8.2, 0.7], [8.9, 0], [9.6, -0.7], [10.4, 0.2], [11.1, 0.9], [11.8, 0], [12.7, -0.8], [13.6, 0], [15, -0.5], [15.6, 0], [16.6, 0.7], [17.5, 0], [18.6, -0.6], [19.6, 0], [30, 0]])(t);
/** Giro do carrinho em torno de si (cavalo de pau no FECHA MÊS). */
export const giroCarro = trilho([[0, 0], [6.7, 0], [7.35, Math.PI * 1.0], [8.2, Math.PI * 1.75], [8.85, Math.PI * 2], [30, Math.PI * 2]]);

/** Câmera: atrás (m), altura, x, ponto olhado (m à frente do carrinho, altura, x), lente e inclinação. */
const K = {
  atras: trilho([[0, 6.8], [0.9, 7.0], [1.32, 11.5], [1.8, 7.2], [2.4, 5.6], [3.2, 6.6], [6.3, 6.4], [6.9, 7.2], [7.6, 9.6], [8.7, 9.8], [9.4, 6.4], [10.4, 7.2], [11.3, 7.4], [12, 6.4], [13.2, 7.4], [14.0, 7.4], [14.8, 9.6], [15.45, 9.4], [16.1, 6.6], [17.2, 6.6], [18.1, 6.4], [19.4, 6.8], [20.4, 21.0], [21.2, 23.5], [30, 27]]),
  y: trilho([[0, 3.3], [0.9, 3.1], [1.5, 2.6], [2.5, 2.2], [3.2, 2.7], [6.2, 2.5], [7.2, 1.35], [8.6, 1.7], [9.3, 2.5], [11.3, 2.2], [12.6, 2.6], [13.4, 3.0], [14.1, 5.6], [14.8, 3.6], [15.5, 4.4], [16.1, 2.6], [17.3, 2.4], [18.6, 2.4], [20.4, 3.6], [30, 3.9]]),
  x: trilho([[0, 0.9], [1.0, 0.5], [1.7, 0], [3.0, 0], [4.0, 0.5], [5.3, -0.5], [6.4, 0], [7.2, 1.5], [8.6, -1.4], [9.3, 0], [10.4, 0.7], [11.4, -0.6], [12.2, 0], [13.3, 1.2], [14.3, 0], [15.2, 0], [16.4, -0.6], [17.4, 0], [18.8, 0.6], [20.3, 0], [30, 0]]),
  frente: trilho([[0, 8], [30, 8]]),
  yo: trilho([[0, 2.9], [1.2, 2.9], [1.8, 3.1], [2.7, 3.2], [3.4, 3.4], [6.3, 3.3], [7.1, 3.9], [8.6, 4.2], [9.3, 3.2], [10.3, 3.1], [11.3, 3.0], [12.2, 3.3], [13.4, 2.9], [14.1, 2.2], [14.8, 4.2], [15.5, 4.6], [16.0, 3.4], [17.3, 3.3], [18.2, 4.4], [19.6, 4.3], [20.4, 5.3], [21, 5.7], [30, 5.9]]),
  fov: trilho([[0, 50], [1.0, 48], [1.35, 62], [2.3, 50], [3.1, 60], [4.4, 56], [6.3, 54], [6.8, 60], [7.5, 50], [8.7, 50], [9.2, 60], [9.9, 51], [10.4, 57], [11.2, 50], [11.9, 58], [12.8, 50], [13.6, 52], [14.0, 62], [14.7, 50], [15.2, 49], [15.55, 68], [16.2, 51], [17.2, 51], [17.7, 62], [18.5, 50], [19.5, 48], [19.9, 58], [20.6, 47], [30, 46]]),
};
export const camera = (t: number) => {
  const d = dCarro(Math.min(t, 40));
  const tranco = (a: number, k: number, v = 46) => (t < a ? 0 : k * Math.exp(-(t - a) * 8) * Math.sin((t - a) * v));
  const sh = tranco(B.bate, 0.16) + tranco(B.fecha, 0.22) + tranco(B.mes, 0.26) + tranco(B.menos, 0.34) + tranco(B.oferta, 0.12) + tranco(B.vem, 0.2) + tranco(B.fim + 0.42, 0.12);
  const v = (dCarro(t + 0.02) - dCarro(t - 0.02)) / 0.04;
  const vib = Math.min(1, v / 25) * 0.012;
  const x = K.x(t) + Math.sin(t * 61) * vib + xCarro(t) * 0.25;
  return {x, y: K.y(t) + sh + Math.sin(t * 73) * vib, d: d - K.atras(t), ox: xCarro(t) * 0.35, oy: K.yo(t) + sh * 0.6, od: d + K.frente(t), fov: K.fov(t), rola: (xCarro(t + 0.1) - xCarro(t - 0.1)) * -0.07 + tranco(B.menos, 0.02, 30), v};
};
