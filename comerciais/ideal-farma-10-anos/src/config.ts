/**
 * IDEAL FARMA — 10 ANOS · Campanha "Moto elétrica"
 * Tudo que muda entre versões fica aqui. As durações das cenas seguem a
 * marcações da narração gerada (pausas medidas no áudio). Se a voz for trocada,
 * atualize só os valores de CUES (em segundos) — as cenas se reposicionam sozinhas.
 */
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

/** Início de cada fala (segundos). */
export const CUES = {
  hook: 0, //            "Tá sabendo, Joaquim Távora?"
  premio: 1.75, //       "No dia 30/12, você pode ser o grande sortudo e começar 2027 de moto elétrica nova! É isso mesmo!"
  premio2027: 5.17, //    (palavra "2027")
  premioMoto: 6.42, //    ("de moto elétrica nova")
  premioIsso: 8.52, //    ("É isso mesmo!")
  dezAnos: 9.72, //       "A Ideal Farma está completando 10 anos!"
  historia: 12.77, //     "São 10 anos fazendo parte da vida de vocês,"
  cuidando: 15.67, //     "cuidando,"
  atendendo: 16.47, //    "atendendo"
  construindo: 17.37, //  "e construindo essa história juntos."
  surpresa: 19.37, //     "E, para celebrar essa data tão especial, preparamos uma surpresa incrível!"
  surpresaIncrivel: 22.57,
  participar: 24.27, //   "Participar é muito fácil:"
  cinquenta: 25.92, //    "a cada R$ 50,00 em compras,"
  cupom: 28.62, //        "você ganha um cupom"
  concorrer: 29.77, //    "para concorrer a uma moto elétrica novinha!"
  quantoMais: 31.62, //   "Quanto mais você compra,"
  maisCupons: 32.87, //   "mais cupons acumula"
  chances: 34.47, //      "e maiores são as suas chances de ganhar!"
  encerramento: 36.42, // "Ideal Farma, 10 anos de história com você."
  proximoAno: 39.57, //   "E quem sabe o próximo ano não começa de moto nova?"
  fim: 44,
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
export const FONT = '"Archivo Variable", Archivo, sans-serif';
/** Sistema tipográfico: uma família (Archivo) variando largura e peso.
 *  display = condensada e pesada (números e títulos); text = largura normal; label = expandida e espaçada. */
export const TYPE = {
  display: {fontFamily: '"Archivo Variable", sans-serif', fontStretch: '70%', fontWeight: 850},
  text: {fontFamily: '"Archivo Variable", sans-serif', fontStretch: '100%'},
  label: {fontFamily: '"Archivo Variable", sans-serif', fontStretch: '118%', fontWeight: 700},
} as const;

/**
 * Foto real de Joaquim Távora (pedido do cliente para a abertura). Ela aparece através das
 * letras de JOAQUIM TÁVORA. Coloque em public/cidade/ e preencha; enquanto null, usa a moto.
 */
/** Render de balão do Flow (PNG transparente). Enquanto null, usa o balão vetorial. */
export const BALAO_IMG: string | null = null;
/** Fundo de interior de farmácia (desfocado) para a cena 'Participar é muito fácil'. */
export const FUNDO_FARMACIA = {
  historia: 'fundo/farmacia-corredor.jpg', // cena 04 (cuidado/confiança/história)
  compra: 'fundo/farmacia-prateleira.jpg', // cena 06 (R$ 50 / sacola)
};

export const FOTO_CIDADE: string | null = null; // ex.: 'cidade/joaquim-tavora.jpg'

/** Regulamento — só ligar depois da confirmação oficial do cliente. */
export const PROMO = {
  exemplosCumulativos: false, // R$ 100 = 2 cupons, R$ 150 = 3 cupons
  textoLegal: '', // ex.: 'Imagem meramente ilustrativa. Certificado de Autorização SPA/MF nº ...'
};

/** Áudio: nenhum arquivo autorizado ainda. Faixas prontas para inclusão. */
export const AUDIO = {
  narracao: 'audio/narracao.wav' as string | null, // ElevenLabs, voz Mateus (eleven_v4), -14 LUFS
  trilha: null as string | null,
};
