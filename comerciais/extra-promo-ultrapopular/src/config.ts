/**
 * DROGARIAS ULTRA POPULAR (Uruana-GO) — Reel "EXTRA PROMO", 17 e 18 de dezembro.
 * Conceito "Plantão EXTRA": tipografia itálica pesada (a mesma inclinação do "Ultra" do logo),
 * composição em diagonal e o xadrez da cruz do logo como sistema de transição.
 * Locução: Betina (voz dos vídeos anteriores da loja). Sem trilha/SFX (nenhum pacote enviado).
 */
import tempos from '../assets/locucao/tempos.json';

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

export const VOZ_FILE = 'audio/betina.mp3';
export const N0 = 0.3;
export type Palavra = keyof typeof tempos;
export const W = (p: Palavra) => s(N0 + tempos[p]);
export const DURATION = W('fim') + s(2.6);

/** Cores amostradas do selo enviado. */
export const C = {
  red: '#E0101A',
  redHot: '#FF2A2F',
  redDeep: '#A8060F',
  maroon: '#6A0610',
  yellow: '#FFD21F',
  yellowHot: '#FFE45C',
  white: '#FFFFFF',
} as const;

export const HEAVY = '"Montserrat", sans-serif';
