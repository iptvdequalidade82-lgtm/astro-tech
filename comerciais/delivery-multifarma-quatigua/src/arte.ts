/** Medidas e nomes dos recortes. Gerado e mantido junto com scripts/arte.py. */
import {FPS, T} from './config';
import {keys} from './lib/motion';
import type {PoseId} from './tipos';

export type Camada = {src: string; eixo?: [number, number]; gira?: (f: number) => number};
export type Pose = {
  /** largura em fração da largura do sofá */
  w: number;
  /** centro horizontal em fração da largura do sofá */
  cx: number;
  /** base da imagem em fração da altura do sofá */
  base: number;
  /** largura / altura do recorte */
  proporcao: number;
  camadas: Camada[];
  /** camadas sem a sombra do sofá, usadas enquanto ela cai */
  noAr?: Camada[];
};

export const SOFA_IMG = {proporcao: 3052 / 1025, sombra: 'img/sofa-sombra.png', base: 'img/sofa.png', frente: 'img/sofa-frente.png'};
/** A sombra do chão passa da moldura do sofá: folga de cada lado (fração da largura) e embaixo (fração da altura). */
export const SOMBRA_FOLGA = {x: 0.1, y: 0.22};

/** Frames por batida da trilha (96 bpm), contados a partir de T('Calma'). */
export const BATIDA = (60 / 96) * FPS;

/** Pé marcando a batida: desce no tempo, volta macio e já antecipa a próxima. */
const pe = (f: number) => {
  const t = f - T('Calma');
  const n = Math.floor(t / BATIDA);
  const p = t - n * BATIDA;
  const forca = n % 2 === 0 ? 1 : 0.7;
  return keys(p, [[0, -4.2 * forca], [7, 1.6, 'softInOut'], [14, 3.4, 'glide'], [BATIDA, -4.2 * (forca === 1 ? 0.7 : 1), 'gentleIn']]);
};

export const POSES: Record<Exclude<PoseId, null>, Pose> = {
  pernasProAlto: {
    w: 0.629, cx: 0.5, base: 0.614, proporcao: 2400 / 1815,
    camadas: [{src: 'img/pernas-pro-alto-sombra.png'}, {src: 'img/pernas-pro-alto-perna.png', eixo: [0.3958, 0.5152], gira: pe}, {src: 'img/pernas-pro-alto.png'}],
  },
  deitada: {w: 0.708, cx: 0.5, base: 0.614, proporcao: 2700 / 930, camadas: [{src: 'img/deitada.png'}], noAr: [{src: 'img/deitada-solta.png'}]},
  celular: {w: 0.746, cx: 0.525, base: 0.605, proporcao: 2960 / 1530, camadas: [{src: 'img/celular.png'}]},
  rindo: {w: 0.645, cx: 0.468, base: 0.608, proporcao: 2560 / 1540, camadas: [{src: 'img/rindo.png'}]},
  /** Só para close: a foto corta o braço direito. */
  caneca: {w: 0.6, cx: 0.5, base: 0.57, proporcao: 3800 / 1798, camadas: [{src: 'img/caneca.png'}]},
};
