/**
 * ULTRA POPULAR — Institucional (Uruana-GO)
 * Tempos em segundos, do alinhamento palavra a palavra da locução (ElevenLabs, voz Betina, take B),
 * já somado o deslocamento VOZ.
 */
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

export const VOZ = 0.2;
/** Início das palavras na locução crua. */
const W = {
  atencao: 0.08, moradores: 0.8, uruana: 1.4,
  se: 2.2, precisa: 2.64, medicamentos: 3.36, perfumaria: 4.36, produtos: 5.2, saude: 5.92,
  venha: 6.72, ultra: 7.36, popular: 7.88,
  melhor: 8.52, preco: 9.12, cidade: 9.6, aqui: 10.16,
  e: 10.96, precisar: 11.48, entregamos: 12.16, conforto: 12.96, casa: 14.05,
  quem: 14.69, comparou: 14.92, economizou: 15.6,
  venha2: 16.72, ser: 16.96, ultra2: 17.24, popular2: 17.44, voce: 17.92, tambem: 18.32, vem: 18.88,
  // a pedido do cliente o telefone NÃO é narrado: a locução é cortada logo após "vem!" (audio/locucao-sem-numero.wav).
  // ddd marca só o instante em que a assinatura entra (onde começaria o número).
  ddd: 19.68,
  fimVoz: 19.22,
  // chamada final gravada à parte (audio/whats.wav, mesma voz): "Compre pelo nosso WhatsApp! Entregamos na sua casa!"
  // início do clipe; dentro dele: "Compre" +0.08 s, "WhatsApp" +0.96 s, "Entregamos" +1.84 s, fim ≈ +3.7 s
  whats: 19.8,
};
export const T = Object.fromEntries(Object.entries(W).map(([k, v]) => [k, v + VOZ])) as Record<keyof typeof W, number>;
/** Assinatura fica ~4 s na tela (tempo de ler loja e telefone); sem trilha, mais que isso vira silêncio morto. */
export const DUR = 25.6;
export const DURATION = s(DUR);

export const C = {
  red: '#E0101A',
  redHot: '#FF2A2F',
  redDeep: '#9A0610',
  redNight: '#5E030A',
  yellow: '#FFD21F',
  yellowHot: '#FFE45C',
  yellowDeep: '#F0A300',
  maroon: '#5A0710',
  white: '#FFFFFF',
  cream: '#FFF6E6',
};

export const FONT = {
  display: '"Archivo", "Montserrat", sans-serif',
  round: '"Montserrat", sans-serif',
};
export const TYPE = {
  head: {fontFamily: FONT.display, fontWeight: 900, fontStretch: '72%'} as const,
  ui: {fontFamily: FONT.round, fontWeight: 800} as const,
};
export const shadowFor = (size: number, color: string = '#7A0510') =>
  `0 ${Math.max(3, size * 0.045)}px 0 ${color}, 0 ${size * 0.09}px ${size * 0.16}px rgba(50,0,6,0.38)`;

export const INFO = {
  loja: 'Drogaria Ultra Popular',
  cidade: 'Uruana',
  telefone: '(62) 99647-8459',
  ilustrativas: 'Imagens meramente ilustrativas.',
  // advertência obrigatória (ANVISA, RDC 96/2008) quando aparece medicamento isento de prescrição
  advertencia: 'SE PERSISTIREM OS SINTOMAS, O MÉDICO DEVERÁ SER CONSULTADO.',
};
