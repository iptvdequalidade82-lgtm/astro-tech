/**
 * FARMÁCIA DROGACENTRO (Cidade Gaúcha-PR) — Reel de delivery.
 * Conceito "Do sofá": fundo branco da marca, ilustração em traço preto com cor deslocada
 * (vermelho/amarelo do logo) e o "risco" do símbolo como transição entre as cenas.
 * Locução: Gabriel. Sem trilha/SFX (nenhum pacote enviado).
 */
import tempos from '../assets/locucao/tempos.json';

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

export const VOZ_FILE = 'audio/gabriel.mp3';
export const N0 = 0.3;
export type Palavra = keyof typeof tempos;
export const W = (p: Palavra) => s(N0 + tempos[p]);
export const DURATION = W('fim') + s(3.8);

/** Cores amostradas do logo enviado. */
export const C = {
  red: '#CE242F',
  redDeep: '#A8141E',
  yellow: '#F6D741',
  ink: '#161616',
  paper: '#FFFFFF',
  green: '#25D366',
} as const;

export const HEAVY = '"Montserrat", sans-serif';

/** Dados do perfil do Instagram enviado pelo cliente. */
export const INFO = {
  whats: '(44) 99928-7169',
  endereco: 'Av. Gentil Geraldi, 2908 · Cidade Gaúcha',
  insta: '@farmaciadrogacentro', entrega: 'Tele-entrega rápida',
};
