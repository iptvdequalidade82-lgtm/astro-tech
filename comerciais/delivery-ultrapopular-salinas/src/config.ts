import tempos from './tempos.json';
/** Número que aparece na plaquinha final, ex.: '(38) 99999-9999'. null = plaquinha provisória "NÚMERO DA LOJA AQUI". */
export const WHATSAPP: string | null = null;
export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
export const DUR = 22.9;
/** Início (s) da n-ésima ocorrência de uma palavra na narração. */
export const T = (p: string, n = 1) => {
  const w = tempos.palavras.filter((x) => x.t.replace(/[^\p{L}]/gu, '').toLowerCase() === p.toLowerCase())[n - 1];
  if (!w) throw new Error('palavra não encontrada: ' + p);
  return w.ini;
};
