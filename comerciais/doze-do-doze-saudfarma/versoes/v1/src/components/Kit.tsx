import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, SANS, SERIF} from '../config';
import {EASE, prog} from '../lib/motion';

/* ---------- Linha de texto que sobe por trás de uma máscara ---------- */
export const Txt: React.FC<{
  f: number;
  at: number;
  out?: number;
  size: number;
  color?: string;
  font?: 'serif' | 'sans';
  italic?: boolean;
  weight?: number;
  track?: number;
  stretch?: number;
  align?: 'left' | 'center' | 'right';
  dur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({f, at, out, size, color = C.cream, font = 'serif', italic = false, weight = 800, track = -0.02, stretch = 100, align = 'center', dur = 18, children, style}) => {
  const p = prog(f, at, at + dur, EASE.snap);
  const o = out === undefined ? 0 : prog(f, out, out + 12, EASE.in);
  return (
    <div style={{overflow: 'hidden', textAlign: align, lineHeight: 1.02, padding: `${size * 0.08}px ${size * 0.1}px ${size * 0.14}px`, margin: `${-size * 0.08}px ${-size * 0.1}px ${-size * 0.14}px`, ...style}}>
      <div
        style={{
          fontFamily: font === 'serif' ? SERIF : SANS,
          fontStyle: italic ? 'italic' : 'normal',
          fontWeight: weight,
          fontStretch: `${stretch}%`,
          fontSize: size,
          letterSpacing: `${track}em`,
          color,
          whiteSpace: 'nowrap',
          fontVariationSettings: font === 'serif' ? '"SOFT" 50, "WONK" 1, "opsz" 144' : undefined,
          transform: `translateY(${(1 - p) * 135 - o * 135}%)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/* ---------- Folha de calendário de mesa (vetor, papel creme) ---------- */
export const PAGE = {w: 700, h: 820};
export const CalPage: React.FC<{n: number | string; style?: React.CSSProperties; dim?: number}> = ({n, style, dim = 0}) => (
  <div
    style={{
      position: 'absolute',
      width: PAGE.w,
      height: PAGE.h,
      borderRadius: 26,
      background: `linear-gradient(180deg, ${C.paper} 0%, #EFE6D8 100%)`,
      overflow: 'hidden',
      boxShadow: 'inset 0 -6px 0 rgba(0,0,0,0.05)',
      ...style,
    }}
  >
    <div style={{height: 190, background: `linear-gradient(180deg, ${C.red} 0%, ${C.redDeep} 100%)`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 30, boxSizing: 'border-box'}}>
      <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 64, letterSpacing: '0.24em', color: C.cream, marginRight: '-0.24em'}}>DEZEMBRO</div>
    </div>
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 190,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: SERIF,
        fontWeight: 900,
        fontSize: 470,
        lineHeight: 1,
        letterSpacing: '-0.05em',
        color: C.ink,
        fontVariationSettings: '"SOFT" 30, "WONK" 0, "opsz" 144',
        paddingBottom: 30,
      }}
    >
      {n}
    </div>
    {dim > 0 && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: dim}} />}
  </div>
);

/* ---------- Argolas do calendário ---------- */
export const Rings: React.FC<{y: number; x: number}> = ({x, y}) => (
  <>
    {[0.22, 0.4, 0.6, 0.78].map((k) => (
      <div
        key={k}
        style={{
          position: 'absolute',
          left: x + PAGE.w * k - 14,
          top: y - 46,
          width: 28,
          height: 84,
          borderRadius: 14,
          background: 'linear-gradient(90deg, #8C7A55 0%, #F4E3B5 45%, #B39457 70%, #6E5C3A 100%)',
          boxShadow: '0 4px 8px rgba(0,0,0,0.35)',
          zIndex: 5,
        }}
      />
    ))}
  </>
);

/* ---------- Card de foto real ---------- */
export const Card: React.FC<{src: string; w: number; h: number; style?: React.CSSProperties; blur?: number}> = ({src, w, h, style, blur = 0}) => (
  <div style={{position: 'absolute', width: w, height: h, borderRadius: 30, overflow: 'hidden', boxShadow: '0 40px 70px rgba(20,0,5,0.55)', border: `5px solid ${C.cream}`, ...style}}>
    <Img src={staticFile(`img/${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: blur > 0.2 ? `blur(${blur}px)` : undefined}} />
  </div>
);

/* ---------- Fundo vinho com luz ---------- */
export const WineBg: React.FC<{f: number; light?: string}> = ({f, light = 'rgba(216,178,94,0.22)'}) => (
  <>
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(120% 80% at 50% 38%, ${C.wine2} 0%, ${C.wine} 62%, #22040A 100%)`}} />
    <div style={{position: 'absolute', left: -300 + Math.sin(f / 90) * 60, top: 300, width: 1700, height: 1300, borderRadius: '50%', background: `radial-gradient(circle, ${light} 0%, rgba(0,0,0,0) 60%)`}} />
    {/* grão fino */}
    <div style={{position: 'absolute', inset: 0, opacity: 0.07, backgroundImage: 'repeating-radial-gradient(circle at 17% 32%, #fff 0 1px, transparent 1px 3px)', mixBlendMode: 'overlay'}} />
  </>
);
