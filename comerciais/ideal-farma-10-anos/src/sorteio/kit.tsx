import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {TYPE} from '../config';
import {EASE, clamp01, pop, prog} from '../lib/motion';

/** Paleta da campanha (mesma da peça 1, amostrada do logotipo). */
export const P = {
  navy: '#002060',
  navyDeep: '#00143F',
  navyInk: '#000B26',
  blue: '#0080C0',
  blueMid: '#0060A0',
  sky: '#EAF4FB',
  red: '#DE1011',
  redDeep: '#9E0610',
  white: '#FFFFFF',
  gold: '#C9A55A',
  paper: '#FBFAF6',
  ink: '#0B1B3A',
};

let uid = 0;
const novoId = (p: string) => `${p}${uid++}`;

/** Desfoque direcional (motion blur) via SVG: bx horizontal, by vertical. */
export const Blur: React.FC<{bx?: number; by?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({bx = 0, by = 0, style, children}) => {
  const id = React.useMemo(() => novoId('mb'), []);
  const ativo = bx > 0.05 || by > 0.05;
  return (
    <div style={{...style, filter: ativo ? `url(#${id})` : undefined}}>
      {ativo && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-40%" y="-60%" width="180%" height="220%">
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
};

export const Grain: React.FC<{op?: number}> = ({op = 0.08}) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 50;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: op}}>
      <svg width="100%" height="100%">
        <filter id={`gr${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#gr${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vinheta: React.FC<{op?: number}> = ({op = 0.5}) => (
  <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 78% 62% at 50% 48%, rgba(0,8,30,0) 55%, rgba(0,8,30,${op}) 100%)`}} />
);

/** Fundo azul-marinho com brilho azul (luz de estúdio). */
export const FundoNavy: React.FC<{gx?: number; gy?: number; glow?: number}> = ({gx = 50, gy = 42, glow = 1}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 70% 45% at ${gx}% ${gy}%, rgba(0,128,192,${0.55 * glow}) 0%, rgba(0,96,160,${0.28 * glow}) 38%, rgba(0,32,96,0) 72%), linear-gradient(180deg, ${P.navy} 0%, ${P.navyDeep} 62%, ${P.navyInk} 100%)`,
    }}
  />
);

/**
 * Texto revelado por fenda (máscara): sobe de baixo com desfoque vertical e sai para cima.
 * a = início (frame), out = início da saída (frame) ou undefined.
 */
export const Fenda: React.FC<{
  f: number; a: number; out?: number; txt: string; y: number; fs: number; cor?: string; peso?: number;
  estilo?: 'display' | 'label' | 'text'; ls?: number; dur?: number; x?: number; w?: number; align?: 'center' | 'left';
  sombra?: boolean;
}> = ({f, a, out, txt, y, fs, cor = P.white, peso, estilo = 'display', ls, dur = 16, x = 0, w = 1080, align = 'center', sombra = true}) => {
  const p = prog(f, a, a + dur, EASE.snap);
  const o = out === undefined ? 0 : prog(f, out, out + 12, EASE.in);
  if (p <= 0 || o >= 1) return null;
  const base = estilo === 'display' ? TYPE.display : estilo === 'label' ? TYPE.label : TYPE.text;
  const vel = (1 - p) * 26 + o * 22;
  return (
    <div style={{position: 'absolute', left: x, width: w, top: y, height: fs * 1.12, overflow: 'hidden', textAlign: align}}>
      <Blur by={vel > 0.6 ? vel * 0.35 : 0}>
        <div
          style={{
            ...base,
            ...(peso ? {fontWeight: peso} : {}),
            fontSize: fs,
            lineHeight: `${fs * 1.12}px`,
            letterSpacing: ls ?? (estilo === 'label' ? fs * 0.22 : -fs * 0.01),
            color: cor,
            whiteSpace: 'nowrap',
            transform: `translateY(${(1 - p) * 110 - o * 110}%)`,
            textShadow: sombra && estilo === 'display' ? '0 10px 30px rgba(0,10,40,0.45)' : undefined,
          }}
        >
          {txt}
        </div>
      </Blur>
    </div>
  );
};

/** Plaqueta de calendário estilo split-flap (palheta que vira). */
export type Flip = {v: string; at: number};
export const FlipCard: React.FC<{f: number; seq: Flip[]; w: number; h: number; fs: number; dur?: number; r?: number}> = ({f, seq, w, h, fs, dur = 9, r = 26}) => {
  let i = 0;
  for (let k = 0; k < seq.length; k++) if (f >= seq[k].at) i = k;
  const cur = seq[i].v;
  const prev = i > 0 ? seq[i - 1].v : cur;
  const gap = i > 0 && i < seq.length - 1 ? seq[i + 1].at - seq[i].at : dur;
  const d = Math.max(3, Math.min(dur, gap));
  const t = i > 0 ? clamp01((f - seq[i].at) / d) : 1;
  const flipping = t < 1;

  const half = (v: string, part: 'top' | 'bot', extra?: React.CSSProperties) => (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: w,
        height: h / 2,
        top: part === 'top' ? 0 : h / 2,
        overflow: 'hidden',
        background: part === 'top' ? 'linear-gradient(180deg,#143A80 0%,#0C2A66 100%)' : 'linear-gradient(180deg,#0A2459 0%,#061A47 100%)',
        borderRadius: part === 'top' ? `${r}px ${r}px 0 0` : `0 0 ${r}px ${r}px`,
        backfaceVisibility: 'hidden',
        ...extra,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: w,
          height: h,
          top: part === 'top' ? 0 : -h / 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          ...TYPE.display,
          fontSize: fs,
          lineHeight: 1,
          color: P.white,
          letterSpacing: -fs * 0.02,
        }}
      >
        {v}
      </div>
    </div>
  );
  const fall = Math.min(1, t * 2); // 0..1 metade superior caindo
  const rise = Math.max(0, t * 2 - 1); // 0..1 metade inferior assentando
  return (
    <div style={{position: 'relative', width: w, height: h, perspective: 1400, filter: 'drop-shadow(0 30px 40px rgba(0,6,24,0.55))'}}>
      {half(flipping ? cur : cur, 'top')}
      {half(flipping ? prev : cur, 'bot')}
      {flipping && fall < 1 &&
        half(prev, 'top', {transformOrigin: '50% 100%', transform: `rotateX(${-90 * EASE.in(fall)}deg)`, filter: `brightness(${1 - 0.45 * fall})`})}
      {flipping && rise > 0 &&
        half(cur, 'bot', {transformOrigin: '50% 0%', transform: `rotateX(${90 * (1 - EASE.out(rise))}deg)`, filter: `brightness(${1.35 - 0.35 * rise})`})}
      {/* vinco central + pinos */}
      <div style={{position: 'absolute', left: 0, width: w, top: h / 2 - 2, height: 4, background: 'rgba(0,6,24,0.85)'}} />
      <div style={{position: 'absolute', left: -6, top: h / 2 - 14, width: 14, height: 28, borderRadius: 4, background: '#0A1A3E'}} />
      <div style={{position: 'absolute', right: -6, top: h / 2 - 14, width: 14, height: 28, borderRadius: 4, background: '#0A1A3E'}} />
      {/* brilho de borda */}
      <div style={{position: 'absolute', inset: 0, borderRadius: r, boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.18), inset 0 -2px 0 rgba(0,0,0,0.35)', pointerEvents: 'none'}} />
    </div>
  );
};

/** Fita de cetim (vermelha) com brilho que corre. dir 'h' ou 'v'; p = revelação 0..1. */
export const Fita: React.FC<{dir: 'h' | 'v'; x: number; y: number; comp: number; larg?: number; p: number; brilho?: number; inverso?: boolean}> = ({dir, x, y, comp, larg = 66, p, brilho = 0.5, inverso}) => {
  if (p <= 0) return null;
  const h = dir === 'h';
  const grad = h
    ? `linear-gradient(180deg, ${P.redDeep} 0%, #E8262B 22%, #FF5A5A 44%, #E01A1F 60%, ${P.redDeep} 100%)`
    : `linear-gradient(90deg, ${P.redDeep} 0%, #E8262B 22%, #FF5A5A 44%, #E01A1F 60%, ${P.redDeep} 100%)`;
  const sheen = h
    ? `linear-gradient(90deg, rgba(255,255,255,0) ${brilho * 100 - 12}%, rgba(255,255,255,0.45) ${brilho * 100}%, rgba(255,255,255,0) ${brilho * 100 + 12}%)`
    : `linear-gradient(180deg, rgba(255,255,255,0) ${brilho * 100 - 12}%, rgba(255,255,255,0.45) ${brilho * 100}%, rgba(255,255,255,0) ${brilho * 100 + 12}%)`;
  const clip = h
    ? inverso
      ? `inset(0 0 0 ${(1 - p) * 100}%)`
      : `inset(0 ${(1 - p) * 100}% 0 0)`
    : inverso
      ? `inset(${(1 - p) * 100}% 0 0 0)`
      : `inset(0 0 ${(1 - p) * 100}% 0)`;
  return (
    <div
      style={{
        position: 'absolute',
        left: h ? x : x - larg / 2,
        top: h ? y - larg / 2 : y,
        width: h ? comp : larg,
        height: h ? larg : comp,
        clipPath: clip,
        filter: 'drop-shadow(0 8px 10px rgba(0,6,24,0.45))',
      }}
    >
      <div style={{position: 'absolute', inset: 0, background: grad}} />
      <div style={{position: 'absolute', inset: 0, background: sheen, mixBlendMode: 'screen'}} />
      {/* costuras */}
      <div style={{position: 'absolute', ...(h ? {left: 0, right: 0, top: 7, height: 2} : {top: 0, bottom: 0, left: 7, width: 2}), background: 'rgba(255,200,200,0.35)'}} />
      <div style={{position: 'absolute', ...(h ? {left: 0, right: 0, bottom: 7, height: 2} : {top: 0, bottom: 0, right: 7, width: 2}), background: 'rgba(80,0,0,0.35)'}} />
    </div>
  );
};

/** Laço de presente vetorial (cetim vermelho). Centro em (cx, cy), largura w. */
export const Laco: React.FC<{cx: number; cy: number; w: number; s?: number; rot?: number; op?: number; brilho?: number}> = ({cx, cy, w, s = 1, rot = 0, op = 1, brilho = 0.3}) => {
  const id = React.useMemo(() => novoId('laco'), []);
  if (s <= 0.001 || op <= 0) return null;
  const h = w * 0.78;
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 400 312"
      style={{position: 'absolute', left: cx - w / 2, top: cy - h * 0.42, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 42%', opacity: op, overflow: 'visible', filter: 'drop-shadow(0 18px 18px rgba(0,6,24,0.5))'}}
    >
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF6A6A" />
          <stop offset="0.45" stopColor="#E3191F" />
          <stop offset="1" stopColor="#8E0510" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF6A6A" />
          <stop offset="0.45" stopColor="#E3191F" />
          <stop offset="1" stopColor="#8E0510" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset={Math.max(0, brilho - 0.12)} stopColor="#fff" stopOpacity="0" />
          <stop offset={brilho} stopColor="#fff" stopOpacity="0.5" />
          <stop offset={Math.min(1, brilho + 0.12)} stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* pontas */}
      <path d="M188 150 L120 300 L150 284 L166 312 L214 158 Z" fill={`url(#${id}a)`} />
      <path d="M212 150 L280 300 L250 284 L234 312 L186 158 Z" fill={`url(#${id}b)`} />
      {/* alças */}
      <path d="M200 142 C150 40 30 20 26 104 C22 182 140 180 200 150 Z" fill={`url(#${id}a)`} />
      <path d="M200 142 C250 40 370 20 374 104 C378 182 260 180 200 150 Z" fill={`url(#${id}b)`} />
      {/* dobra interna */}
      <path d="M196 144 C160 86 84 70 76 112 C72 140 130 150 196 148 Z" fill="#7A0410" opacity="0.55" />
      <path d="M204 144 C240 86 316 70 324 112 C328 140 270 150 204 148 Z" fill="#7A0410" opacity="0.55" />
      {/* nó */}
      <rect x="174" y="118" width="52" height="60" rx="16" fill="#C8101A" />
      <rect x="180" y="124" width="20" height="48" rx="9" fill="#FF6E6E" opacity="0.45" />
      {/* brilho correndo */}
      <path d="M200 142 C150 40 30 20 26 104 C22 182 140 180 200 150 Z M200 142 C250 40 370 20 374 104 C378 182 260 180 200 150 Z" fill={`url(#${id}s)`} style={{mixBlendMode: 'screen'}} />
    </svg>
  );
};

/** Confete com profundidade: peças em 3 planos (nítido, médio, desfocado). */
export const Confete: React.FC<{f: number; a: number; n?: number; ox?: number; oy?: number; chuva?: boolean; seed?: string; frente?: boolean}> = ({f, a, n = 70, ox = 540, oy = 900, chuva = false, seed = 'c', frente = false}) => {
  const t = f - a;
  if (t < 0) return null;
  const cores = [P.red, P.blue, P.white, P.gold, '#4FB3E8'];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(n).fill(0).map((_, i) => {
        const r = (k: string) => random(`${seed}${i}${k}`);
        const plano = r('p'); // 0 fundo, 1 frente
        if (frente && plano < 0.75) return null;
        if (!frente && plano >= 0.75) return null;
        const esc = plano < 0.3 ? 0.55 : plano < 0.75 ? 0.9 : 1.6;
        const desf = plano < 0.3 ? 2.2 : plano < 0.75 ? 0 : 5;
        let x: number;
        let y: number;
        if (chuva) {
          x = r('x') * 1180 - 50 + Math.sin((t + r('w') * 200) / (18 + r('q') * 20)) * 40;
          y = -80 + ((t * (2.4 + r('v') * 3) * esc + r('y') * 2400) % 2100) - 80;
        } else {
          const ang = -Math.PI / 2 + (r('a') - 0.5) * Math.PI * 1.35;
          const v = 26 + r('v') * 30;
          const tt = t / 60;
          const drag = 1 - Math.exp(-tt * 2.2);
          x = ox + Math.cos(ang) * v * 16 * drag * esc + Math.sin(t / 14 + i) * 18 * tt;
          y = oy + Math.sin(ang) * v * 16 * drag * esc + 300 * tt * tt * esc;
        }
        const rot = t * (4 + r('r') * 10) * (r('s') > 0.5 ? 1 : -1);
        const flipY = Math.abs(Math.cos((t + r('f') * 100) / (6 + r('g') * 8)));
        const w = (12 + r('w2') * 10) * esc;
        const hh = (22 + r('h') * 14) * esc;
        const op = chuva ? 1 : clamp01(1 - (t - 110) / 60);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: w,
              height: hh * (0.25 + 0.75 * flipY),
              background: cores[Math.floor(r('c') * cores.length)],
              transform: `rotate(${rot}deg)`,
              borderRadius: 3,
              opacity: op * (plano < 0.3 ? 0.7 : 1),
              filter: desf ? `blur(${desf}px)` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Escala de "pop" com mola, sem passar de 1.12. */
export const popS = (f: number, a: number) => (f < a ? 0 : pop(f, a, {damping: 12, stiffness: 190}));
