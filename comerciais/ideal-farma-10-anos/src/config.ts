/**
 * IDEAL FARMA — 10 ANOS · Campanha "Moto elétrica"
 * Tudo que muda entre versões fica aqui. As durações das cenas seguem a
 * LEITURA ESTIMADA do roteiro oficial (~2,6 palavras/s). Quando a narração
 * definitiva chegar, troque apenas os valores de CUES (em segundos) pelas
 * marcações reais da voz — as cenas se reposicionam sozinhas.
 */
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

/** Início de cada fala (segundos). */
export const CUES = {
  hook: 0, //            "Tá sabendo, Joaquim Távora?"
  premio: 2.25, //       "No dia 31/12, você pode ser o grande sortudo e começar 2027 de moto elétrica nova! É isso mesmo!"
  premio2027: 5.0, //    (palavra "2027")
  premioMoto: 6.6, //    ("de moto elétrica nova")
  premioIsso: 8.6, //    ("É isso mesmo!")
  dezAnos: 9.6, //       "A Ideal Farma está completando 10 anos!"
  historia: 12.7, //     "São 10 anos fazendo parte da vida de vocês,"
  cuidando: 15.4, //     "cuidando,"
  atendendo: 16.2, //    "atendendo"
  construindo: 17.0, //  "e construindo essa história juntos."
  surpresa: 18.9, //     "E, para celebrar essa data tão especial, preparamos uma surpresa incrível!"
  surpresaIncrivel: 21.3,
  participar: 23.4, //   "Participar é muito fácil:"
  cinquenta: 24.9, //    "a cada R$ 50,00 em compras,"
  cupom: 27.0, //        "você ganha um cupom"
  concorrer: 29.0, //    "para concorrer a uma moto elétrica novinha!"
  quantoMais: 31.7, //   "Quanto mais você compra,"
  maisCupons: 33.0, //   "mais cupons acumula"
  chances: 34.6, //      "e maiores são as suas chances de ganhar!"
  encerramento: 37.0, // "Ideal Farma, 10 anos de história com você."
  proximoAno: 40.2, //   "E quem sabe o próximo ano não começa de moto nova?"
  fim: 46.0,
};
export const DURATION = s(CUES.fim);

export const COLORS = {
  blue: '#0080C0', // azul institucional (amostrado do logotipo)
  blueMid: '#0060A0',
  navy: '#002060', // azul profundo do logotipo
  navyDeep: '#00143F',
  sky: '#EAF4FB',
  red: '#DE1011', // vermelho de "Farma"
  white: '#FFFFFF',
  ink: '#0B1B3A',
  gold: '#C9A55A', // uso pontual (10 anos)
};
export const FONT = '"Inter Tight", Inter, sans-serif';

/**
 * Foto real de Joaquim Távora (pedido do cliente para a abertura). Ela aparece através das
 * letras de JOAQUIM TÁVORA. Coloque em public/cidade/ e preencha; enquanto null, usa a moto.
 */
export const FOTO_CIDADE: string | null = null; // ex.: 'cidade/joaquim-tavora.jpg'

/** Regulamento — só ligar depois da confirmação oficial do cliente. */
export const PROMO = {
  exemplosCumulativos: false, // R$ 100 = 2 cupons, R$ 150 = 3 cupons
  textoLegal: '', // ex.: 'Imagem meramente ilustrativa. Certificado de Autorização SPA/MF nº ...'
};

/** Áudio: nenhum arquivo autorizado ainda. Faixas prontas para inclusão. */
export const AUDIO = {
  narracao: null as string | null, // ex.: 'audio/narracao.wav'
  trilha: null as string | null,
};
