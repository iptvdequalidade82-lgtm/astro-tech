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
  fralda: P('produto-fralda', 1167, 1171, {h: 540}),
  lencos: P('produto-lencos-johnsons', 1233, 902, {w: 500}),
  sabonete: P('produto-sabonete-granado-bebe', 551, 1315, {h: 520}),
  leite: P('produto-leite', 906, 1238, {h: 540}),
  colonia: P('produto-colonia-huggies', 621, 1355, {h: 480}),
  pomada: P('produto-bepantol-baby', 1460, 1047, {w: 520}),
  // fraldas (fotos enviadas pelo cliente)
  huggiesNatural: P('produto-fralda-huggies-natural-care', 1368, 832, {w: 520}),
  huggiesPants: P('produto-fralda-huggies-pants', 1337, 1232, {h: 400}),
  huggiesTripla: P('produto-fralda-huggies-tripla-protecao', 1050, 1269, {h: 420}),
  monica: P('produto-fralda-turma-da-monica', 1035, 836, {w: 460}),
};

/** Vitrine (cena 04): prateleira de cima só com fraldas, de baixo com o resto da linha infantil. */
export const FRALDAS = [PROD.fralda, PROD.huggiesNatural, PROD.monica, PROD.huggiesPants, PROD.huggiesTripla];
export const MIX = [PROD.lencos, PROD.sabonete, PROD.leite, PROD.colonia, PROD.pomada];
