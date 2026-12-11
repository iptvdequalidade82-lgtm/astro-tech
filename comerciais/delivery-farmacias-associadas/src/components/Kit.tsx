import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, FONT_DISPLAY} from '../config';
import {EASE, pop, prog} from '../lib/motion';

/* ---------- Tipografia cinética: linha que sobe por trás de uma máscara ---------- */
export const Line: React.FC<{
  f: number;
  at: number;
  out?: number; // frame de saída (sobe e some)
  children: React.ReactNode;
  size: number;
  color?: string;
  stretch?: number; // largura da Archivo (62–125)
  weight?: number;
  italic?: boolean;
  align?: 'left' | 'center' | 'right';
  track?: number;
  dur?: number;
  style?: React.CSSProperties;
}> = ({f, at, out, children, size, color = C.white, stretch = 112, weight = 900, italic = true, align = 'center', track = -0.02, dur = 16, style}) => {
  const p = prog(f, at, at + dur, EASE.snap);
  const o = out === undefined ? 0 : prog(f, out, out + 12, EASE.in);
  return (
    <div style={{overflow: 'hidden', textAlign: align, lineHeight: 1, padding: `${size * 0.06}px ${size * 0.12}px ${size * 0.1}px`, margin: `${-size * 0.06}px ${-size * 0.12}px ${-size * 0.1}px`, ...style}}>
      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontWeight: weight,
          fontStyle: italic ? 'italic' : 'normal',
          fontStretch: `${stretch}%`,
          fontSize: size,
          letterSpacing: `${track}em`,
          color,
          whiteSpace: 'nowrap',
          transform: `translateY(${(1 - p) * 115 - o * 115}%) skewY(${(1 - p) * 6}deg)`,
          transformOrigin: '0 100%',
        }}
      >
        {children}
      </div>
    </div>
  );
};

/* ---------- Mascote: entra com mola (squash & stretch), respira e balança de leve ---------- */
export const MASC = {
  'ela-apresentando': {w: 1385, h: 2000, feet: 0.84},
  'ela-joinha': {w: 1385, h: 2000, feet: 0.84},
  'ela-prancheta': {w: 1385, h: 2000, feet: 0.84},
  'ele-apresentando': {w: 1414, h: 2000, feet: 0.885},
  'ele-cartao': {w: 1414, h: 2000, feet: 0.885},
  'ele-joinha': {w: 1414, h: 2000, feet: 0.885},
} as const;
export type MascName = keyof typeof MASC;

export const Mascote: React.FC<{
  name: MascName;
  f: number;
  at: number;
  /** posição dos pés na tela (px) */
  x: number;
  y: number;
  h: number; // altura da imagem inteira (px)
  from?: 'bottom' | 'left' | 'right' | 'scale';
  flip?: boolean;
  out?: number;
  shadow?: boolean;
  sway?: number;
}> = ({name, f, at, x, y, h, from = 'bottom', flip = false, out, shadow = true, sway = 1}) => {
  const m = MASC[name];
  const w = (h * m.w) / m.h;
  const sp = pop(f, at, {damping: 11, stiffness: 150});
  const p = Math.min(1, prog(f, at, at + 10));
  const o = out === undefined ? 0 : prog(f, out, out + 14, EASE.in);
  const sq = 1 + (sp - 1) * 0.9; // overshoot vira squash
  const t = (f - at) / 60;
  const breathe = 1 + Math.sin(t * 3.1) * 0.008 * sway;
  const rock = Math.sin(t * 2.2) * 1.1 * sway;
  let dx = 0;
  let dy = 0;
  let sc = 1;
  if (from === 'bottom') dy = (1 - sp) * h * 0.55;
  if (from === 'left') dx = (1 - sp) * -900;
  if (from === 'right') dx = (1 - sp) * 900;
  if (from === 'scale') sc = Math.max(0, sp);
  dy += o * h * 0.7;
  if (f < at) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h * m.feet, width: w, height: h, opacity: p * (1 - o * 0.2)}}>
      {shadow && (
        <div
          style={{
            position: 'absolute',
            left: w * 0.26,
            width: w * 0.48,
            top: h * m.feet - 26,
            height: 52,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(0,40,36,0.35), rgba(0,40,36,0) 70%)',
            transform: `scaleX(${0.6 + 0.4 * Math.min(1, sp)})`,
            opacity: 1 - o,
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${dx}px, ${dy}px) scale(${sc}) scaleX(${(flip ? -1 : 1) * (2 - sq) * breathe}) scaleY(${sq * breathe}) rotate(${rock}deg)`,
          transformOrigin: `50% ${m.feet * 100}%`,
        }}
      >
        <Img src={staticFile(`img/${name}.webp`)} style={{width: '100%', height: '100%'}} />
      </div>
    </div>
  );
};

/* ---------- Imagem do Flow (ou marcador visível enquanto o arquivo não chega) ---------- */
export const FlowImg: React.FC<{file: string | null; label: string; style?: React.CSSProperties}> = ({file, label, style}) =>
  file ? (
    <Img src={staticFile(`flow/${file}`)} style={{width: '100%', height: '100%', objectFit: 'contain', ...style}} />
  ) : (
    <div
      style={{
        width: '100%',
        height: '100%',
        border: '6px dashed rgba(255,255,255,0.85)',
        borderRadius: 28,
        background: 'rgba(0,0,0,0.12)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        fontFamily: 'Inter, sans-serif',
        fontWeight: 700,
        fontSize: 34,
        color: '#fff',
        padding: 24,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {label}
    </div>
  );

/* ---------- Ícone do WhatsApp (marca registrada, uso nominativo) ---------- */
export const WaIcon: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <path
      fill={color}
      d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.95 12.95 0 0 0 16.04 29C23.2 29 29.04 23.18 29.04 16S23.2 3 16.04 3Zm0 23.78c-1.97 0-3.9-.53-5.58-1.53l-.4-.24-3.97 1.04 1.06-3.86-.26-.4A10.74 10.74 0 0 1 5.24 16c0-5.95 4.85-10.79 10.8-10.79S26.83 10.05 26.83 16s-4.84 10.78-10.79 10.78Zm5.92-8.07c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.27-.19.22-.38.25-.7.08-.33-.16-1.38-.51-2.62-1.62-.97-.86-1.62-1.93-1.81-2.26-.19-.33-.02-.5.14-.67.15-.15.33-.38.49-.57.16-.19.22-.33.33-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.76-1-2.41-.26-.63-.53-.55-.73-.56h-.62c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.71s1.17 3.15 1.33 3.36c.16.22 2.3 3.5 5.57 4.91.78.34 1.39.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38Z"
    />
  </svg>
);

/* ---------- Padrão de símbolos (tinta 20%) — fundo de marca ---------- */
export const Halo: React.FC<{color: string; size: number; x: number; y: number; opacity?: number}> = ({color, size, x, y, opacity = 1}) => (
  <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: `radial-gradient(circle, ${color} 0%, rgba(255,255,255,0) 68%)`, opacity}} />
);
