/** LOGO da Farmácia do Tio redesenhado em vetor, medido no original (assets/marca). Único lugar com o traçado.
 *  Todos os paths estão no mesmo sistema de coordenadas (VIEWBOX). O amarelo do círculo NÃO faz parte dos paths. */
import {COR} from '../config';

/** Círculo amarelo: centro e raio. O viewBox é o quadrado que o contém. */
export const CIRCULO = {cx: 372.2, cy: 317.2, r: 258.6};
export const VIEWBOX = `${CIRCULO.cx - CIRCULO.r} ${CIRCULO.cy - CIRCULO.r} ${2 * CIRCULO.r} ${2 * CIRCULO.r}`;

const A = (dx: number) => {
  const p = (x: number, y: number) => `${(x + dx).toFixed(2)} ${y}`;
  return `M${p(191.1, 209.3)}L${p(207, 209.3)}L${p(223.9, 262.2)}L${p(209.5, 262.2)}L${p(206.7, 253.4)}L${p(191.1, 253.4)}L${p(188.3, 262.2)}L${p(173.8, 262.2)}Z`
    + `M${p(198.95, 223.6)}L${p(193.4, 242)}L${p(204.5, 242)}Z`;
};
/** Uma entrada por letra (a animação entra letra a letra). Preencha com fillRule="evenodd". */
export const FARMACIA = [
  'M146.15 209.3H181V220.9H160.2V230.8H178.2V240.6H160.2V262.2H146.15Z',
  A(0),
  'M224.9 209.3H248.5C260 209.3 265.6 214.6 265.6 224.4C265.6 231.6 262.5 236.6 255.8 238.9C258.4 240.3 260.1 242.5 261.6 245.2L269.7 262.2H254L246.6 247.7C244 242.7 242.3 240.9 238.8 240.9V262.2H224.9ZM238.8 220.1V230.9H246.3C250.2 230.9 252.2 229 252.2 225.4C252.2 221.9 250.2 220.1 246.3 220.1Z',
  'M270.6 209.3H288.6L296.05 239.6L303.4 209.3H321.4V262.2H310V223.4L300.9 262.2H290.9L281.8 223.4V262.2H270.6Z',
  A(148.3) + 'M346.6 195.4H356.8L348 206H342.2Z',
  'M403.2 227.1C401.9 222.9 398.9 220.7 394.6 220.7C388.4 220.7 385.1 225.9 385.1 235.7C385.1 245.6 388.3 250.9 394.3 250.9C399.2 250.9 402.3 247.8 403.5 241.6L415.4 245.4C412.9 257 405.7 263.1 394.2 263.1C379.6 263.1 370.9 253 370.9 235.8C370.9 218.4 379.8 208.3 394.4 208.3C404.9 208.3 411.5 213.2 414.2 224.1Z',
  'M418.85 209.3H433.1V262.2H418.85Z',
  A(260.4),
];
export const DO = [
  'M506.5 209.3H526.5C541 209.3 548.2 218.4 548.2 235.6C548.2 253 540.8 262.2 526.3 262.2H506.5ZM520.5 221.3V250.2H525C531.4 250.2 534.3 245.6 534.3 235.7C534.3 226 531.4 221.3 525 221.3Z',
  'M574.45 208.3C589.2 208.3 597.7 218.5 597.7 235.7C597.7 252.9 589.2 263.1 574.45 263.1C559.7 263.1 551.2 252.9 551.2 235.7C551.2 218.5 559.7 208.3 574.45 208.3ZM574.3 220.9C568 220.9 564.6 226 564.6 235.7C564.6 245.4 568 250.6 574.3 250.6C580.6 250.6 584 245.4 584 235.7C584 226 580.6 220.9 574.3 220.9Z',
];
/** As 8 barrinhas à esquerda do T, da esquerda para a direita. */
export const BARRAS = Array.from({length: 8}, (_, i) => {
  const x = +(146.2 + i * 10.64).toFixed(2);
  return `M${x} 278.15H${+(x + 7.65).toFixed(2)}V313.1H${x}Z`;
});
export const T = 'M231.5 278.15H381.85V313.1H331.3V418.85H282.15V313.1H231.5Z';
export const I = ['M389.25 278.15H433.5V313.1H389.25Z', 'M389.25 320.6H433.5V418.85H389.25Z'];

/** A carinha que é o "O". Centro, raios EXTERNOS e espessura do anel. */
export const ROSTO_LOGO = {cx: 520.1, cy: 348.7, rx: 80.55, ry: 73.5, espessura: 10.35};
const {cx, cy, rx, ry, espessura: e} = ROSTO_LOGO;
const elipse = (x: number, y: number, a: number, b: number) => `M${x - a} ${y}A${a} ${b} 0 1 0 ${x + a} ${y}A${a} ${b} 0 1 0 ${x - a} ${y}Z`;
export const ANEL = elipse(cx, cy, rx, ry) + elipse(cx, cy, rx - e, ry - e);
export const OLHOS_LOGO = [{cx: 506.8, cy: 322.6, rx: 7.6, ry: 11.1, giro: 4}, {cx: 536.8, cy: 325.7, rx: 7.6, ry: 11, giro: 4}];
export const BOCA_LOGO = 'M460.3 343.7C529.26 389.37 553.95 364.16 582.3 352.8L582.3 355.3C521.24 411.74 476.21 358.3 460.3 346.2Z';
/** Covinhas: traços de ponta redonda (stroke). */
export const COVINHAS = ['M456.2 350.4C459 344.3 463 339.8 469.8 336.6', 'M573.9 344.2C579.6 347.6 583 352.6 584.9 359.8'];
export const COVINHA_ESPESSURA = 3.5;

/** Desenha o logo inteiro num canvas (placa 3D, botão, sacola). `raio` = raio do círculo amarelo em px do canvas. */
export const desenharLogo = (ctx: CanvasRenderingContext2D, x: number, y: number, raio: number, comCirculo = true) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(raio / CIRCULO.r, raio / CIRCULO.r);
  if (comCirculo) {
    ctx.fillStyle = COR.amarelo;
    ctx.beginPath(); ctx.arc(0, 0, CIRCULO.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.translate(-CIRCULO.cx, -CIRCULO.cy);
  ctx.fillStyle = COR.azul;
  [...FARMACIA, ...DO, ...BARRAS, T, ...I].forEach((d) => ctx.fill(new Path2D(d), 'evenodd'));
  tracarRosto(ctx);
  ctx.restore();
};
const tracarRosto = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = ctx.strokeStyle = COR.azul;
  ctx.fill(new Path2D(ANEL), 'evenodd');
  OLHOS_LOGO.forEach((o) => {ctx.beginPath(); ctx.ellipse(o.cx, o.cy, o.rx, o.ry, (o.giro * Math.PI) / 180, 0, Math.PI * 2); ctx.fill();});
  ctx.fill(new Path2D(BOCA_LOGO));
  ctx.lineWidth = COVINHA_ESPESSURA; ctx.lineCap = 'round';
  COVINHAS.forEach((d) => ctx.stroke(new Path2D(d)));
};
/** Só a carinha (campainha, adesivo). `raio` = raio horizontal externo do anel, em px. */
export const desenharRosto = (ctx: CanvasRenderingContext2D, x: number, y: number, raio: number, fundo: string | null = COR.amarelo) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(raio / rx, raio / rx);
  if (fundo) {ctx.fillStyle = fundo; ctx.beginPath(); ctx.ellipse(0, 0, rx - 1, ry - 1, 0, 0, Math.PI * 2); ctx.fill();}
  ctx.translate(-cx, -cy);
  tracarRosto(ctx);
  ctx.restore();
};
