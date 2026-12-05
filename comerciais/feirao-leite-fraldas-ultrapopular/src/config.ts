/**
 * FEIRÃO DO LEITE E FRALDAS — Drogaria Ultra Popular (Uruana-GO)
 * Tempos em segundos, tirados do alinhamento palavra a palavra da locução (ElevenLabs, voz Betina),
 * já somado o deslocamento VOZ (a locução começa em VOZ s para o papel rasgar antes do "Alô").
 * Trocar a voz = trocar public/audio/locucao.wav e os valores de W (tempos da fala crua).
 */
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

export const VOZ = 0.4;
/** Início das palavras na locução crua (Betina). */
const W = {
  alo: 0.16, mamaes: 0.72, papais: 1.2, uruana: 1.64,
  ja: 2.64, lista: 3.76, compras: 4.28, porque: 4.72,
  sete1: 5.52, oito1: 6.0, dez1: 6.44, grande: 7.6, feirao: 8.08, leite: 8.64, fraldas: 9.12,
  serao: 10.2, dois: 10.56, ofertas: 11.36, produtos: 12.84, infantil: 13.52,
  precos: 14.48, imperdiveis: 14.96, economizar: 16.16, verdade: 17.04,
  salve: 18.08, data: 19.08, sete2: 19.6, oito2: 20.32, dez2: 20.76,
  naoFique: 21.6, vemAi: 23.0, oportunidade: 23.56, cuidar: 25.74, mais: 26.88, gastando: 27.76, fimVoz: 29.44,
};
export const T = Object.fromEntries(Object.entries(W).map(([k, v]) => [k, v + VOZ])) as Record<keyof typeof W, number>;
export const DUR = 34.0;
export const DURATION = s(DUR);

export const C = {
  red: '#E0101A',
  redHot: '#FF2A2F',
  redDeep: '#9A0610',
  redNight: '#5E030A',
  yellow: '#FFD21F',
  yellowHot: '#FFE45C',
  yellowDeep: '#F0A300',
  maroon: '#5A0710', // contorno da tipografia (como na arte de referência)
  white: '#FFFFFF',
  cream: '#FFF6E6',
};

export const FONT = {
  display: '"Archivo", "Montserrat", sans-serif',
  round: '"Montserrat", sans-serif',
};
/** Estilos tipográficos prontos: título condensado black e apoio em Montserrat. */
export const TYPE = {
  head: {fontFamily: FONT.display, fontWeight: 900, fontStretch: '72%'} as const,
  ui: {fontFamily: FONT.round, fontWeight: 800} as const,
};
/** Sombra dura curta + sombra suave: volume sem cara de clip-art. */
export const shadowFor = (size: number, color: string = '#7A0510') =>
  `0 ${Math.max(3, size * 0.045)}px 0 ${color}, 0 ${size * 0.09}px ${size * 0.16}px rgba(50,0,6,0.38)`;

export const INFO = {
  loja: 'Drogaria Ultra Popular',
  cidade: 'Uruana',
  telefone: '(62) 99647-8459',
  evento: 'Feirão do Leite e Fraldas',
  datas: '7 e 8 de dezembro',
  /** Frase obrigatória (NBCAL) para leites — exibida nas cenas com a lata e na assinatura. */
  avisoMS: 'O Ministério da Saúde informa: o aleitamento materno evita infecções e alergias e é recomendado até os 2 (dois) anos de idade ou mais.',
};
