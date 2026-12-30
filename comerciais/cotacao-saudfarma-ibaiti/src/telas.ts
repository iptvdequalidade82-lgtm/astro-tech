import * as THREE from 'three';
/** Texturas desenhadas em canvas: caixas, conversa, receita, sacola. */
const F = (w: number, px: number) => `${w} ${px}px Figtree`;
export const tela = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; f(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, cor: string) => { g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const CX = [
  {cor: '#0E8F8A', claro: '#BFEBE6', w: 3.5, h: 1.0, d: 1.9, n: '30 comprimidos'}, {cor: '#2F62C8', claro: '#CBDCFB', w: 3.1, h: 0.86, d: 1.7, n: '20 comprimidos'},
  {cor: '#EE7A16', claro: '#FFE0C0', w: 3.6, h: 1.08, d: 1.9, n: '60 cápsulas'}, {cor: '#7A3FB0', claro: '#E5D3F6', w: 3.0, h: 0.92, d: 1.7, n: '30 comprimidos'}] as const;
/** Frente da caixa genérica: sem nome de remédio, sem marca. */
export const frente = (i: number) => { const c = CX[i], W = 1100, H = Math.round(W * c.h / c.w); return tela(W, H, (g) => {
  g.fillStyle = '#FCFCFA'; g.fillRect(0, 0, W, H); g.fillStyle = c.cor; g.fillRect(0, 0, W * 0.2, H);
  g.save(); g.beginPath(); g.rect(W * 0.2, 0, W, H); g.clip(); g.fillStyle = c.claro; g.beginPath(); g.arc(W * 1.02, H * 1.05, H * 0.86, 0, 7); g.fill(); g.fillStyle = c.cor; g.beginPath(); g.arc(W * 1.02, H * 1.05, H * 0.5, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#fff'; g.font = F(900, H * 0.62); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), W * 0.1, H * 0.54);
  g.textAlign = 'left'; g.fillStyle = '#23252B'; g.font = F(800, 92); g.fillText('Medicamento', W * 0.245, H * 0.4); g.fillStyle = c.cor; g.font = F(700, 50); g.fillText(c.n, W * 0.248, H * 0.69);
}); };
export const topo = (i: number) => { const c = CX[i], W = 900, H = Math.round(W * c.d / c.w); return tela(W, H, (g) => { g.fillStyle = '#FCFCFA'; g.fillRect(0, 0, W, H); g.fillStyle = c.cor; g.fillRect(0, 0, W * 0.2, H); g.fillStyle = c.claro; g.fillRect(W * 0.2, H * 0.86, W, H * 0.14); g.fillStyle = '#23252B'; g.font = F(800, 74); g.textBaseline = 'middle'; g.fillText('Medicamento', W * 0.26, H * 0.45); }); };

export const lista = () => tela(1200, 1120, (g) => {
  rr(g, 0, 0, 1200, 1120, 70, '#D9FDD3'); g.fillStyle = '#10261A'; g.font = F(800, 88); g.fillText('Minha lista', 80, 150);
  for (let i = 0; i < 4; i++) { const y = 250 + i * 186; rr(g, 80, y, 116, 116, 30, CX[i].cor); g.fillStyle = '#fff'; g.font = F(900, 78); g.textAlign = 'center'; g.fillText(String(i + 1), 138, y + 86); g.textAlign = 'left'; g.fillStyle = '#10261A'; g.font = F(700, 80); g.fillText('Medicamento ' + (i + 1), 240, y + 84); }
  g.fillStyle = '#5E7F69'; g.font = F(700, 46); g.fillText('10:24', 900, 1064); visto(g, 1040, 1030, 1.35);
});
const visto = (g: CanvasRenderingContext2D, x: number, y: number, k: number) => { g.strokeStyle = '#3FA7E8'; g.lineWidth = 7 * k; g.lineCap = 'round'; g.lineJoin = 'round'; for (const d of [0, 22]) { g.beginPath(); g.moveTo(x + d * k, y + 16 * k); g.lineTo(x + (d + 12) * k, y + 28 * k); g.lineTo(x + (d + 36) * k, y); g.stroke(); } };
/** Conversa. e: 0 vazia, 1 com lista enviada, 2 com resposta da loja. */
export const conversa = (e: number, logo: CanvasImageSource) => tela(900, 1860, (g) => {
  g.fillStyle = '#EFE7DD'; g.fillRect(0, 0, 900, 1860);
  g.fillStyle = '#0A7A5C'; g.fillRect(0, 0, 900, 250); g.fillStyle = '#fff'; g.font = F(700, 38); g.fillText('10:24', 60, 62);
  rr(g, 740, 34, 84, 36, 12, 'rgba(255,255,255,.95)'); rr(g, 828, 44, 8, 16, 4, 'rgba(255,255,255,.95)');
  g.strokeStyle = '#fff'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(58, 146); g.lineTo(34, 170); g.lineTo(58, 194); g.stroke();
  g.save(); g.beginPath(); g.arc(142, 170, 58, 0, 7); g.clip(); g.drawImage(logo, 84, 112, 116, 116); g.restore();
  g.fillStyle = '#fff'; g.font = F(800, 50); g.fillText('SaudFarma Prime', 226, 164); g.font = F(700, 34); g.fillStyle = '#CFEFE4'; g.fillText('Farmácia do Rodrigo', 226, 212);
  rr(g, 90, 286, 720, 116, 24, '#FFF3C9'); g.fillStyle = '#6B5A2A'; g.font = F(700, 30); g.textAlign = 'center'; g.fillText('As mensagens são protegidas com a', 450, 334); g.fillText('criptografia de ponta a ponta.', 450, 376); g.textAlign = 'left';
  if (e >= 1) { rr(g, 250, 440, 616, 560, 36, '#D9FDD3'); g.fillStyle = '#10261A'; g.font = F(800, 46); g.fillText('Minha lista', 290, 512); for (let i = 0; i < 4; i++) { rr(g, 290, 552 + i * 92, 58, 58, 16, CX[i].cor); g.font = F(700, 42); g.fillStyle = '#10261A'; g.fillText('Medicamento ' + (i + 1), 372, 596 + i * 92); } g.fillStyle = '#5E7F69'; g.font = F(700, 28); g.fillText('10:24', 700, 972); visto(g, 782, 948, 0.8); }
  if (e >= 2) { rr(g, 34, 1040, 640, 210, 36, '#fff'); g.fillStyle = '#1C2024'; g.font = F(700, 44); g.fillText('Recebemos sua lista!', 74, 1112); g.fillText('Já vamos verificar.', 74, 1172); g.fillStyle = '#8A9097'; g.font = F(700, 28); g.fillText('10:25', 570, 1226); }
  rr(g, 28, 1710, 710, 108, 54, '#fff'); g.fillStyle = '#8A9097'; g.font = F(700, 42); g.fillText('Mensagem', 90, 1778); g.fillStyle = '#0A9A6E'; g.beginPath(); g.arc(812, 1764, 56, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(790, 1736); g.lineTo(844, 1764); g.lineTo(790, 1792); g.lineTo(799, 1764); g.fill();
});
/** Receita sem nome de paciente, médico ou remédio: linhas de caneta. */
export const receita = () => tela(1400, 1900, (g) => {
  g.fillStyle = '#FFFEFA'; g.fillRect(0, 0, 1400, 1900); g.fillStyle = '#2E6C8E'; g.fillRect(110, 110, 26, 104); g.fillRect(71, 149, 104, 26);
  g.font = F(900, 118); g.fillText('RECEITA', 220, 204); g.fillRect(70, 280, 1260, 6);
  const n = (i: number, k: number) => { const v = Math.sin(i * 12.9 + k * 78.2) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < 4; i++) { const y = 440 + i * 300; g.fillStyle = '#23252B'; g.font = F(800, 92); g.fillText(`${i + 1}.`, 90, y + 30); g.strokeStyle = '#1E3FA8'; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [dy, len, am, lw] of [[0, 900 - i * 70, 34, 9], [104, 620 + i * 40, 20, 6.5]] as const) { g.lineWidth = lw; g.beginPath(); let x = 230; g.moveTo(x, y + dy); let j = 0; while (x < 230 + len) { const q = 26 + n(i + dy, j) * 26, a = am * (0.45 + n(i + dy, j + 50)); if (n(i + dy, j + 9) > 0.86) { x += 40; g.moveTo(x, y + dy); } else { g.bezierCurveTo(x + q * 0.2, y + dy - a * 1.7, x + q * 0.9, y + dy - a * 1.3, x + q * 0.62, y + dy + a * 0.25); g.quadraticCurveTo(x + q * 0.7, y + dy + a * 0.5, x + q, y + dy); x += q; } j++; } g.stroke(); } }
  g.strokeStyle = '#9AA6AE'; g.lineWidth = 4; g.beginPath(); g.moveTo(760, 1720); g.lineTo(1300, 1720); g.stroke(); g.strokeStyle = '#1E3FA8'; g.lineWidth = 8; g.beginPath(); g.moveTo(820, 1700); g.bezierCurveTo(900, 1520, 930, 1780, 990, 1640); g.bezierCurveTo(1020, 1590, 1060, 1760, 1110, 1660); g.bezierCurveTo(1150, 1620, 1180, 1720, 1260, 1650); g.stroke();
});
export const etiqueta = () => tela(700, 380, (g) => { g.fillStyle = '#FFC93A'; g.fillRect(0, 0, 700, 380); g.fillStyle = '#5A0003'; g.font = F(900, 250); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('R$', 390, 204); });
export const cartaoTotal = () => tela(1200, 520, (g) => { rr(g, 0, 0, 1200, 520, 90, '#C4060A'); g.fillStyle = '#FFD25A'; g.font = F(800, 110); g.textAlign = 'center'; g.fillText('TOTAL DA COMPRA', 600, 180); g.fillStyle = '#fff'; g.font = F(900, 240); g.fillText('R$ ?', 600, 430); });
export const nota = () => tela(1000, 450, (g) => { g.fillStyle = '#CFE3C4'; g.fillRect(0, 0, 1000, 450); g.strokeStyle = '#4F7F58'; g.lineWidth = 10; g.strokeRect(30, 30, 940, 390); g.fillStyle = '#7FAE82'; g.beginPath(); g.ellipse(500, 225, 170, 150, 0, 0, 7); g.fill(); g.fillStyle = '#35603F'; g.font = F(900, 150); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 500, 235); g.font = F(900, 70); g.fillText('R$', 130, 100); g.fillText('R$', 870, 360); });
