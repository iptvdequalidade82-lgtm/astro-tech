import {S, T} from '../config';

/** Frame de uma palavra da narração. */
export const q = (k: keyof typeof T) => S(T[k]);

/**
 * Atos (paleta mista):
 *  dor    — verde quase preto, frasco em contraluz (a mesma garrafa, ainda apagada)
 *  luz    — verde-floresta do produto com luz dourada de estúdio; laranja Rodocentro como acento
 *  creme  — o creme do rótulo (leveza), texto verde, acento laranja
 *  marca  — azul Rodocentro, acento laranja
 */
export const ATO = {
  luz: q('conheca'),
  creme: q('mais') - 14,
  marca: q('farmacia') - 8,
};
export type Ato = 'dor' | 'luz' | 'creme' | 'marca';
export const atoEm = (f: number): Ato => (f < ATO.luz ? 'dor' : f < ATO.creme ? 'luz' : f < ATO.marca ? 'creme' : 'marca');

/** Batidas dos benefícios (entrada de cada uma). */
export const BEN = [q('auxilia'), q('limpa'), q('regula'), q('combate'), q('ainda')];
/** Fim do bloco de benefícios: mergulho no rótulo. */
export const MERGULHO = {a: q('prostataFim') + 2, b: q('com') + 2};
export const CARTELA = q('general') - 4;
