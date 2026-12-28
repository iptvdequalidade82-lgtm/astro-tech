import * as THREE from 'three';
import {staticFile} from 'remotion';

export type Texturas = Record<'logo' | 'loja' | 'cupom' | 'selo' | 'regra' | 'legenda' | 'pipoca' | 'sacola' | 'fumaca', THREE.Texture>;
const tex = (i: HTMLImageElement | HTMLCanvasElement) => { const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; };
const img = async (src: string) => { const i = new Image(); i.src = staticFile(src); await i.decode(); return i; };
const arte = (w: number, h: number, f: (c: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; x.textAlign = 'center'; x.textBaseline = 'middle'; f(x); return tex(c); };
const fonte = (px: number) => `900 ${px}px RubikV`;

export const carregar = async (): Promise<Texturas> => {
  const ff = new FontFace('RubikV', `url(${staticFile('img/rubik-900.woff2')})`, {weight: '900'}); await ff.load(); (document.fonts as unknown as {add(f: FontFace): void}).add(ff);
  const [logo, loja] = await Promise.all([img('img/logo-ideal-farma-cartao.png'), img('img/loja.jpg')]);
  return {
    logo: tex(logo), loja: tex(loja),
    cupom: arte(1024, 512, (c) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, 1024, 512); c.fillStyle = '#0A86CE'; c.fillRect(0, 0, 230, 512);
      c.save(); c.translate(115, 256); c.rotate(-Math.PI / 2); c.fillStyle = '#fff'; c.font = fonte(84); c.fillText('IDEAL', 0, -38); c.fillText('FARMA', 0, 48); c.restore();
      c.strokeStyle = '#0A86CE'; c.lineWidth = 8; c.setLineDash([22, 18]); c.beginPath(); c.moveTo(262, 0); c.lineTo(262, 512); c.stroke();
      c.fillStyle = '#E5141B'; c.font = fonte(250); c.fillText('1', 400, 262); c.fillStyle = '#0A1F5C'; c.font = fonte(128); c.fillText('CUPOM', 730, 200); c.font = fonte(52); c.fillStyle = '#0A86CE'; c.fillText('MOTO ELÉTRICA', 730, 318);
    }),
    selo: arte(700, 190, (c) => { c.fillStyle = '#E5141B'; c.beginPath(); c.roundRect(4, 4, 692, 182, 60); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(100, 95, 34, 0, 7); c.fill(); c.font = fonte(112); c.fillText('AO VIVO', 405, 102); }),
    legenda: arte(900, 260, (c) => { c.fillStyle = '#0A1F5C'; c.beginPath(); c.roundRect(4, 4, 892, 252, 44); c.fill(); c.fillStyle = '#FFC21A'; c.font = fonte(66); c.fillText('LOCUTOR', 450, 72); c.fillStyle = '#fff'; c.font = fonte(134); c.fillText('FABIANO', 450, 172); }),
    regra: arte(1600, 330, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(6, 6, 1588, 318, 60); c.fill(); c.fillStyle = '#0A1F5C'; c.font = fonte(94); c.fillText('A CADA R$ 50 EM COMPRAS,', 800, 108); c.fillStyle = '#E5141B'; c.font = fonte(116); c.fillText('VOCÊ GANHA 1 CUPOM', 800, 226); }),
    pipoca: arte(800, 220, (c) => { c.fillStyle = '#E5141B'; c.fillRect(0, 0, 800, 220); c.fillStyle = '#fff'; c.font = fonte(150); c.fillText('PIPOCA', 400, 118); }),
    fumaca: arte(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 126); g.addColorStop(0, 'rgba(255,250,245,.75)'); g.addColorStop(0.5, 'rgba(255,250,245,.3)'); g.addColorStop(1, 'rgba(255,250,245,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }),
    sacola: arte(1024, 1024, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 1024, 1024); c.fillStyle = '#0A86CE'; c.fillRect(0, 900, 1024, 124); c.drawImage(logo, 112, 180, 800, 604); }),
  };
};
