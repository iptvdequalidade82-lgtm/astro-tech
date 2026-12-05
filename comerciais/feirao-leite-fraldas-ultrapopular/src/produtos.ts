/**
 * Produtos da linha infantil — somente fotos enviadas pelo cliente (recortadas em public/flow/).
 * Fora do mix: NAN Pro 1 (fórmula infantil para lactentes — promoção comercial proibida pela NBCAL, Lei 11.265/2006).
 * w/h = tamanho na tela (proporção da imagem recortada).
 */
const P = (src: string, iw: number, ih: number, by: {w?: number; h?: number}) => {
  const w = by.w ?? (by.h! * iw) / ih;
  const h = by.h ?? (by.w! * ih) / iw;
  return {src: `flow/${src}.png`, w, h};
};

export const PROD = {
  fralda: P('produto-fralda', 1174, 1178, {h: 540}),
  lencos: P('produto-lencos-johnsons', 1241, 911, {w: 500}),
  sabonete: P('produto-sabonete-granado-bebe', 551, 1315, {h: 520}),
  leite: P('produto-leite', 920, 1252, {h: 540}),
  colonia: P('produto-colonia-huggies', 621, 1355, {h: 480}),
  pomada: P('produto-bepantol-baby', 1472, 1069, {w: 520}),
};

/** Ordem da vitrine (cena 04). */
export const MIX = [PROD.fralda, PROD.lencos, PROD.sabonete, PROD.leite, PROD.colonia, PROD.pomada];
