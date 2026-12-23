/**
 * FARMÁCIAS ASSOCIADAS, PRIMAVERA DO LESTE: Reel "Etiqueta zero" (Farmácia Popular)
 * O que muda entre versões fica aqui: voz, tempos, cidade, cores.
 */
import tempos from '../assets/locucao/tempos.json';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);

/** Voz: para trocar a gravação, substituir public/audio/voz.wav e atualizar tempos.json (e TEMPO). */
export const VOZ_FILE = 'audio/voz.wav';
export const TEMPO = 1.06; // tempos.json está no ritmo da gravação original; voz.wav foi acelerada 6 %
export const N0 = 0.1;

/** Frame absoluto em que a n-ésima ocorrência da palavra começa a ser dita. */
export const W = (palavra: string, n = 1): number => {
  const p = (tempos as [string, number][]).filter(([w]) => w.toLowerCase() === palavra.toLowerCase())[n - 1];
  if (!p) throw new Error(`palavra fora do roteiro: ${palavra} (${n})`);
  return s(N0 + p[1] / TEMPO);
};

/** Cortes, em frames absolutos: cada cena começa um pouco antes da sua primeira palavra. */
export const CORTE = {
  s1: 0,
  s2: W('Nas', 1) - 3,
  s3: W('São') - 3,
  s4: W('Para', 2) - 4,
  s5: W('Cuide') - 4,
  s6: W('Passe') - 4,
  s7: W('Farmácias', 3) - 5,
};
export const DURATION = W('FIM') + s(1.9) + 25; // os 25 frames deixam a assinatura cantada terminar

export const CIDADE = 'Primavera do Leste';

export const C = {
  teal: '#01AAA9', // medido no logo original enviado
  tealDeep: '#008786',
  tealInk: '#064B4C',
  tealSoft: '#CFEFEE',
  orange: '#FC7903', // medido no logo original enviado
  orangeDeep: '#D95F00',
  orangeSoft: '#FFE3CA',
  gray80: '#58595B',
  gray60: '#808285',
  paper: '#F7F5F2',
  white: '#FFFFFF',
  popular: '#D8232A', // vermelho da placa do programa, como nos posts da loja
  ink: '#1D2321',
} as const;

export const FONT_DISPLAY = '"Archivo", sans-serif';
export const FONT_UI = '"Inter", sans-serif';
