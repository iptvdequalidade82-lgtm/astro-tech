export const FPS = 60, WIDTH = 1080, HEIGHT = 1920;
/** Quando a locução começa. As palavras abaixo já estão no tempo do vídeo. */
export const N0 = 0.2;
export const DUR = 22.7;
/** WhatsApp da loja, ex.: '(43) 99999-9999'. null = o painel mostra um número de marcação, e a peça é só prévia. */
export const WHATSAPP: string | null = null;
export const MARCACAO = '(00) 00000-0000';
export const INSTAGRAM = '@otifarmaarapoti_';
const w = (s: number) => +(s + N0).toFixed(3);
/** Início de cada palavra (faster-whisper em cima da locução). */
export const P = {
  achou: w(0.02), caro: w(0.34), valor: w(0.9), receita: w(1.6), antes: w(2.42), sair: w(2.86), de1: w(3.14), farmacia1: w(3.36), em1: w(3.92), farmacia2: w(4.04),
  faca: w(4.8), cotacao: w(5.18), oti: w(5.86), arapoti: w(6.58), eSo: w(7.34), mandar: w(7.68), lista: w(8.12), foto: w(8.96), receita2: w(9.38), pelo: w(9.84), whats: w(10.02),
  nossa: w(10.82), confere: w(11.36), itens: w(11.98), informa: w(12.52), quanto: w(12.94), fica: w(13.2), compra: w(13.76), gostou: w(14.32), valor2: w(14.84),
  voce: w(15.44), confirma: w(15.68), pedido: w(16.22), combina: w(16.86), entrega: w(17.36), casa: w(17.74), chame: w(18.34), oti2: w(18.72), pelo2: w(19.34), numero: w(19.54), aparece: w(20.04), tela: w(20.52), fim: w(21.03),
} as const;
