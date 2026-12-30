export const FPS = 60, WIDTH = 1080, HEIGHT = 1920, DUR = 22.3;
/** Telefone da Otifarma no guia Arapoti Mais (30/12/2026). FALTA CONFIRMAR que atende no WhatsApp antes de publicar. */
export const WHATSAPP = '(43) 3557-1115';
export const COR = {azul: '#2F7FDD', marinho: '#123A7A', verde: '#2FA36F', branco: '#FFFFFF', tinta: '#15233B', vermelho: '#D5281F'};
/** Tempo em que cada palavra começa na narração + respiro inicial. */
export const N0 = 0.2;
const w = (s: number) => N0 + s;
export const P = {
  achou: w(0.02), caro: w(0.34), valor: w(0.9), receita: w(1.6), antes: w(2.42), sair: w(2.86), de: w(3.14), farmacia1: w(3.36), em: w(3.92), farmacia2: w(4.04), faca: w(4.8), cotacao: w(5.18), oti: w(5.86), arapoti: w(6.58),
  eso: w(7.34), mandar: w(7.68), sua: w(7.86), lista: w(8.12), ou: w(8.5), foto: w(8.96), receita2: w(9.38), pelo: w(9.84), whats: w(10.02), nossa: w(10.82), equipe: w(11.0), confere: w(11.36), itens: w(11.98),
  informa: w(12.52), quanto: w(12.94), fica: w(13.2), compra: w(13.76), gostou: w(14.32), valor2: w(14.84), voce: w(15.44), confirma: w(15.68), pedido: w(16.22), combina: w(16.86), entrega: w(17.36), casa: w(17.74),
  chame: w(18.34), oti2: w(18.72), pelo2: w(19.34), numero: w(19.54), aparece: w(20.04), tela: w(20.52), fim: w(21.03),
};
/** Viradas de câmera: quando começam, para onde vão. */
export const V = {antes: 2.5, verde: 3.42, madeira: 4.06, muro: 4.86, mesa: 7.42, equipe: 10.86, celular: 12.6, etiqueta: 14.42, volta: 15.5, porta: 17.42, fim: 18.42};
