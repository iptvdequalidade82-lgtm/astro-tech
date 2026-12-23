import type React from 'react';
import type {EaseName} from './lib/motion';

export type PoseId = 'pernasProAlto' | 'deitada' | 'celular' | 'rindo' | 'caneca' | null;

/** A partir de `f` a mulher está nesta pose no sofá. `null` deixa o sofá vazio. */
export type ChavePose = {f: number; pose: PoseId};

/** Ponto do mundo (x, y) no centro da tela, com zoom z. A ease é a do trecho que TERMINA nesta chave. */
export type ChaveCamera = {f: number; x: number; y: number; z: number; ease?: EaseName};

/** Impulso no sofá (queda, pouso da sacola): afunda e volta. forca 1 = queda de uma pessoa. */
export type Impulso = {f: number; forca: number};

/** Cada cena devolve null fora do próprio trecho e usa frames absolutos. */
export type Cena = {
  poses: ChavePose[];
  camera: ChaveCamera[];
  impulsos?: Impulso[];
  /** Fundo e o que passa atrás do sofá. */
  Atras: React.FC;
  /** O que passa na frente do sofá e os textos. */
  Frente: React.FC;
};
