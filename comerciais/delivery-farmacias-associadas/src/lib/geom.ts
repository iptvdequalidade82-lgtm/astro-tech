/** Geometria compartilhada: a tela verde da abertura vira exatamente a tela do celular. */
export const SCREEN = {w: 600, h: 1318, cx: 540, cy: 985, r: 80}; // proporção da tela do celular gerado no Flow
export const SCREEN_BOX = {
  left: SCREEN.cx - SCREEN.w / 2,
  top: SCREEN.cy - SCREEN.h / 2,
  right: SCREEN.cx + SCREEN.w / 2,
  bottom: SCREEN.cy + SCREEN.h / 2,
};
export const BEZEL = 20;
export const STATUS_H = 44;
export const HEADER_H = 128;
/** Centro do avatar do chat em coordenadas globais (tela de frente). */
export const AVATAR = {
  x: SCREEN_BOX.left + 26 + 38 + 40,
  y: SCREEN_BOX.top + STATUS_H + HEADER_H / 2,
  d: 76,
};
