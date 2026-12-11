/**
 * SAUDFARMA PRIME / FARMÁCIA DO RODRIGO — Reel "Doze do doze" (Ibaiti)
 * Conceito "Rebobina pro dia 12". Locução: Gabriel (escolhida). Sem trilha e sem SFX (nenhum enviado).
 */
import tempos from '../assets/locucao/tempos.json';

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

export const VOZ = 'gabriel' as const;
export const VOZ_FILE = 'audio/gabriel.mp3';
export const N0 = 0.25;
type Palavra = keyof (typeof tempos)['gabriel'];
export const W = (p: Palavra) => s(N0 + tempos[VOZ][p]);
export const DURATION = W('fim') + s(1.6);

export const C = {
  red: '#C8102E', // vermelho da marca (amostrado do avatar do Instagram)
  redDeep: '#8E0B20',
  wine: '#3B0912',
  wine2: '#5E0E1C',
  gold: '#D8B25E', // aro dourado do selo
  goldLight: '#F3DDA2',
  cream: '#F6EFE4',
  paper: '#FBF7F0',
  ink: '#22080D',
  white: '#FFFFFF',
} as const;

export const SERIF = '"Fraunces", serif';
export const SANS = '"Bricolage", sans-serif';

/** Fotos reais dos produtos (fundo da gôndola desfocado: nenhuma etiqueta de preço legível). */
export const PRODUTOS = ['cadiveu.jpg', 'above-espuma.jpg', 'above-protetor.jpg', 'nivea-milk.jpg', 'nivea-intimo.jpg', 'lutex.jpg'] as const;
export const PERFUME = 'barbours.jpg';
