import React from 'react';
import {staticFile} from 'remotion';
import {C, SANS, SERIF} from '../config';
import {EASE, lerp, prog} from '../lib/motion';

/**
 * Linguagem da v2: tudo "vira" como folha de calendário / placa de painel.
 * FlipText: cada letra tomba para a frente sobre a linha de base e ganha peso (eixo wght da fonte variável).
 * A largura final de cada letra é reservada, então a linha não "dança" enquanto o peso cresce.
 */
type FT = {
  f: number;
  at: number;
  out?: number;
  text: string;
  size: number;
  color?: string;
  font?: 'serif' | 'sans';
  italic?: boolean;
  weight?: number;
  track?: number;
  stretch?: number;
  align?: 'left' | 'center' | 'right';
  stagger?: number;
  dur?: number;
  style?: React.CSSProperties;
};

export const FlipText: React.FC<FT> = ({f, at, out, text, size, color = C.cream, font = 'serif', italic = false, weight = 800, track = -0.02, stretch = 100, align = 'center', stagger = 1.5, dur = 20, style}) => {
  const chars = Array.from(text);
  const w0 = Math.max(font === 'serif' ? 150 : 200, weight - 550);
  const fvs = font === 'serif' ? '"SOFT" 50, "WONK" 1, "opsz" 144' : undefined;
  return (
    <div
      style={{
        textAlign: align,
        whiteSpace: 'nowrap',
        lineHeight: 1.04,
        perspective: size * 5,
        fontFamily: font === 'serif' ? SERIF : SANS,
        fontStyle: italic ? 'italic' : 'normal',
        fontSize: size,
        fontWeight: weight,
        letterSpacing: `${track}em`,
        fontStretch: `${stretch}%`,
        fontVariationSettings: fvs,
        color,
        ...style,
      }}
    >
      {chars.map((ch, k) => {
        const c = ch === ' ' ? ' ' : ch;
        const a = at + k * stagger;
        const p = prog(f, a, a + dur, EASE.out);
        const oa = out === undefined ? 1e9 : out + k * stagger * 0.5;
        const o = prog(f, oa, oa + 13, EASE.in);
        const vis = p > 0 && o < 1;
        return (
          <span key={k} style={{display: 'inline-block', position: 'relative'}}>
            <span style={{visibility: 'hidden'}}>{c}</span>
            {vis && (
              <span
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 0,
                  transformOrigin: '50% 82%',
                  transform: `translateX(-50%) translateY(${(1 - p) * 0.22 - o * 0.12}em) rotateX(${(1 - p) * -105 + o * 100}deg)`,
                  opacity: Math.min(1, p * 2.2) * (1 - o),
                  fontWeight: lerp(w0, weight, p),
                }}
              >
                {c}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Placa de virar (split-flap). seq = caracteres em ordem; times = frame em que começa cada virada.
 * Metade de cima da placa antiga tomba para a frente; a metade de baixo da nova assenta.
 */
type FlapProps = {
  f: number;
  seq: string[];
  times: number[];
  w: number;
  h: number;
  size: number;
  d?: number;
  color?: string;
  bg?: string;
  style?: React.CSSProperties;
  italic?: boolean;
};

const Half: React.FC<{ch: string; top: boolean; w: number; h: number; size: number; color: string; bg: string; italic: boolean; style?: React.CSSProperties; shade?: number}> = ({ch, top, w, h, size, color, bg, italic, style, shade = 0}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: top ? 0 : h / 2,
      width: w,
      height: h / 2,
      overflow: 'hidden',
      background: bg,
      borderRadius: top ? `${w * 0.08}px ${w * 0.08}px 0 0` : `0 0 ${w * 0.08}px ${w * 0.08}px`,
      backfaceVisibility: 'hidden',
      ...style,
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: top ? 0 : -h / 2,
        width: w,
        height: h,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: SERIF,
        fontWeight: 900,
        fontStyle: italic ? 'italic' : 'normal',
        fontSize: size,
        lineHeight: 1,
        letterSpacing: '-0.04em',
        color,
        fontVariationSettings: '"SOFT" 30, "WONK" 0, "opsz" 144',
        paddingBottom: size * 0.06,
        boxSizing: 'border-box',
      }}
    >
      {ch}
    </div>
    {/* sombra na dobra e luz de cima */}
    <div style={{position: 'absolute', inset: 0, background: top ? 'linear-gradient(180deg, rgba(255,255,255,0.18), rgba(0,0,0,0.10))' : 'linear-gradient(180deg, rgba(0,0,0,0.16), rgba(0,0,0,0) 40%)'}} />
    {shade > 0 && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: shade}} />}
  </div>
);

export const FlapTile: React.FC<FlapProps> = ({f, seq, times, w, h, size, d = 7, color = C.ink, bg = `linear-gradient(180deg, ${C.paper}, #EADFCB)`, style, italic = false}) => {
  let i = 0;
  let q = -1;
  for (let j = 0; j < times.length; j++) {
    const t = times[j];
    if (f >= t + d) i = j + 1;
    else if (f >= t) {
      q = (f - t) / d;
      i = j;
      break;
    } else break;
  }
  const cur = seq[Math.min(i, seq.length - 1)];
  const nxt = q >= 0 ? seq[Math.min(i + 1, seq.length - 1)] : cur;
  const P = {w, h, size, color, bg, italic};
  return (
    <div style={{position: 'absolute', width: w, height: h, perspective: h * 4, ...style}}>
      <div style={{position: 'absolute', left: 4, top: 10, width: w, height: h, borderRadius: w * 0.08, background: 'rgba(30,0,6,0.45)', filter: 'blur(8px)'}} />
      <Half ch={nxt} top {...P} />
      <Half ch={cur} top={false} {...P} shade={q >= 0 && q < 0.5 ? 0.25 * (1 - q * 2) : 0} />
      {q >= 0 && q < 0.5 && <Half ch={cur} top {...P} shade={q * 0.9} style={{transformOrigin: '50% 100%', transform: `rotateX(${-q * 180}deg)`, zIndex: 3}} />}
      {q >= 0.5 && <Half ch={nxt} top={false} {...P} shade={(1 - q) * 0.9} style={{transformOrigin: '50% 0%', transform: `rotateX(${(1 - q) * 180}deg)`, zIndex: 3}} />}
      {/* fresta central */}
      <div style={{position: 'absolute', left: 0, top: h / 2 - 2, width: w, height: 4, background: 'rgba(40,10,10,0.55)', zIndex: 4}} />
      <div style={{position: 'absolute', left: -6, top: h / 2 - 9, width: 10, height: 18, borderRadius: 3, background: '#6E5C3A', zIndex: 5}} />
      <div style={{position: 'absolute', right: -6, top: h / 2 - 9, width: 10, height: 18, borderRadius: 3, background: '#6E5C3A', zIndex: 5}} />
    </div>
  );
};

/** Grão de filme que muda a cada 2 frames. */
export const Grain: React.FC<{f: number; opacity?: number}> = ({f, opacity = 0.075}) => {
  const k = Math.floor(f / 2);
  const x = (k * 137) % 384;
  const y = (k * 251) % 384;
  return <div style={{position: 'absolute', inset: 0, backgroundImage: `url(${staticFile('img/grain.png')})`, backgroundPosition: `${x}px ${y}px`, opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}} />;
};

export const Vignette: React.FC<{k?: number}> = ({k = 0.55}) => (
  <div style={{position: 'absolute', inset: 0, background: `radial-gradient(130% 90% at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,0,3,${k}) 100%)`, pointerEvents: 'none'}} />
);

export const SANS_ = SANS;
