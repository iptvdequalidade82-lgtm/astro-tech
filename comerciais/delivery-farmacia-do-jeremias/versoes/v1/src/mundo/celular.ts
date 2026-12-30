import * as THREE from 'three';
import {seg} from '../lib/tempo';
import {fala, M} from '../tempos';
import {TINTA} from './materiais';
import {acaso} from './pecas-objetos';
/** Tela do celular desenhada em canvas 740x1540. A conversa só mostra o que a narração diz. */
export const criarTela = (selo: HTMLImageElement) => {
  const c = document.createElement('canvas'); c.width = 740; c.height = 1540; const x = c.getContext('2d')!;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const f = (p: number, t: number) => {x.font = `${p} ${t}px 'Baloo 2'`;};
  const rr = (a: number, b: number, w: number, h: number, r: number) => {x.beginPath(); x.roundRect(a, b, w, h, r); x.fill();};
  const balao = (txt: string[], y: number, k: number, meu: boolean, T = 58) => {
    if (k <= 0) return; f(700, T); const L = Math.round(T * 1.24); const w = Math.max(...txt.map((s) => x.measureText(s).width)) + (meu ? 150 : 76), h = txt.length * L + 54, X = meu ? 740 - w - 34 : 34;
    x.save(); x.translate(meu ? 706 : 34, y + h); x.scale(k, k); x.translate(-(meu ? 706 : 34), -(y + h)); x.fillStyle = meu ? '#D9FDD3' : '#FFFFFF'; rr(X, y, w, h, 34); x.fillStyle = '#1C2B33'; txt.forEach((s, i) => x.fillText(s, X + 36, y + 20 + T + i * L));
    if (meu) {x.strokeStyle = '#53BDEB'; x.lineWidth = 7; x.lineCap = x.lineJoin = 'round'; for (const d of [0, 20]) {x.beginPath(); x.moveTo(X + w - 92 + d, y + h - 40); x.lineTo(X + w - 78 + d, y + h - 26); x.lineTo(X + w - 50 + d, y + h - 58); x.stroke();}}
    x.restore();
  };
  return {tex, atualizar(t: number) {
    const chama = t > 15, texto = 'Quero fazer um pedido!', n = Math.round(seg(t, M.abreConversa + 0.35, M.envia - 0.4, 0, texto.length, 'cruise')), foi = t >= M.envia;
    x.fillStyle = '#EFE7DC'; x.fillRect(0, 0, 740, 1540); x.fillStyle = '#E3D8C8'; for (let i = 0; i < 60; i++) {x.beginPath(); x.arc(740 * acaso(i, 1), 300 + 1040 * acaso(i, 2), 9 + (i % 4) * 5, 0, 7); x.fill();}
    x.fillStyle = '#0B7A5C'; x.fillRect(0, 0, 740, 262); x.drawImage(selo, 34, 88, 146, 146); x.fillStyle = '#fff'; f(800, 60); x.fillText('Farmácia do', 206, 146); x.fillText('Jeremias', 206, 212);
    if (!chama) {balao([texto.slice(0, 11), texto.slice(12)], 330, foi ? seg(t, M.envia, M.envia + 0.3, 0.3, 1, 'popOver') : 0, true, 76);}
    else balao(['Quero fazer', 'um pedido!'], 520, 1, true);
    // o teclado sobe quando a conversa abre e leva o campo de texto junto
    const tecl = chama ? 0 : seg(t, M.abreConversa, M.abreConversa + 0.3, 0, 1, 'softLand'), topo = 1540 - 560 * tecl, escrevendo = n > 0 && !foi && !chama, alto = 124 + 116 * tecl, cy = topo - 56 - alto;
    x.fillStyle = '#FFFFFF'; rr(28, cy, 560, alto, 62); x.fillStyle = escrevendo ? '#1C2B33' : '#9AA3A8'; const T = 46 + 40 * tecl; f(700, T);
    if (escrevendo) {
      const l1 = texto.slice(0, Math.min(n, 11)), l2 = texto.slice(12, n); x.fillText(l1, 66, cy + 100); x.fillText(l2, 66, cy + 202);
      const ult = n > 12 ? l2 : l1; x.fillStyle = TINTA.whatsapp; x.fillRect(66 + x.measureText(ult).width + 8, cy + (n > 12 ? 130 : 28), 8, 84);
    } else x.fillText('Mensagem', 70, cy + alto / 2 + T * 0.34);
    if (tecl > 0) {
      x.fillStyle = '#D3D7DC'; x.fillRect(0, topo, 740, 560); const apertada = escrevendo && t < M.envia - 0.36 && t * 1000 % 61 < 45 ? texto[n - 1].toLowerCase() : '';
      const tecla = (l: string, X: number, Y: number, w: number) => {const on = l !== '' && l === apertada; x.fillStyle = on ? TINTA.whatsapp : '#FFFFFF'; rr(X, Y + (on ? 4 : 0), w, 106, 14); x.fillStyle = on ? '#fff' : '#1C2B33'; f(700, 50); x.textAlign = 'center'; x.fillText(l.trim(), X + w / 2, Y + 70); x.textAlign = 'left';};
      ['qwertyuiop', 'asdfghjklç', 'zxcvbnm'].forEach((r, j) => [...r].forEach((l, i) => tecla(l, 14 + i * 71.5 + (j === 2 ? 107 : 0), topo + 24 + j * 126, 62)));
      tecla(' ', 157, topo + 402, 420); tecla('!', 598, topo + 402, 62); 
    }
    const by = cy + alto / 2, ap = 1 - 0.16 * seg(t, M.envia - 0.1, M.envia, 0, 1) * seg(t, M.envia, M.envia + 0.15, 1, 0); x.fillStyle = TINTA.whatsapp; x.beginPath(); x.arc(660, by, 62 * ap, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(634, by - 32); x.lineTo(696, by); x.lineTo(634, by + 32); x.lineTo(644, by + 6); x.lineTo(668, by); x.lineTo(644, by - 6); x.closePath(); x.fill();
    tex.needsUpdate = true;
  }};
};
void fala;
