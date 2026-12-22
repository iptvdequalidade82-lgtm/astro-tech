/**
 * Padrão de luz único da peça (ver DIRECAO-3D.md).
 * Key light em cima-esquerda (azimute −35°, elevação 50°), fill suave à direita,
 * rim frio atrás-direita. Toda sombra cai para baixo-direita na razão x = 0,36·y.
 */
import React from 'react';
import {EASE, lerp, prog} from './lib/motion';

/** Cor da sombra = cor do fundo escurecida (nunca preto puro em fundo colorido). */
export const TINTA = {
  papel: '92,40,34', // marrom quente sobre o papel
  vermelho: '62,0,12', // vinho sobre o vermelho
  escuro: '0,0,0',
} as const;

const camadas = (L: [number, number, number, number][], t: string, k: number) =>
  L.map(([x, y, b, a]) => `${x}px ${y}px ${b}px rgba(${t},${Math.min(1, a * k).toFixed(3)})`).join(', ');

/** Pilha de sombra por elevação. 1 = etiqueta/botão, 2 = pílula/selo/caixa, 3 = cartão herói. */
export const elev = (n: 1 | 2 | 3, t: string = TINTA.papel, k = 1) =>
  camadas(
    n === 1
      ? [[0.4, 1, 1, 0.22], [0.7, 2, 2, 0.18], [1.4, 4, 5, 0.14], [2.8, 8, 12, 0.1]]
      : n === 2
        ? [[0.4, 1, 1, 0.2], [1, 3, 3, 0.17], [2, 6, 7, 0.14], [4, 12, 16, 0.12], [8, 22, 32, 0.1]]
        : [[0.4, 1, 1, 0.18], [1, 3, 3, 0.15], [2.2, 6, 8, 0.13], [4.5, 13, 18, 0.12], [9, 26, 38, 0.11], [18, 50, 76, 0.1]],
    t,
    k,
  );

/** Borda de luz interna: fio de luz em cima (key), meia luz à esquerda, rim frio à direita, bisel escuro embaixo. */
export const bisel = (hi = 0.55, lo = 0.1, rim = 0.14) =>
  `inset 0 2px 0 rgba(255,255,255,${hi}), inset 1.5px 0 0 rgba(255,255,255,${(hi * 0.45).toFixed(3)}), inset -1.5px 0 0 rgba(170,205,255,${rim}), inset 0 -3px 0 rgba(0,0,0,${lo})`;

/** Clareia (+) ou escurece (−) um hex. */
export const tom = (hex: string, amt: number) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt)));
  return `#${ch.map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, '0')).join('')}`;
};

/** Material: gradiente com a luz vindo de cima-esquerda (155°). */
export const material = (base: string, claro = 0.12, escuro = -0.14) =>
  `linear-gradient(155deg, ${tom(base, claro)} 0%, ${base} 46%, ${tom(base, escuro)} 100%)`;

/** Brilho especular fixo (gloss) da metade de cima, para superfícies lisas. */
export const GLOSS = 'linear-gradient(178deg, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0.06) 42%, rgba(255,255,255,0) 52%)';

/** Sombra de contato: elipse escura colada embaixo do objeto, um pouco à direita (oclusão). */
export const Contato: React.FC<{w: number; h?: number; left: number; top: number; t?: string; op?: number}> = ({w, h = 40, left, top, t = TINTA.papel, op = 0.32}) => (
  <div style={{position: 'absolute', left, top, width: w, height: h, borderRadius: '50%', pointerEvents: 'none',
    background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${t},${op}) 0%, rgba(${t},${op * 0.45}) 45%, rgba(${t},0) 100%)`, filter: 'blur(6px)'}} />
);

/** Varredura de luz (light sweep): uma faixa especular atravessa a superfície uma vez. */
export const Brilho: React.FC<{f: number; a: number; dur?: number; raio?: number | string; op?: number; larg?: number}> = ({f, a, dur = 30, raio = 0, op = 0.6, larg = 16}) => {
  if (f < a || f > a + dur) return null;
  const p = prog(f, a, a + dur, EASE.soft);
  const x = lerp(-30, 130, p);
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: raio, overflow: 'hidden', pointerEvents: 'none', mixBlendMode: 'screen'}}>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${x - larg}%, rgba(255,255,255,${op}) ${x}%, rgba(255,255,255,0) ${x + larg * 0.6}%)`}} />
    </div>
  );
};

/** Textura de tinta de carimbo: falhas finas + densidade irregular + borda levemente comida. */
export const FiltroTinta: React.FC<{id: string; seed?: number}> = ({id, seed = 7}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id={id} x="-15%" y="-20%" width="130%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={seed} result="onda" />
      <feDisplacementMap in="SourceGraphic" in2="onda" scale="5" xChannelSelector="R" yChannelSelector="G" result="borda" />
      <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={2} seed={seed + 3} result="grao" />
      <feColorMatrix in="grao" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4.6 0 0 0 -1.0" result="furos" />
      <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={1} seed={seed + 9} result="mancha" />
      <feColorMatrix in="mancha" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.4 0 0 0 0.2" result="densidade" />
      <feComposite in="furos" in2="densidade" operator="in" result="mascara" />
      <feComposite in="borda" in2="mascara" operator="in" />
    </filter>
  </svg>
);
