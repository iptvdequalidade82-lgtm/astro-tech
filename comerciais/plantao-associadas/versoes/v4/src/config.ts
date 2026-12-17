/**
 * FARMÁCIAS ASSOCIADAS (Pedra Preta-MT) — Reel "Aviso de Plantão", domingo 20/12.
 * Locução: voz Márcio (escolhida pelo cliente no vídeo de delivery). Tempos por palavra vindos do ElevenLabs.
 */
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

/** Atraso da locução (s). */
export const N0 = 1.0; // 1 s de sirene antes da primeira palavra
/** Início de cada palavra-chave na locução (s, sem o atraso). */
export const P = {
  atencao: 0, pedra: 0.72, preta: 0.96, aviso: 1.6, plantao: 2.24,
  neste: 3.12, domingo: 3.52, vinte: 4.32, dezembro: 4.72,
  farmacias: 5.52, associadas: 6.08, estara: 6.84, plantao2: 7.28,
  das: 8.04, sete: 8.28, manha: 8.88, as: 9.28, dezenove: 9.6, horas: 10.24, seteNoite: 10.84, noite: 11.2,
  entao: 12.04, jaSabe: 12.52,
  precisou: 13.48, medicamentos: 13.92, produtos: 14.92, cuidados: 16.08,
  conte: 17.6, farmacias2: 18.16, pedra2: 19.44,
  sempre: 20.6, perto: 20.96, voce: 21.44, cuidando: 22.13, saude: 23.04, toda: 24.0, familia: 24.48,
  fim: 25.12,
} as const;
/** Frame absoluto em que a palavra começa. */
export const W = (k: keyof typeof P) => s(N0 + P[k]);
export const DURATION = W('fim') + s(3.2);

/* Marca (Guia de Uso da Marca) */
export const C = {
  teal: '#33BAAB',
  tealDeep: '#1F8F84',
  tealInk: '#0E4E48',
  night: '#06231F',
  tealSoft: '#D6F1EE',
  orange: '#F25C19',
  orangeDeep: '#C9440B',
  orangeSoft: '#FCDECF',
  gray80: '#58595B',
  paper: '#F7F5F2',
  white: '#FFFFFF',
} as const;

export const FONT = '"Archivo", sans-serif';

/* Contato (fechamento) */
export const WHATSAPP = '(66) 99933-1395'; // enviado pelo cliente
export const INSTA = '@farmacias_associadaspp'; // do print do Instagram

/* Trilha institucional da rede (versão de fundo) */
export const MUSIC_FILE = 'audio/trilha-cama.wav';
export const MUSIC_UNDER = 0.2;
export const MUSIC_END = 0.5;

