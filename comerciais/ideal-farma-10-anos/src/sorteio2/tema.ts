import {f} from '../sorteio/cues';
import {T} from '../sorteio/cues';
import type {Tema} from './kit';

/* Base compartilhada: tempo, cor por trecho e grade de layout. */
export const s = (x: number) => f(x);

/* ---------- cor do estúdio (viradas no corte) ---------- */
export type Trans = 'cortina' | 'faixas' | 'iris' | 'fatias';
export const TEMA_SEG: {a: number; t: Tema; tr?: Trans}[] = [
  {a: 0, t: 'navy'},
  {a: T.facil, t: 'branco', tr: 'faixas'},
  {a: T.super, t: 'navy', tr: 'iris'},
  {a: T.participe, t: 'vermelho', tr: 'fatias'},
  {a: T.prepare, t: 'navy', tr: 'cortina'},
];
export const temaEm = (sec: number): Tema => {
  let t: Tema = 'navy';
  TEMA_SEG.forEach((g) => {
    if (sec >= g.a) t = g.t;
  });
  return t;
};

/* ---------- grade de layout dos textos ---------- */
export const KY = 188; // kicker
export const TY = 250; // palavra de cima
export const BY = 1425; // palavra de baixo

/** Centro do "0" do 10 (medido no still) — ponto por onde a câmera atravessa. */
export const ZERO = {x: 664, y: 490};

