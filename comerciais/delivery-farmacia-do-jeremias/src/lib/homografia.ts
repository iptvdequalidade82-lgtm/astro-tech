/** matrix3d que leva o retângulo w x h aos 4 cantos (se, sd, id, ie). */
export const paraQuad = (w: number, h: number, q: [number, number][]): string => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const d = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / d, k = (dx1 * dy3 - dx3 * dy1) / d;
  const a = (x1 - x0 + g * x1) / w, b = (x3 - x0 + k * x3) / h, c = (y1 - y0 + g * y1) / w, e = (y3 - y0 + k * y3) / h;
  return `matrix3d(${a},${c},0,${g / w},${b},${e},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
};
