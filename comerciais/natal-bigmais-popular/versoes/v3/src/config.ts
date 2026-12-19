export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 1500; // 25 s
export const s = (sec: number) => Math.round(sec * FPS);

// Paleta tirada do post de Natal da BIG+ Popular.
export const C = {
  navy: '#13235A',
  navyDeep: '#0A1438',
  blue: '#1F3FA8',
  yellow: '#FFD21A',
  yellowDeep: '#F2B705',
  red: '#E31B23',
  cream: '#FBF3E2',
  creamDeep: '#EFE0C2',
  gold: '#E2B23C',
  white: '#FFFFFF',
};

// Proporção largura/altura dos recortes em public/prod.
export const AR: Record<string, number> = {
  azul: 0.744, huggies: 0.827, icon: 0.425, listerine: 0.438, million: 0.382, nivea: 0.358,
  oleo: 0.415, sara: 0.969, scandal: 1.041, serum: 0.322,
};

// Tempos das palavras na narração (narracao-completa-v2.mp3), em segundos.
export const T = {
  ho: [0.19, 0.71, 1.27],
  papai: 2.44, chegou: 3.12, big: 3.72, popular: 4.08, promocoes: 5.08, jamais: 5.52, vistas: 6.12,
  isso: 6.96, descontos: 7.92, ate: 8.48, noventa: 8.72, cento: 9.44,
  anote: 10.08, agenda: 11.12, dias: 11.96, vinte1: 12.29, dois: 12.56, tres: 13.28, dezembro: 13.6,
  vem: 14.29, big2: 14.8, matriz: 15.8, centro: 16.2, avenida: 16.56, brasil: 16.96, vila: 17.48,
  gente: 18.29, espera: 18.8, voce: 19.28,
  natal: 20.07, bigmais: 20.72, amor: 21.64, economia: 22.4, fim: 23.44,
};

/** Proporção (largura/altura) dos objetos reais recortados (public/obj). */
export const OAR: Record<string, number> = {caixa_base: 1.3058, caixa_papel: 1.3058, aberto2_0: 1.3058, aberto2_1: 1.2824, aberto2_2: 1.2547, bolas_0: 0.7784, bolas_1: 0.7912, bolas_2: 0.7852, calendario: 0.8802, estrela: 0.9796, fita: 0.7451, galho: 2.1091, gorro: 1.2528, laco: 0.7236, presente_amarelo: 1.0412, presente_azul: 0.9338, sacola: 0.6103};
