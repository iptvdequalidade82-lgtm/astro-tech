export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 60;

/** Narração (Isabela, take A, 57,63 s) acelerada 6% na mixagem (atempo). */
export const TEMPO = 1.06;
/** Segundos da narração original -> frame do vídeo. */
export const S = (raw: number) => Math.round((raw / TEMPO) * FPS);

export const DURATION = Math.round(57.0 * FPS); // voz termina em ~54,4 s + cartela final

/** Tempos (s) das palavras na narração original (transcrição ElevenLabs). */
export const T = {
  cansaco: 0, constante: 0.882, corpo: 2.241, pesado: 2.717, dores: 4.005, nao: 4.841, passam: 5.224,
  isso: 6.815, inflamacao: 8.011, silenciosa: 8.94, acumulo: 10.298, toxinas: 11.122, organismo: 12.341, orgFim: 13.154,
  conheca: 13.967, balsamo: 15.0, vital: 15.778,
  auxilia: 17.09, limpeza: 17.949, sangue: 18.692, limpa: 19.574, figado: 20.155, regula: 21.176, intestino: 21.815,
  combate: 23.231, processos: 23.87, inflamatorios: 24.543, ainda: 27.028, cuida: 27.446, prostata: 28.2, prostataFim: 29.129,
  com: 29.826, graviola: 30.128, salsa: 31.463, hibisco: 33.216, chicoria: 34.354, cranberry: 35.852, cranFim: 36.92,
  essa: 37.245, formula: 37.616, poderosa: 38.127, ajuda: 39.3, corpo2: 40.287, ficar: 41.181, novo: 41.622, novo2: 42.098, novoFim: 42.609,
  mais: 43.305, disposicao: 43.688, menos: 45.117, desconforto: 45.639, qualidade: 47.171, vida: 48.251, verdade: 48.692, verdadeFim: 49.493,
  voce: 50.306, encontra: 50.805, balsamo2: 51.514, farmacia: 53.348, rodocentro: 54.289, general: 55.879, carneiro: 56.564, fim: 57.632,
};

/** Proporção (largura/altura) do recorte do frasco. */
export const FRASCO_AR = 504 / 1202;

export const C = {
  // dor (frio, grafite)
  graf: '#14181B',
  grafLuz: '#232A2F',
  osso: '#D8D2C6',
  brasa: '#D9572E',
  // produto (rótulo: verde-floresta, kraft, dourado)
  floresta: '#0B2216',
  verde: '#1C4A2E',
  verdeLuz: '#2F6B43',
  kraft: '#E8D7B0',
  creme: '#F4ECDA',
  ouro: '#D2AA55',
  ouroClaro: '#F1D493',
  tinta: '#163D26',
  // Rodocentro
  laranja: '#F47A10',
  laranjaFundo: '#E35F00',
  azul: '#1E4FC2',
};

export const SERIF = "'Fraunces', serif";
export const SANS = "'Bricolage', sans-serif";
