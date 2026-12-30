type Pt = [number, number];
/** matrix3d que leva o retângulo 0,0..w,h aos quatro cantos (sentido horário a partir do superior esquerdo). */
export const matriz = (w: number, h: number, q: Pt[]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d, a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, e = y1 - y0 + g * y1, f = y3 - y0 + k * y3;
  return `matrix3d(${[a / w, e / w, 0, g / w, b / h, f / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`;
};
