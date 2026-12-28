import * as THREE from 'three';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';
import {staticFile} from 'remotion';
import {FOTO, type Sup} from './superficies';

export type Parte = {geo: THREE.BufferGeometry; tex: THREE.Texture; folha: boolean};
type Luz = {d: Float32Array; w: number; h: number};
export type Texturas = Record<'logo' | 'letreiro' | 'rotulos' | 'secoes' | 'azulejo' | 'cupom' | 'selo' | 'regra' | 'legenda' | 'pipoca' | 'sacola' | 'fumaca' | 'ceuDia' | 'ceuTarde' | 'multidao', THREE.Texture> & {luzDia: Luz; luzNoite: Luz; motos: Record<'lado' | 'gira' | 'f3' | 'tras' | 'frente', THREE.Texture>; modelos: Record<'arvore' | 'arbusto' | 'poste', Parte[]>};
const tex = (i: HTMLImageElement | HTMLCanvasElement) => { const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; };
const img = async (src: string) => { const i = new Image(); i.src = staticFile(src); await i.decode(); return i; };
const arte = (w: number, h: number, f: (c: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; x.textAlign = 'center'; x.textBaseline = 'middle'; f(x); return tex(c); };
const fonte = (px: number) => `900 ${px}px IdealV`;

/** Luz real (HDR). O sol é cortado: quem faz o sol é a luz direcional, com sombra. */
const luz = async (src: string): Promise<Luz> => { const t = await new RGBELoader().setDataType(THREE.FloatType).loadAsync(staticFile(src)), i = t.image as unknown as {data: Float32Array; width: number; height: number}, d = i.data; for (let k = 0; k < d.length; k++) d[k] = Math.min(d[k], 9); return {d, w: i.width, h: i.height}; };
const foto = async (n: string) => { const [c, r] = await Promise.all([img(`real/${n}-cor.jpg`), img(`real/${n}-rel.jpg`)]), cor = tex(c), rel = tex(r); rel.colorSpace = THREE.NoColorSpace; [cor, rel].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; });
  const k = document.createElement('canvas'); k.width = k.height = 8; const x = k.getContext('2d')!; x.drawImage(c, 0, 0, 8, 8); const p = x.getImageData(0, 0, 8, 8).data; let m = 0; for (let i = 0; i < 256; i += 4) m += (0.2126 * (p[i] / 255) ** 2.2 + 0.7152 * (p[i + 1] / 255) ** 2.2 + 0.0722 * (p[i + 2] / 255) ** 2.2) / 64; FOTO.set(n as Sup, {cor, rel, media: m}); };
const modelos = async () => {
  type P = {n: number; i: number; tex: string; folha: boolean; at: number}; const j = (await (await fetch(staticFile('real/modelos.json'))).json()) as Record<string, P[]>, o: Record<string, Parte[]> = {};
  await Promise.all(Object.entries(j).map(async ([n, ps]) => { const b = await (await fetch(staticFile(`real/${n}.bin`))).arrayBuffer(); o[n] = await Promise.all(ps.map(async (p) => { const g = new THREE.BufferGeometry(); let a = p.at; const f = (k: number) => { const v = new Float32Array(b, a, p.n * k); a += p.n * k * 4; return new THREE.BufferAttribute(v, k); }; g.setAttribute('position', f(3)); g.setAttribute('normal', f(3)); g.setAttribute('uv', f(2)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, a, p.i), 1)); const t = tex(await img(`real/${p.tex}`)); t.flipY = false; return {geo: g, tex: t, folha: p.folha}; })); }));
  return o as Texturas['modelos'];
};

export const carregar = async (): Promise<Texturas> => {
  const ff = new FontFace('IdealV', `url(${staticFile('img/montserrat-900i.woff2')})`, {weight: '900'}); await ff.load(); (document.fonts as unknown as {add(f: FontFace): void}).add(ff);
  const [logo, letr, cd, ct, mu, luzDia, luzNoite, mod] = await Promise.all([img('img/logo-ideal-farma-cartao.png'), img('img/logo-fachada.png'), img('real/ceu-dia.jpg'), img('real/ceu-tarde.jpg'), img('real/multidao.png'), luz('real/luz-dia.hdr'), luz('real/luz-noite.hdr'), modelos(), ...['calcada', 'asfalto', 'grama', 'reboco', 'madeira', 'telha', 'couro', 'casca'].map(foto)]);
  const nm = ['lado', 'gira', 'f3', 'tras', 'frente'] as const, motos = Object.fromEntries(await Promise.all(nm.map(async (n) => [n, tex(await img(`real/moto-${n}.png`))]))) as Texturas['motos'];
  // corta as laterais, onde havia braços interrompidos pela borda da foto
  const plateia = tex(mu); plateia.offset.x = 97 / 900; plateia.repeat.x = 783 / 900;
  return {
    motos, logo: tex(logo), letreiro: tex(letr), ceuDia: tex(cd), ceuTarde: tex(ct), multidao: plateia, luzDia, luzNoite, modelos: mod,
    // rótulos genéricos (sem marca) para as caixas das prateleiras: 8 x 2
    rotulos: arte(1024, 512, (c) => { const cs = ['#0A86CE', '#E5141B', '#1FA67A', '#F28C1E', '#7B3FA0', '#0B4FA0', '#E0447C', '#E9B80C'];
      for (let i = 0; i < 16; i++) { const x = (i % 8) * 128, y = i < 8 ? 0 : 256, cor = cs[(i * 3 + (i >> 3)) % 8], cheio = i % 3 === 2; c.fillStyle = cheio ? cor : '#FBFCFE'; c.fillRect(x, y, 128, 256); const tinta = cheio ? '#fff' : '#26324A';
        c.fillStyle = cheio ? 'rgba(255,255,255,.9)' : cor; if (i % 2) c.fillRect(x, y + 170, 128, 62); else { c.beginPath(); c.arc(x + 64, y + 172, 40, 0, 7); c.fill(); }
        c.fillStyle = tinta; c.fillRect(x + 14, y + 34, 84 + (i * 7) % 18, 20); c.globalAlpha = 0.55; c.fillRect(x + 14, y + 66, 62, 8); c.fillRect(x + 14, y + 82, 76, 8); c.fillRect(x + 14, y + 98, 48, 8); c.globalAlpha = 1; } }),
    secoes: arte(2048, 128, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 2048, 128); c.font = fonte(62); ['PERFUMARIA', 'MEDICAMENTOS', 'HIGIENE'].forEach((s, i) => { c.fillStyle = '#0B2F7A'; c.fillText(s, 341 + i * 683, 68); if (i) c.fillRect(i * 683 - 5, 0, 10, 128); }); }),
    azulejo: arte(256, 1024, (c) => { c.fillStyle = '#C9CED6'; c.fillRect(0, 0, 256, 1024); for (let j = 0; j < 24; j++) for (let i = -1; i < 3; i++) { const v = 238 + ((i * 7 + j * 13) % 5) * 3; c.fillStyle = `rgb(${v},${v},${v + 2})`; c.fillRect(i * 128 + (j % 2) * 64 + 2, j * 42.67 + 2, 124, 38.6); } }),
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
