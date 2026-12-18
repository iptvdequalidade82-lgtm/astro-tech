export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 1800; // 30 s
export const s = (sec: number) => Math.round(sec * FPS);

// Paleta tirada do logo do cliente (fundo #C20E1A, "Ultra" amarelo) + dourado de Natal.
export const C = {
  red: '#C20E1A',
  redHot: '#E3172A',
  redDeep: '#6E040C',
  redInk: '#8A0610',
  yellow: '#FFD21F',
  yellowHot: '#FFE45C',
  gold: '#E9B949',
  goldLight: '#FFE6A3',
  goldDeep: '#8A5A12',
  white: '#FFFFFF',
};

// Proporção (largura/altura) de cada frente recortada em public/prod/<id>.jpg (altura 1000 px).
export const AR: Record<string, number> = {
  '01': 0.932, '02': 0.586, '03': 0.516, '04': 0.647, '05': 0.504, '06': 0.465, '08': 0.493,
  '10': 0.514, '11': 1.28, '12': 0.488, '13': 0.43, '15': 0.455, '16': 0.368, '18': 1.012,
  '19': 0.625, '20': 0.67, '21': 0.501, '22': 0.558, '23': 0.612, '24': 0.576, '25': 0.335,
  '26': 0.68, '27': 0.817,
};

// Esteira de preços (Cena 2) — preço por foto conferido com a planilha do cliente.
export const ESTEIRA = [
  {preco: '89,99', ids: ['10', '06', '23']},
  {preco: '99,99', ids: ['27', '02', '25']},
  {preco: '115,00', ids: ['24', '11', '16']},
  {preco: '130,00', ids: ['04', '22', '13']},
  {preco: '140,00', ids: ['08', '18', '01']},
  {preco: '150,00', ids: ['03']},
];
// Início de cada faixa (s). A 1ª é mais longa para casar com "a partir de... 89,99".
export const ESTEIRA_T = [2.9, 5.6, 7.18, 8.76, 10.34, 11.92, 13.55];

// Destaques (Cena 4) — chamadas do briefing.
export const DESTAQUES = [
  {preco: '235,00', ids: ['21'], selo: 'PREÇO DE OPORTUNIDADE!'},
  {preco: '225,00', ids: ['15'], selo: 'OLHA ESSE PREÇO!'},
  {preco: '205,00', ids: ['05', '20'], selo: 'SUPEROFERTA!'},
  {preco: '185,00', ids: ['19', '26'], selo: 'APROVEITE!'},
  {preco: '167,00', ids: ['12'], selo: 'É PRA LEVAR!'},
];
export const DEST_INI = 987; // frame do 1º destaque
export const DEST_LEN = 122;

// Vitrine final (Cena 5): árvore de Natal de caixas.
export const ARVORE = [['21'], ['15', '20'], ['05', '12', '19'], ['26', '03', '22', '02'], ['01', '27', '24', '10', '23']];

// Packshots oficiais (caixa + frasco) recortados em public/kit/<id>.png — proporção largura/altura.
// Fonte: fotos de estúdio do fabricante (via varejista), conferidas com a caixa fotografada pelo cliente.
export const KIT: Record<string, number> = {
  '21': 1357 / 1400, '20': 1770 / 1400, '05': 1095 / 1084, '01': 1175 / 833, '03': 682 / 680, '04': 1000 / 846, '26': 600 / 567, '10': 906 / 1100, '06': 913 / 1200, '25': 802 / 1151, '24': 1089 / 1113, '11': 1127 / 632, '16': 807 / 1086, '22': 482 / 1127, '13': 852 / 1184, '27': 870 / 889, '15': 863 / 908, '19': 623 / 482, '12': 550 / 556,
};
export const arOf = (id: string) => KIT[id] ?? AR[id];
