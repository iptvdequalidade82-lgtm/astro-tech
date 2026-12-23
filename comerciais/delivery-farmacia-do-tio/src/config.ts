export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const SEGUNDOS = 22.8;
export const DURATION = Math.round(SEGUNDOS * FPS);

/** Cores medidas no logo original. */
export const COR = {
  amarelo: '#FDF203',
  azul: '#0B4C9D',
  azulEscuro: '#07306B',
  branco: '#FFFFFF',
  whatsapp: '#25D366',
};

/** Dados da assinatura. O número veio do Instagram da farmácia (bio e artes), não do Felipe: falta confirmar.
 *  Para tirar do vídeo, troque por null. */
export const CONTATO: {whatsapp: string | null; instagram: string; cidade: string} = {
  whatsapp: '(43) 99687-4475',
  instagram: '@farmaciadotio2',
  cidade: 'Wenceslau Braz - PR',
};
