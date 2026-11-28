/**
 * MULT FARMA — "Na palma da sua mão"
 * Configuração central do comercial. Tudo que muda entre versões fica aqui:
 * tempos de cena, cores, textos, slots de narração e de efeitos sonoros.
 */

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 24 * FPS; // 1440 frames

/** Converte segundos em frames (60 fps). */
export const s = (sec: number) => Math.round(sec * FPS);

/** Janelas das cenas (frames). As sobreposições são as transições por continuidade. */
export const SCENES = {
  hook: {from: 0, dur: s(3.4)}, //            0–3.4s  Precisou? → explosão verde → logo → vira tela do celular
  phone: {from: s(2.9), dur: s(4.6)}, //      2.9–7.5s celular 3D + conversa no WhatsApp
  products: {from: s(7.2), dur: s(5.1)}, //   7.2–12.3s produtos por categoria
  delivery: {from: s(12.0), dur: s(5.3)}, //  12–17.3s cena 3D de delivery (Three.js)
  confirm: {from: s(17.0), dur: s(3.3)}, //   17–20.3s pino → celular volta + tipografia 3D em camadas
  logo: {from: s(20.0), dur: s(4.0)}, //      20–24s  fitas de luz 3D → logo → CTA em balão
} as const;

export const COLORS = {
  green: '#00843D', // verde institucional (amostrado do selo oficial)
  greenDeep: '#005A2A',
  greenInk: '#0A2E1A',
  greenSoft: '#E6F3EA',
  red: '#E30613', // vermelho do logotipo
  redDeep: '#B0040F',
  white: '#FFFFFF',
  paper: '#F5F7F4',
  ink: '#111B15',
  waHeader: '#0B6B3A',
  waBg: '#EFEAE2',
  waOut: '#D9FDD3',
} as const;

export const FONT_DISPLAY = '"Inter Tight", Inter, sans-serif'; // família única: Inter Tight (títulos) + Inter (interface)
export const FONT_UI = 'Inter, sans-serif';

/**
 * ASSETS — os arquivos com sufixo -TEMP são placeholders recortados das
 * capturas do Instagram. Substitua pelos arquivos oficiais mantendo o nome
 * (ou altere aqui) e renderize de novo. Nada mais precisa mudar.
 */
export const ASSETS = {
  logo: 'brand/logo-multfarma.png', // logo oficial enviado (sem símbolo)
  logoRatio: 1800 / 1200,
  symbol: 'brand/simbolo-multfarma.png', // símbolo oficial (enviado em amarelo; aplicado em verde)
};

/**
 * Fotos de produto (PNG com fundo transparente, ≥ 1500 px). Enquanto for null,
 * a cena mostra uma embalagem "blank" neutra no mesmo lugar e proporção.
 * Ex.: infantilHero: 'products/xo-baby.png'
 */
export const PRODUCT_IMAGES: Record<string, string | null> = {
  infantilHero: 'products/xo-baby.png', // Xô Inseto Baby 100 mL
  belezaHero: 'products/nivea-facial.png', // Nivea Facial 7 em 1
  belezaApoio: 'products/clear-men.png', // Clear Men Ice Cool Menthol 400 mL
  higieneHero: 'products/colgate.png', // Colgate Natural Extracts Purificante
  higieneApoio: 'products/listerine.png', // Listerine Melancia & Hortelã 500 mL
};

/* ------------------------------------------------------------------ */
/* NARRAÇÃO — estrutura pronta. Coloque o arquivo em public/audio/      */
/* e preencha NARRATION_FILE. Cada fala tem início marcado; se gravar   */
/* em takes separados, preencha `file` em cada linha.                   */
/* ------------------------------------------------------------------ */
export const NARRATION_FILE: string | null = null; // não usado: a narração entra fala a fala (abaixo)

/** Take gerado no ElevenLabs (voz "Mateus", eleven_v4), normalizado a -14 LUFS.
 *  Cada fala é um trecho [inSec, outSec] do arquivo, posicionado no frame `from`. */
export const NARRATION_TAKE = 'audio/narracao.wav';
/** V10: versão só visual (sem narração, trilha ou efeitos). Mude para true para religar a voz. */
export const AUDIO_ENABLED = true; // narração religada (sem trilha e sem efeitos)
export const NARRATION: {from: number; text: string; inSec: number; outSec: number; file: string | null}[] = [
  {from: s(0.3), text: 'Precisou de alguma coisa da farmácia?', inSec: 0.0, outSec: 1.95, file: null},
  {from: s(3.4), text: 'Chama a Mult Farma no WhatsApp.', inSec: 2.12, outSec: 3.88, file: null},
  {from: s(7.6), text: 'Do cuidado com o bebê, à beleza e à higiene do dia a dia…', inSec: 4.02, outSec: 7.87, file: null},
  {from: s(12.5), text: '…a gente leva até você.', inSec: 7.87, outSec: 9.55, file: null},
  {from: s(18.2), text: 'Seu cuidado, onde você estiver.', inSec: 9.68, outSec: 12.02, file: null},
  {from: s(20.75), text: 'Mult Farma. Com você em todos os momentos.', inSec: 12.12, outSec: 15.45, file: null},
];

/* ------------------------------------------------------------------ */
/* TRILHA E SFX — mapa de sincronização. Os arquivos que você já tem    */
/* entram em public/audio/ e são apontados em SFX_FILES / MUSIC_FILE.   */
/* Enquanto o valor for null, o cue fica mudo (nada é inventado).       */
/* ------------------------------------------------------------------ */
export const MUSIC_FILE: string | null = null; // ex.: 'audio/trilha.mp3'
export const MUSIC_VOLUME = 0.55;
export const MUSIC_DUCK = 0.28; // volume da trilha enquanto a narração fala

export type SfxKind =
  | 'pop'
  | 'whoosh'
  | 'swoosh_soft'
  | 'click'
  | 'type'
  | 'send'
  | 'notification'
  | 'riser'
  | 'impact'
  | 'engine'
  | 'pin'
  | 'success'
  | 'logo_hit'
  | 'shine';

export const SFX_FILES: Record<SfxKind, string | null> = {
  pop: null,
  whoosh: null,
  swoosh_soft: null,
  click: null,
  type: null,
  send: null,
  notification: null,
  riser: null,
  impact: null,
  engine: null,
  pin: null,
  success: null,
  logo_hit: null,
  shine: null,
};

/** Cada cue tem o pico no frame indicado (o arquivo começa `lead` frames antes). */
export const SFX_CUES: {at: number; kind: SfxKind; vol?: number; lead?: number; note: string}[] = [
  {at: 4, kind: 'swoosh_soft', note: 'letras de "Precisou?" sobem'},
  {at: s(0.95), kind: 'pop', note: '"?" vermelho entra com overshoot'},
  {at: s(1.55), kind: 'whoosh', note: 'círculo verde explode do "?"'},
  {at: s(2.05), kind: 'impact', vol: 0.8, note: 'logo entra (spring)'},
  {at: s(2.95), kind: 'swoosh_soft', note: 'verde encolhe e vira a tela do celular'},
  {at: s(3.35), kind: 'whoosh', vol: 0.6, note: 'celular gira para o 3D'},
  {at: s(3.75), kind: 'type', note: 'digitação no campo de mensagem'},
  {at: s(4.45), kind: 'send', note: 'mensagem enviada'},
  {at: s(5.45), kind: 'notification', note: 'resposta da Mult Farma chega'},
  {at: s(6.35), kind: 'send', vol: 0.7, note: 'segunda mensagem do cliente'},
  {at: s(7.25), kind: 'whoosh', note: 'push para dentro da tela'},
  {at: s(7.5), kind: 'pop', note: 'Xô Baby entra girando'},
  {at: s(9.05), kind: 'whoosh', vol: 0.7, note: 'troca de categoria: beleza'},
  {at: s(10.65), kind: 'whoosh', vol: 0.7, note: 'troca de categoria: saúde'},
  {at: s(12.0), kind: 'whoosh', note: 'whip-pan para a cena de delivery'},
  {at: s(12.1), kind: 'engine', vol: 0.6, lead: 0, note: 'moto (loop curto até 14s)'},
  {at: s(14.2), kind: 'swoosh_soft', note: 'câmera sobe para vista de mapa'},
  {at: s(14.8), kind: 'pin', note: 'pino de destino cai'},
  {at: s(16.6), kind: 'pin', vol: 0.6, note: 'moto chega / pino pulsa'},
  {at: s(17.0), kind: 'whoosh', note: 'cabeça do pino se expande e vira o fundo verde'},
  {at: s(17.25), kind: 'swoosh_soft', note: 'celular atravessa o espaço girando'},
  {at: s(18.05), kind: 'notification', note: '"Pedido entregue!" chega no chat'},
  {at: s(18.4), kind: 'swoosh_soft', vol: 0.7, note: '"SEU CUIDADO," monta atrás do aparelho'},
  {at: s(18.65), kind: 'whoosh', vol: 0.6, note: '"ONDE VOCÊ" voa para frente do aparelho'},
  {at: s(18.8), kind: 'pop', vol: 0.7, note: '"ESTIVER." assenta'},
  {at: s(19.45), kind: 'whoosh', note: 'dolly: câmera atravessa a tipografia'},
  {at: s(20.45), kind: 'riser', lead: s(0.45), note: 'fitas de luz espiralam até o centro'},
  {at: s(20.45), kind: 'logo_hit', note: 'assinatura sonora — encontro das fitas + logo'},
  {at: s(21.25), kind: 'shine', vol: 0.5, note: 'brilho atravessa o logo'},
  {at: s(21.67), kind: 'pop', vol: 0.6, note: 'balão do CTA nasce (digitando…)'},
  {at: s(22.0), kind: 'send', vol: 0.6, note: 'balão vira "Faça seu pedido pelo WhatsApp"'},
];
