/**
 * FARMÁCIAS ASSOCIADAS — Reel de delivery "Guarda a chave"
 * Tudo que muda entre versões fica aqui: voz escolhida, tempos, cores, número do WhatsApp,
 * imagens do Flow e trilha.
 */
import tempos from '../assets/locucao/tempos.json';

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

/* ---------------- VOZ ---------------- */
export type Voz = 'gabriel' | 'marcio' | 'betina';
export const VOZ: Voz = 'marcio'; // escolhida pelo cliente
export const VOZ_FILE = `audio/${VOZ}.mp3`;
export const VOZ_GAIN = 1.0;
/** Atraso da locução em relação ao início do vídeo (s). */
export const N0 = 0.2;
type Palavra = keyof (typeof tempos)['gabriel'];
/** Frame absoluto em que a palavra começa (já com o atraso N0). */
export const W = (p: Palavra) => s(N0 + (tempos as Record<Voz, Record<Palavra, number>>)[VOZ][p]);

/** Duração total: fim da fala + respiro de assinatura. */
export const DURATION = W('fim') + s(2.2);

/* ---------------- MARCA (Guia de Uso da Marca) ---------------- */
export const C = {
  teal: '#33BAAB', // Pantone 326 C
  tealDeep: '#1F8F84',
  tealInk: '#0E4E48',
  tealSoft: '#D6F1EE', // 20% do verde
  orange: '#F25C19', // Pantone 172 C
  orangeDeep: '#C9440B',
  orangeSoft: '#FCDECF', // 20% do laranja
  gray80: '#58595B', // cinza 80K
  gray60: '#808285', // cinza 60K
  paper: '#F7F5F2',
  white: '#FFFFFF',
  ink: '#1D2321',
  waHeader: '#075E54',
  waBg: '#EFEAE2',
  waOut: '#D9FDD3',
} as const;

export const FONT_DISPLAY = '"Archivo", sans-serif'; // títulos: Archivo itálico largo (eco do lettering "Associadas")
export const FONT_UI = '"Inter", sans-serif'; // interface do celular

/* ---------------- DADOS COMERCIAIS ---------------- */
/** WhatsApp da loja. null = ainda não enviado pelo cliente (aparece um marcador visível no rascunho). */
export const WHATSAPP: string | null = '(66) 9607-1878'; // do print enviado (wa.me/556696071878)

/* ---------------- IMAGENS DO FLOW ---------------- */
/** Arquivos em public/flow/. null = ainda não gerado (o rascunho mostra um marcador). */
export const FLOW = {
  chaveiro: 'chaveiro-a.png' as string | null, // 1. chaveiro isolado (recortado)
  gancho: 'gancho.png' as string | null, // 2. gancho de parede (recortado)
  motoMascote: 'moto-lateral.png' as string | null, // 3. mascote na moto, vista lateral (recortado)
  motoChegada: 'moto-34b.png' as string | null, // 3b. mascote na moto, 3/4 sorrindo (chegada na porta)
  porta: 'porta.jpg' as string | null, // 4. porta de casa, 9:16
};

/* ---------------- TRILHA ---------------- */
/** Música institucional da rede. `cama` = canal lateral (L−R), que abaixa a voz cantada. */
export const MUSIC_FILE: string | null = 'audio/trilha-cama.wav';
export const MUSIC_UNDER = 0.22; // sob a locução
export const MUSIC_END = 0.5; // depois da última palavra
