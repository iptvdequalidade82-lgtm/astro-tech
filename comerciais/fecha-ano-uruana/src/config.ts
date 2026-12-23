/**
 * DROGARIAS ULTRA POPULAR (Uruana-GO) — "Fecha Ano", 29 e 30 de dezembro.
 * Conceito "A porta de 2026": a porta de aço da loja é a protagonista. Ela desce e fecha 2026
 * (o nome da campanha está pintado nela) e, quando sobe, quem aparece é 2027.
 */
import tempos from '../assets/locucao/tempos.json';

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const S = (sec: number) => Math.round(sec * FPS);

export const VOZ_FILE = 'audio/narracao.mp3';
/** Tempos (s) de cada palavra-chave na narração final (Betina). */
export type Deixa = keyof typeof tempos;
export const q = (k: Deixa) => S(tempos[k]);
export const DURATION = q('fim') + S(1.9);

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
export const OAR: Record<string, number> = {perfumes: 0.9622, saude: 1.4671, cofrinho: 1.2068, sacola: 0.61, calendario: 0.88, moeda: 1.68, logo: 2.2163, selo: 1};
