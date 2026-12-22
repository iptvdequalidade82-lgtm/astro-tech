/**
 * REDE MASTERFARMA — Jardim Alegre (Telêmaco Borba-PR). Comunicado: novos números de WhatsApp.
 * Conceito "Salve o novo número": vermelho do logo + cinza-escuro + branco, amarelo dos posts da loja como destaque.
 * A cruz do logo vira a transição; os dois números são os heróis.
 */
import tempos from '../assets/locucao/tempos.json';

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const S = (sec: number) => Math.round(sec * FPS);

export const VOZ_FILE = 'audio/narracao.mp3';
export const T = tempos as Record<string, number>;
export type Deixa = keyof typeof tempos;
export const q = (k: Deixa) => S(T[k]);
export const DURATION = q('fim') + S(2.6);

export const C = {
  red: '#D73743',
  redHot: '#EE4652',
  redDeep: '#A51F2C',
  wine: '#5E0E17',
  gray: '#353536',
  ink: '#232324',
  white: '#FFFFFF',
  paper: '#F5F2EF',
  yellow: '#FFC928',
  wa: '#25D366',
  waDeep: '#128C4B',
} as const;

export const FONT = '"Rubik", sans-serif';

/** Números: conforme o Instagram e o link da bio da loja (com o 9), confirmados pelo usuário. */
export const NUM1 = {ddd: '(42)', a: '98869', b: '7533'};
export const NUM2 = {ddd: '(42)', a: '98873', b: '7640'};
export const AR = {logo: 2.8233, script: 4.1739};
