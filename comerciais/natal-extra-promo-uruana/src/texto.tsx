import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {C, HEAVY} from './config';
import {Blur} from './lib/fx';
import {EASE, clamp01, lerp, prog} from './lib/motion';
import {LARG} from './larguras';

export type Peso = 'm900i' | 'm900' | 'm800';
const CSS: Record<Peso, React.CSSProperties> = {
  m900i: {fontFamily: HEAVY, fontWeight: 900, fontStyle: 'italic'},
  m900: {fontFamily: HEAVY, fontWeight: 900},
  m800: {fontFamily: HEAVY, fontWeight: 800},
};
export const css = (p: Peso) => CSS[p];

/** Largura em em, medida na fonte real. */
export const em = (txt: string, p: Peso = 'm900i', ls = 0) => {
  const t = LARG[p];
  let s = 0;
  for (const c of txt) s += t[c] ?? t[c.toUpperCase()] ?? 0.7;
  return s + ls * Math.max(0, [...txt].length - 1);
};
/** Corpo que faz o texto caber em `larg` px. */
export const cabe = (txt: string, larg: number, max: number, p: Peso = 'm900i', ls = 0) => Math.min(max, larg / em(txt, p, ls));

const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const GRAV = Easing.bezier(0.55, 0, 1, 0.45);
export type Modo = 'rgb' | 'slam' | 'cai' | 'sobe';

/**
 * Palavra gigante (uma ou duas por batida). Entradas:
 *  rgb  — separação RGB + motion blur horizontal + leve zoom
 *  slam — vem da câmera (escala 2,2 → 1)
 *  cai  — cai com peso e achata no impacto
 *  sobe — sobe de dentro de uma fenda
 * Saída: chicote lateral com blur.
 */
export const Gig: React.FC<{
  a: number; b?: number; txt: string; y: number; cor?: string; size?: number; larg?: number; max?: number; peso?: Peso;
  modo?: Modo; dir?: 1 | -1; ls?: number; sombra?: string; cx?: number; rot?: number; contorno?: number; op?: number;
}> = ({a, b, txt, y, cor = C.white, size, larg = 940, max = 240, peso = 'm900i', modo = 'rgb', dir = 1, ls = -0.03, sombra, cx = 540, rot = 0, contorno, op = 1}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const durIn = modo === 'cai' ? 13 : modo === 'slam' ? 9 : modo === 'sobe' ? 18 : 14;
  const o = b === undefined ? 0 : prog(f, b, b + 10, EASE.in);
  if (o >= 1) return null;
  const fs = size ?? cabe(txt, larg, max, peso, ls);
  const p = prog(f, a, a + durIn, modo === 'cai' ? GRAV : EXPO);
  let x = 0, yy = 0, sx = 1, sy = 1, bx = 0, by = 0, sep = 0, alpha = 1, clip = false;
  if (modo === 'rgb') {
    sx = sy = lerp(1.18, 1, p);
    bx = (1 - p) * 26;
    sep = (1 - p) * 30;
    x = (1 - p) * 70 * dir;
    alpha = Math.min(1, p * 1.8);
  } else if (modo === 'slam') {
    sx = sy = lerp(2.3, 1, p);
    bx = by = (1 - p) * 14;
    sep = (1 - p) * 20;
    alpha = Math.min(1, p * 2.5);
  } else if (modo === 'cai') {
    yy = (1 - p) * -340;
    by = p < 1 ? (1 - p) * 4 + p * 16 : 0;
    alpha = Math.min(1, p * 3);
    const t = f - (a + durIn);
    if (t >= 0 && t < 30) {
      const k = Math.exp(-t / 5);
      sy = 1 - 0.16 * k * Math.cos(t * 0.9);
      sx = 1 + 0.08 * k * Math.cos(t * 0.9);
    }
  } else {
    clip = true;
    yy = (1 - p) * fs * 1.1;
    by = (1 - p) * 12;
  }
  const dv = 1 + 0.035 * clamp01((f - a) / 220);
  if (o > 0) {
    x -= o * 200 * dir;
    bx += o * 34;
    sep += o * 16;
    alpha *= 1 - o;
  }
  const lh = fs * 1.14;
  const camada = (c: string | undefined, dx: number, al: number, mix?: string) => (
    <div
      style={{
        position: 'absolute', left: -300, width: 1680, top: 0, textAlign: 'center', ...CSS[peso], fontSize: fs, lineHeight: `${lh}px`,
        letterSpacing: `${ls}em`, whiteSpace: 'nowrap', color: contorno ? 'transparent' : c ?? cor,
        WebkitTextStroke: contorno ? `${contorno}px ${c ?? cor}` : undefined, transform: `translateX(${dx}px)`, opacity: al,
        mixBlendMode: mix as React.CSSProperties['mixBlendMode'],
        textShadow: !c ? sombra ?? `0 ${fs * 0.05}px 0 ${C.redDeep}, 0 18px 40px rgba(40,0,6,0.45)` : undefined,
      }}
    >
      {txt}
    </div>
  );
  return (
    <div style={{position: 'absolute', left: cx - 540, width: 1080, top: y - lh / 2, height: lh, overflow: clip ? 'hidden' : 'visible', opacity: op, transform: `rotate(${rot}deg)`}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${x}px, ${yy}px) scale(${sx * dv}, ${sy * dv})`, transformOrigin: modo === 'cai' ? '50% 95%' : '50% 50%', opacity: alpha}}>
        <Blur bx={bx} by={by} style={{position: 'absolute', inset: 0}}>
          {sep > 0.5 && camada('#FF2A1F', -sep, 0.9, 'screen')}
          {sep > 0.5 && camada('#00E1FF', sep, 0.9, 'screen')}
          {camada(undefined, 0, 1)}
        </Blur>
      </div>
    </div>
  );
};

/** Etiqueta (kicker): abre do centro e o texto sobe de dentro dela. */
export const Tag: React.FC<{
  a: number; b?: number; txt: string; y: number; cx?: number; fundo?: string; cor?: string; size?: number; rot?: number; peso?: Peso;
}> = ({a, b, txt, y, cx = 540, fundo = C.white, cor = C.red, size = 52, rot = -3, peso = 'm900i'}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const o = b === undefined ? 0 : prog(f, b, b + 10, EASE.in);
  if (o >= 1) return null;
  const abre = prog(f, a, a + 12, EXPO) * (1 - prog(f, (b ?? 1e9) + 3, (b ?? 1e9) + 10, EASE.in));
  const tin = prog(f, a + 4, a + 18, EXPO);
  const ls = 0.01;
  const w = em(txt, peso, ls) * size + size * 1.2;
  const h = size * 1.5;
  const ty = (1 - tin) * h - o * h;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 10, background: fundo, transform: `scaleX(${abre})`, boxShadow: '0 16px 34px rgba(40,0,6,0.35)'}} />
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        <div style={{...CSS[peso], position: 'absolute', left: 0, right: 0, textAlign: 'center', fontSize: size, lineHeight: `${h}px`, letterSpacing: `${ls}em`, color: cor, whiteSpace: 'nowrap', transform: `translateY(${ty}px)`}}>{txt}</div>
      </div>
    </div>
  );
};

/** Linha de apoio simples que sobe de uma fenda. */
export const Linha: React.FC<{a: number; b?: number; txt: string; y: number; size: number; cor?: string; peso?: Peso; ls?: number; cx?: number}> = ({a, b, txt, y, size, cor = C.white, peso = 'm800', ls = 0.01, cx = 540}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const o = b === undefined ? 0 : prog(f, b, b + 10, EASE.in);
  if (o >= 1) return null;
  const p = prog(f, a, a + 16, EXPO);
  const lh = size * 1.25;
  return (
    <div style={{position: 'absolute', left: cx - 540, width: 1080, top: y - lh / 2, height: lh, overflow: 'hidden', textAlign: 'center'}}>
      <div style={{...CSS[peso], fontSize: size, lineHeight: `${lh}px`, letterSpacing: `${ls}em`, color: cor, whiteSpace: 'nowrap', transform: `translateY(${(1 - p) * lh - o * lh}px)`, textShadow: '0 6px 18px rgba(40,0,6,0.35)'}}>{txt}</div>
    </div>
  );
};
