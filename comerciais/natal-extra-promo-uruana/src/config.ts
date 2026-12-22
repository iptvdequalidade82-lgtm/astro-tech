/**
 * DROGARIAS ULTRA POPULAR (Uruana-GO) — "Extra Promo especial de Natal", 22 e 23 de dezembro.
 * Conceito "O presente da Ultra": a identidade da Extra Promo (vermelho, amarelo, itálico pesado, xadrez da cruz)
 * vestida de Natal fotográfico — o presente vermelho é o herói e a promoção sai de dentro dele.
 */
import tempos from '../assets/locucao/tempos.json';

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const S = (sec: number) => Math.round(sec * FPS);

export const VOZ_FILE = 'audio/narracao.mp3';
/** Tempos (s) de cada palavra-chave na narração final (Papai Noel + Betina). */
export const T = tempos as Record<string, number>;
export type Deixa = keyof typeof tempos;
export const q = (k: Deixa) => S(T[k]);
export const DURATION = q('fim') + S(2.4);

export const C = {
  red: '#E0101A',
  redHot: '#FF3A30',
  redDeep: '#A8060F',
  wine: '#4A030B',
  night: '#2A0106',
  yellow: '#FFD21F',
  yellowHot: '#FFE45C',
  amber: '#FFB200',
  gold: '#E9B949',
  white: '#FFFFFF',
  cream: '#FFF6E6',
} as const;

export const HEAVY = '"Montserrat", sans-serif';

/** Proporção largura/altura dos recortes em public/obj. */
export const OAR: Record<string, number> = {
  aberto2_0: 1.3058, aberto2_1: 1.2824, aberto2_2: 1.2547, aberto_1: 1.8966, bolas_0: 0.7784, bolas_1: 0.7912, bolas_2: 0.7852,
  caixa_base: 1.3058, caixa_papel: 1.3058, calendario: 0.8802, estrela: 0.9796, fita: 0.7451, galho: 2.1091, gorro: 1.2528,
  laco: 0.7236, presente_amarelo: 1.0412, presente_azul: 0.9338, sacola: 0.6103, logo: 2.2163, selo: 1,
};
