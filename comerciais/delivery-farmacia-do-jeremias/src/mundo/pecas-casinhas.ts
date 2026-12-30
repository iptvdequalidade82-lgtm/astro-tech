import * as THREE from 'three';
import {TINTA} from './materiais';
import {Massa, cruz, triangulo} from './pecas-base';

export type Esquema = {parede: string; telhado: string; telha: string; porta: string; detalhe: string; vaso: string};

/** Moitinha de flores: massa de folha com pontinhos de cor. */
export const flores = (m: Massa, x: number, y: number, z: number, larg: number, cor: string, det = 6) => {
  const n = Math.max(3, Math.round(larg / 0.3));
  for (let i = 0; i < n; i++) {
    const px = x - larg / 2 + ((i + 0.5) / n) * larg;
    m.bola(0.17, TINTA.folha, px, y + 0.06, z, {det});
    m.bola(0.1, i % 3 === 1 ? TINTA.parede : cor, px + (i % 2 ? 0.05 : -0.05), y + 0.21 + (i % 2) * 0.05, z + 0.06, {det});
  }
};
/** Janela olhando para +Z: moldura gorda, vidro em dois tons, travessas, peitoril e opcionais. (x,y) = centro. */
export const janela = (m: Massa, x: number, y: number, z: number, w: number, h: number, moldura: string, o: {floreira?: string; veneziana?: string; arco?: boolean} = {}) => {
  m.caixa(w + 0.3, h + 0.3, 0.2, moldura, x, y - h / 2 - 0.15, z, {r: 0.09});
  m.caixa(w, h, 0.1, TINTA.vidro, x, y - h / 2, z + 0.09, {r: 0.05});
  m.placa(`refl${w},${h}`, () => {
    const s = new THREE.Shape(), a = w / 2 - 0.06, b = h / 2 - 0.06;
    s.moveTo(-a, b); s.lineTo(a * 0.35, b); s.lineTo(-a, -b * 0.5); s.closePath(); return s;
  }, 0.03, '#D3ECFF', x, y, z + 0.145, {r: 0.005});
  m.caixa(0.09, h, 0.08, moldura, x, y - h / 2, z + 0.14, {r: 0.03, s: 1});
  if (h > 0.75) m.caixa(w, 0.09, 0.08, moldura, x, y - 0.02, z + 0.14, {r: 0.03, s: 1});
  if (o.veneziana) for (const l of [-1, 1]) {
    const vx = x + l * (w / 2 + 0.33);
    m.caixa(0.34, h + 0.16, 0.12, o.veneziana, vx, y - h / 2 - 0.08, z + 0.04, {r: 0.05});
    for (let i = 0; i < 3; i++) m.caixa(0.22, 0.07, 0.05, moldura, vx, y - h / 2 + 0.12 + i * (h / 3), z + 0.1, {r: 0.02, s: 1});
  }
  if (o.floreira) {
    m.caixa(w + 0.34, 0.26, 0.36, TINTA.madeira, x, y - h / 2 - 0.42, z + 0.2, {r: 0.08});
    flores(m, x, y - h / 2 - 0.18, z + 0.22, w + 0.1, o.floreira);
  } else m.caixa(w + 0.46, 0.13, 0.34, moldura, x, y - h / 2 - 0.24, z + 0.08, {r: 0.05});
};
export const porta = (m: Massa, x: number, z: number, w: number, h: number, cor: string, moldura: string, detalhe: string) => {
  m.caixa(w + 0.34, h + 0.17, 0.22, moldura, x, 0, z, {r: 0.09});
  m.caixa(w, h, 0.14, cor, x, 0.02, z + 0.1, {r: 0.06});
  m.caixa(w * 0.62, h * 0.3, 0.06, TINTA.vidro, x, h * 0.58, z + 0.16, {r: 0.05});
  m.caixa(w * 0.62, h * 0.3, 0.05, cor, x, h * 0.16, z + 0.17, {r: 0.05});
  m.bola(0.08, detalhe, x + w * 0.36, h * 0.48, z + 0.22, {det: 6});
  m.caixa(w + 0.6, 0.18, 0.7, TINTA.cinza, x, 0, z + 0.35, {r: 0.07});
};
/** Toldo listrado com babado de meia-lua. (x) centro, (y) alto da fixação, z = parede. */
export const toldo = (m: Massa, x: number, y: number, z: number, larg: number, prof: number, a: string, b: string, queda = 0.62) => {
  const n = Math.max(5, Math.round(larg / 0.52) | 1), f = larg / n, ang = Math.atan2(queda, prof), comp = Math.hypot(queda, prof);
  for (let i = 0; i < n; i++) {
    const px = x - larg / 2 + (i + 0.5) * f, cor = i % 2 ? b : a;
    m.caixa(f * 1.01, 0.12, comp, cor, px, y - queda / 2 - 0.06, z + prof / 2, {r: 0.05, rx: ang, s: 1});
    m.placa(`babado${f.toFixed(3)}`, () => {
      const s = new THREE.Shape(), r = f / 2; s.moveTo(-r, 0.06); s.lineTo(r, 0.06); s.lineTo(r, -0.12); s.absarc(0, -0.12, r, 0, Math.PI, true); s.closePath(); return s;
    }, 0.1, cor, px, y - queda, z + prof, {r: 0.03});
  }
};
/** Telhado de duas águas com telhas em fiadas; cumeeira ao longo de Z (oitão para a frente). */
export const telhadoOitao = (m: Massa, w: number, d: number, y: number, h: number, e: Esquema, aba = 0.4) => {
  m.placa(`oitao${w},${h}`, triangulo(w, h), d, e.parede, 0, y - 0.02, 0, {r: 0.1});
  const W = w / 2 + aba, ang = Math.atan2(h, w / 2), comp = W / Math.cos(ang) + 0.05, topo = y + h + 0.1, n = Math.max(4, Math.round(comp / 0.62)), p = comp / n;
  for (const l of [-1, 1]) for (let i = 0; i < n; i++) {
    const s = (i + 0.5) * p, cx = l * Math.cos(ang) * s, cy = topo - Math.sin(ang) * s;
    m.caixa(p * 1.24, 0.24, d + aba * 2, i % 2 ? e.telha : e.telhado, cx, cy - 0.1, 0, {rz: -l * (ang - 0.09), r: 0.1});
  }
  m.caixa(0.46, 0.3, d + aba * 2 + 0.14, e.telhado, 0, topo - 0.12, 0, {r: 0.14});
};
const chamine = (m: Massa, x: number, y: number, z: number, h: number) => {
  m.caixa(0.62, h, 0.62, TINTA.parede, x, y, z, {r: 0.1});
  m.caixa(0.82, 0.24, 0.82, TINTA.coral, x, y + h - 0.08, z, {r: 0.09});
};
/** Caixa d'água azul de laje: cara de cidade brasileira. */
export const caixaDagua = (m: Massa, x: number, y: number, z: number, s = 1) => {
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.caixa(0.14 * s, 0.4 * s, 0.14 * s, TINTA.cinza, x + a * 0.42 * s, y, z + b * 0.42 * s, {r: 0.04, s: 1});
  m.cil(0.62 * s, 0.76 * s, 0.8 * s, '#3E8FE0', x, y + 0.36 * s, z, {r: 0.1 * s});
  m.cil(0.8 * s, 0.6 * s, 0.24 * s, '#5FA8F0', x, y + 1.12 * s, z, {r: 0.08 * s});
};

/** Casinha de oitão para a frente. */
export const casinha = (e: Esquema) => {
  const m = new Massa(), w = 4, d = 4.2, h = 2.7;
  m.caixa(w + 0.24, 0.4, d + 0.24, e.detalhe, 0, 0, 0, {r: 0.12});
  m.caixa(w, h, d, e.parede, 0, 0, 0, {r: 0.18, s: 3});
  telhadoOitao(m, w, d, h, 2, e);
  m.cil(0.5, 0.5, 0.2, TINTA.branco, 0, h + 0.75, d / 2 - 0.02, {rx: Math.PI / 2, r: 0.05});
  m.cil(0.35, 0.35, 0.14, TINTA.vidro, 0, h + 0.75, d / 2 + 0.1, {rx: Math.PI / 2, r: 0.03});
  porta(m, -0.85, d / 2, 0.95, 1.8, e.porta, TINTA.branco, TINTA.sol);
  janela(m, 0.95, 1.5, d / 2, 1, 0.95, TINTA.branco, {floreira: e.vaso});
  for (const l of [-1, 1]) m.em(l * w / 2, 0, 0, l * Math.PI / 2, () => janela(m, 0, 1.55, 0, 1.1, 1, TINTA.branco));
  toldo(m, -0.85, 2.52, d / 2, 1.5, 0.7, e.porta, TINTA.parede, 0.34);
  chamine(m, 1.15, h + 0.7, -0.9, 1.7);
  return m.geo();
};
/** Casa comprida: cumeeira ao longo de X, varanda e duas janelas. */
export const casaVaranda = (e: Esquema) => {
  const m = new Massa(), w = 5.4, d = 3.8, h = 2.6;
  m.caixa(w + 0.24, 0.4, d + 0.24, e.detalhe, 0, 0, 0, {r: 0.12});
  m.caixa(w, h, d, e.parede, 0, 0, 0, {r: 0.18, s: 3});
  m.em(0, 0, 0, Math.PI / 2, () => telhadoOitao(m, d, w, h, 1.6, e, 0.36));
  porta(m, 0, d / 2, 1, 1.85, e.porta, TINTA.branco, TINTA.sol);
  for (const l of [-1, 1]) janela(m, l * 1.75, 1.5, d / 2, 0.95, 0.9, TINTA.branco, {floreira: e.vaso});
  for (const l of [-1, 1]) m.em(l * w / 2, 0, 0, l * Math.PI / 2, () => janela(m, 0, 1.55, 0, 1, 0.95, TINTA.branco));
  // água-furtada
  m.em(0, h + 0.35, 1.05, 0, () => {
    m.caixa(1.3, 0.95, 1.4, e.parede, 0, 0, 0, {r: 0.1});
    m.placa('agf', triangulo(1.3, 0.6), 1.4, e.parede, 0, 0.9, 0, {r: 0.05});
    for (const l of [-1, 1]) m.caixa(1.08, 0.18, 1.75, e.telha, l * 0.42, 1.16, 0.05, {rz: -l * 0.72, r: 0.08});
    janela(m, 0, 0.55, 0.7, 0.55, 0.55, TINTA.branco);
  });
  // varandinha
  for (const l of [-1, 1]) m.cil(0.09, 0.09, 2.05, TINTA.branco, l * 0.95, 0.1, d / 2 + 0.95, {lados: 10});
  toldo(m, 0, 2.6, d / 2, 2.2, 1, e.telhado, TINTA.parede, 0.4);
  chamine(m, -1.7, h + 0.8, -0.4, 1.5);
  return m.geo();
};
/** Lojinha de laje com vitrine, toldo e caixa d'água. */
export const lojinha = (e: Esquema) => {
  const m = new Massa(), w = 4.2, d = 3.8, h = 3.5;
  m.caixa(w + 0.2, 0.45, d + 0.2, e.detalhe, 0, 0, 0, {r: 0.12});
  m.caixa(w, h, d, e.parede, 0, 0, 0, {r: 0.18, s: 3});
  m.caixa(w + 0.36, 0.42, d + 0.36, e.telhado, 0, h - 0.12, 0, {r: 0.16});
  m.caixa(w - 0.3, 0.1, d - 0.3, TINTA.cinza, 0, h + 0.24, 0, {r: 0.04});
  janela(m, 0.75, 1.35, d / 2, 1.75, 1.35, TINTA.branco);
  porta(m, -1.25, d / 2, 0.9, 1.95, e.porta, TINTA.branco, TINTA.sol);
  toldo(m, 0, 2.95, d / 2, w - 0.2, 0.95, e.telhado, TINTA.parede, 0.5);
  for (const l of [-1, 1]) m.em(l * w / 2, 0, 0, l * Math.PI / 2, () => {janela(m, -0.85, 1.9, 0, 0.8, 1, TINTA.branco); janela(m, 0.85, 1.9, 0, 0.8, 1, TINTA.branco);});
  for (const x of [-1.7, 1.75]) {m.cil(0.24, 0.32, 0.42, TINTA.coral, x, 0, d / 2 + 0.5); m.bola(0.38, TINTA.folha, x, 0.68, d / 2 + 0.5, {det: 8});}
  caixaDagua(m, 0.9, h + 0.28, -0.6);
  return m.geo();
};
/** Predinho de três andares com sacadas. */
export const predinho = (e: Esquema) => {
  const m = new Massa(), w = 3.9, d = 3.7, h = 6.4;
  m.caixa(w + 0.2, 0.5, d + 0.2, e.detalhe, 0, 0, 0, {r: 0.12});
  m.caixa(w, h, d, e.parede, 0, 0, 0, {r: 0.3, s: 3});
  for (const y of [2.35, 4.35]) m.caixa(w + 0.14, 0.2, d + 0.14, e.telhado, 0, y, 0, {r: 0.09});
  m.caixa(w + 0.34, 0.44, d + 0.34, e.telhado, 0, h - 0.2, 0, {r: 0.17});
  porta(m, 0, d / 2, 1, 1.75, e.porta, TINTA.branco, TINTA.sol);
  for (const l of [-1, 1]) janela(m, l * 1.3, 1.45, d / 2, 0.6, 0.75, TINTA.branco);
  for (const y of [3.45, 5.4]) {
    for (const l of [-1, 1]) janela(m, l * 0.95, y, d / 2, 0.95, 0.95, TINTA.branco, y > 5 ? {} : {floreira: e.vaso});
    for (const l of [-1, 1]) m.em(l * w / 2, 0, 0, l * Math.PI / 2, () => {janela(m, -0.85, y, 0, 0.75, 0.9, TINTA.branco); janela(m, 0.85, y, 0, 0.75, 0.9, TINTA.branco);});
  }
  toldo(m, 0, 2.35, d / 2, 1.7, 0.8, e.telhado, TINTA.parede, 0.36);
  caixaDagua(m, -0.7, h + 0.2, -0.3, 0.95);
  m.cil(0.05, 0.05, 1.3, TINTA.cinza, 1.2, h + 0.2, -0.8, {lados: 8, r: 0.02}); m.caixa(0.7, 0.06, 0.06, TINTA.cinza, 1.2, h + 1.25, -0.8, {r: 0.02, s: 1}); m.caixa(0.45, 0.06, 0.06, TINTA.cinza, 1.2, h + 1.05, -0.8, {r: 0.02, s: 1});
  return m.geo();
};
/** Matriz da praça: a igrejinha com torre e relógio. */
export const igreja = () => {
  const m = new Massa(), e: Esquema = {parede: TINTA.parede, telhado: '#2F74C8', telha: '#4A8EDB', porta: TINTA.azul, detalhe: TINTA.azulClaro, vaso: TINTA.rosa};
  m.caixa(5.9, 0.5, 8.4, TINTA.cinza, 0, 0, 0.2, {r: 0.14});
  m.em(0, 0, -0.4, 0, () => {m.caixa(5.2, 4, 6.8, e.parede, 0, 0, 0, {r: 0.2, s: 3}); telhadoOitao(m, 5.2, 6.8, 4, 2.3, e);});
  m.caixa(2.7, 7, 2.4, e.parede, 0, 0, 3, {r: 0.2, s: 3});
  for (const y of [4.2, 6.8]) m.caixa(3, 0.28, 2.7, e.detalhe, 0, y, 3, {r: 0.12});
  m.piramide(3, 2.9, e.telhado, 0, 7.05, 3);
  m.cil(0.75, 0.75, 0.24, TINTA.branco, 0, 5.65, 4.16, {rx: Math.PI / 2, lados: 28}); m.toro(0.75, 0.1, TINTA.azul, 0, 5.65, 4.4);
  m.caixa(0.1, 0.5, 0.06, TINTA.azul, 0, 5.62, 4.42, {r: 0.03, s: 1}); m.caixa(0.4, 0.1, 0.06, TINTA.azul, 0.16, 5.6, 4.42, {r: 0.03, s: 1});
  m.placa('cruz', cruz(1, 0.24), 0.24, TINTA.sol, 0, 10.3, 3, {r: 0.05});
  m.placa('portal', () => {const s = new THREE.Shape(); s.moveTo(-0.95, 0); s.lineTo(0.95, 0); s.lineTo(0.95, 1.7); s.absarc(0, 1.7, 0.95, 0, Math.PI, false); s.closePath(); return s;}, 0.3, TINTA.branco, 0, 0.4, 4.2);
  m.placa('portal2', () => {const s = new THREE.Shape(); s.moveTo(-0.7, 0); s.lineTo(0.7, 0); s.lineTo(0.7, 1.65); s.absarc(0, 1.65, 0.7, 0, Math.PI, false); s.closePath(); return s;}, 0.3, e.porta, 0, 0.4, 4.3);
  for (const l of [-1, 1]) {janela(m, l * 1.95, 2.2, 3, 0.6, 1.3, TINTA.branco); m.em(l * 2.6, 0, 0, l * Math.PI / 2, () => {for (const x of [-1.9, 0.1, 2]) janela(m, x, 2.2, 0, 0.75, 1.5, TINTA.branco);});}
  m.caixa(3, 0.22, 1, TINTA.cinza, 0, 0, 4.9, {r: 0.08});
  return m.geo();
};
/** Coreto da praça. */
export const coreto = () => {
  const m = new Massa();
  m.cil(1.9, 1.8, 0.5, TINTA.branco, 0, 0, 0, {lados: 8}); m.cil(1.65, 1.65, 0.1, TINTA.azulClaro, 0, 0.48, 0, {lados: 8});
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * Math.PI / 4, x = Math.cos(a) * 1.5, z = Math.sin(a) * 1.5;
    m.cil(0.09, 0.09, 2.1, TINTA.branco, x, 0.5, z, {lados: 8});
    if (i !== 1) {const b = a + Math.PI / 8; m.caixa(0.95, 0.1, 0.08, TINTA.azul, Math.cos(b) * 1.4, 1.15, Math.sin(b) * 1.4, {ry: -b + Math.PI / 2, r: 0.03, s: 1});}
  }
  m.cil(2.2, 0.3, 1.25, TINTA.azul, 0, 2.55, 0, {lados: 8, r: 0.1}); m.cil(2.3, 2.3, 0.22, TINTA.parede, 0, 2.45, 0, {lados: 8, r: 0.08});
  m.bola(0.26, TINTA.sol, 0, 3.95, 0, {det: 8});
  return m.geo();
};
