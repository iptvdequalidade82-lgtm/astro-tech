import tempos from './tempos.json';
/** Número que aparece na placa final, ex.: '(38) 99999-9999'. null = placa provisória. */
export const WHATSAPP: string | null = '(38) 98828-5128';
export const FPS = 30, OBTURADOR = 0.55, WIDTH = 1080, HEIGHT = 1920, DUR = 22.9;
/** Início (s) da n-ésima ocorrência de uma palavra na narração. */
export const T = (p: string, n = 1) => {
  const w = tempos.palavras.filter((x) => x.t.replace(/[^\p{L}]/gu, '').toLowerCase() === p.toLowerCase())[n - 1];
  if (!w) throw new Error('palavra não encontrada: ' + p);
  return w.ini;
};
export const COR = {vermelho: '#C8000C', sombraAm: '#6A0008', branco: '#FFF8EA', ouro: '#FFD314', sombraVm: '#5E0006', zap: '#25D366'};
