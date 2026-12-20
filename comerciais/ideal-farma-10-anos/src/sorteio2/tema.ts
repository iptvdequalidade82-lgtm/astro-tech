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
  {a: T.super, t: 'navy', tr: 'faixas'},
  {a: T.participe, t: 'vermelho', tr: 'faixas'},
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
export const KY = 262; // kicker (zona segura: abaixo dos 250 px de interface)
export const TY = 340; // palavra de cima
export const BY = 1295; // palavra de baixo (acima da legenda/CTA do Reels)

/** Centro do "0" do 10 (medido no still) — ponto por onde a câmera atravessa. */
export const ZERO = {x: 670, y: 566}; // remedido no still de s(5.33) com o 10 em +70

