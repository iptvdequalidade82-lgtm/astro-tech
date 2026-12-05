/**
 * IDEAL FARMA — 10 ANOS · Campanha "Moto elétrica"
 * Tudo que muda entre versões fica aqui. As durações das cenas seguem a
 * marcações da narração (src/versao.tsx, uma por cidade). Se a voz for trocada,
 * atualize só os CUES da versão (em segundos) — as cenas se reposicionam sozinhas.
 */
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

/** As marcações de tempo (CUES), a cidade e a narração de cada versão ficam em src/versao.tsx. */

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
  // narração: por versão (src/versao.tsx) — ElevenLabs, voz Mateus (eleven_v4), -14 LUFS
  trilha: null as string | null,
};
