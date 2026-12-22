import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {C, FONT} from './config';
import {Blur} from './lib/fx';
import {EASE, clamp01, lerp, prog} from './lib/motion';
import {LARG} from './larguras';
import {TINTA, bisel, elev, material, tom} from './luz';

export type Peso = 'r900' | 'r800' | 'r700' | 'r500';
const W: Record<Peso, number> = {r900: 900, r800: 800, r700: 700, r500: 500};
export const css = (p: Peso): React.CSSProperties => ({fontFamily: FONT, fontWeight: W[p]});
/** Inclinação da letra do logo (MASTER FARMA é itálico). */
export const SKEW = -9;

export const em = (txt: string, p: Peso = 'r900', ls = 0) => {
  const t = LARG[p];
  let s = 0;
  for (const c of txt) s += t[c] ?? t[c.toUpperCase()] ?? 0.66;
  return s + ls * Math.max(0, [...txt].length - 1);
};
export const cabe = (txt: string, larg: number, max: number, p: Peso = 'r900', ls = 0) => Math.min(max, larg / em(txt, p, ls));

const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
export type Modo = 'rgb' | 'slam' | 'sobe' | 'mask';

/** Palavra grande. rgb: separação RGB + motion blur; slam: vem da câmera; sobe: de dentro de uma fenda; mask: revela da esquerda. */
export const Gig: React.FC<{
  a: number; b?: number; txt: string; y: number; cor?: string; size?: number; larg?: number; max?: number; peso?: Peso;
  modo?: Modo; dir?: 1 | -1; ls?: number; sombra?: string | null; cx?: number; rot?: number; skew?: number;
}> = ({a, b, txt, y, cor = C.white, size, larg = 940, max = 230, peso = 'r900', modo = 'rgb', dir = 1, ls = -0.02, sombra, cx = 540, rot = 0, skew = SKEW}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const durIn = modo === 'slam' ? 10 : modo === 'sobe' ? 18 : modo === 'mask' ? 20 : 14;
  const o = b === undefined ? 0 : prog(f, b, b + 10, EASE.in);
  if (o >= 1) return null;
  const fs = size ?? cabe(txt, larg, max, peso, ls);
  const p = prog(f, a, a + durIn, EXPO);
  let x = 0, yy = 0, sc = 1, bx = 0, by = 0, sep = 0, alpha = 1, clip = false, mask = 1;
  if (modo === 'rgb') {
    sc = lerp(1.16, 1, p); bx = (1 - p) * 24; sep = (1 - p) * 26; x = (1 - p) * 70 * dir; alpha = Math.min(1, p * 1.8);
  } else if (modo === 'slam') {
    sc = lerp(2.2, 1, p); bx = by = (1 - p) * 12; sep = (1 - p) * 18; alpha = Math.min(1, p * 2.5);
  } else if (modo === 'sobe') {
    clip = true; yy = (1 - p) * fs * 1.1; by = (1 - p) * 10;
  } else {
    mask = p; x = (1 - p) * -30;
  }
  const dv = 1 + 0.03 * clamp01((f - a) / 220);
  if (o > 0) { x -= o * 200 * dir; bx += o * 30; sep += o * 14; alpha *= 1 - o; }
  const lh = fs * 1.16;
  // sombra direcional (key cima-esquerda → cai para baixo-direita, x = 0,36·y): degrau duro de contato + 2 camadas suaves, cor do fundo
  const claro = cor === C.white || cor === C.yellow;
  const t = claro ? TINTA.vermelho : TINTA.papel;
  const k = claro ? 1 : 0.75;
  const sh = sombra === null ? undefined : sombra ?? [
    `${(fs * 0.012).toFixed(1)}px ${(fs * 0.032).toFixed(1)}px 0 rgba(${t},${(0.26 * k).toFixed(2)})`,
    `${(fs * 0.03).toFixed(1)}px ${(fs * 0.08).toFixed(1)}px ${(fs * 0.1).toFixed(1)}px rgba(${t},${(0.2 * k).toFixed(2)})`,
    `${(fs * 0.07).toFixed(1)}px ${(fs * 0.19).toFixed(1)}px ${(fs * 0.34).toFixed(1)}px rgba(${t},${(0.16 * k).toFixed(2)})`,
  ].join(', ');
  // face com luz: topo um pouco mais claro, base um pouco mais escura (sem virar "gradiente de WordArt")
  const face = cor.startsWith('#') ? `linear-gradient(180deg, ${tom(cor, 0.14)} 8%, ${cor} 52%, ${tom(cor, cor === C.white ? -0.07 : -0.12)} 96%)` : undefined;
  const base: React.CSSProperties = {position: 'absolute', left: -300, width: 1680, top: 0, textAlign: 'center', ...css(peso), fontSize: fs, lineHeight: `${lh}px`,
    letterSpacing: `${ls}em`, whiteSpace: 'nowrap'};
  const camada = (c: string | undefined, dx: number, al: number, mix?: string) => (
    <div style={{...base, color: c ?? cor, transform: `translateX(${dx}px) skewX(${skew}deg)`, opacity: al, mixBlendMode: mix as React.CSSProperties['mixBlendMode'],
      ...(!c && face ? {backgroundImage: face, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : {})}}>
      {txt}
    </div>
  );
  const sombraCamada = sh ? (
    <div style={{...base, color: 'transparent', textShadow: sh, transform: `skewX(${skew}deg)`}}>{txt}</div>
  ) : null;
  const wTxt = em(txt, peso, ls) * fs + 60;
  return (
    <div style={{position: 'absolute', left: cx - 540, width: 1080, top: y - lh / 2, height: lh, overflow: clip ? 'hidden' : 'visible', transform: `rotate(${rot}deg)`,
      clipPath: modo === 'mask' ? `inset(-40% ${(1080 - (540 - wTxt / 2) - wTxt * mask)}px -40% -40%)` : undefined}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${x}px, ${yy}px) scale(${sc * dv})`, opacity: alpha}}>
        <Blur bx={bx} by={by} style={{position: 'absolute', inset: 0}}>
          {sombraCamada}
          {sep > 0.5 && camada('#FF3B4A', -sep, 0.85, cor === C.white ? 'screen' : 'multiply')}
          {sep > 0.5 && camada('#00D2FF', sep, 0.85, cor === C.white ? 'screen' : 'multiply')}
          {camada(undefined, 0, 1)}
        </Blur>
      </div>
    </div>
  );
};

/** Etiqueta: caixa abre do centro e o texto sobe de dentro. */
export const Tag: React.FC<{a: number; b?: number; txt: string; y: number; cx?: number; fundo?: string; cor?: string; size?: number; rot?: number; peso?: Peso; pad?: number}> =
  ({a, b, txt, y, cx = 540, fundo = C.gray, cor = C.white, size = 46, rot = -2, peso = 'r800', pad = 0.42}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const o = b === undefined ? 0 : prog(f, b, b + 10, EASE.in);
  if (o >= 1) return null;
  const abre = prog(f, a, a + 12, EXPO);
  const tin = prog(f, a + 4, a + 18, EXPO);
  const ls = 0.04;
  const w = em(txt, peso, ls) * size + size * pad * 2 + 20;
  const h = size * 1.6;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg) translateX(${-o * 160}px) skewX(${SKEW}deg)`, opacity: 1 - o}}>
      <div style={{position: 'absolute', inset: 0, background: fundo.startsWith('#') ? material(fundo, 0.16, -0.14) : fundo, borderRadius: size * 0.22, transform: `scaleX(${abre})`,
        boxShadow: `${elev(2, fundo === C.red ? TINTA.escuro : TINTA.papel, fundo === C.red ? 1.8 : 1.1)}, ${bisel(fundo === C.yellow ? 0.7 : 0.3, 0.18, 0.14)}`}} />
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...css(peso), fontSize: size, color: cor, letterSpacing: `${ls}em`, whiteSpace: 'nowrap', transform: `translateY(${(1 - tin) * h}px)`,
          textShadow: cor === C.white ? '1px 2px 0 rgba(0,0,0,0.28)' : '0 1.5px 0 rgba(255,255,255,0.4)'}}>
          {txt}
        </div>
      </div>
    </div>
  );
};
