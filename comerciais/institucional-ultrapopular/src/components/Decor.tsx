import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, FONT} from '../config';
import {clamp01, EASE, lerp, pop, prog} from '../lib/motion';

/** Gerador determinístico (mesmo resultado em todos os frames/threads). */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Fundo vermelho de estúdio: gradiente radial + vinheta + textura sutil. */
export const RedStage: React.FC<{cx?: number; cy?: number; glow?: number; warm?: number}> = ({cx = 540, cy = 820, glow = 1, warm = 0}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at ${cx}px ${cy}px, ${warm > 0 ? `rgb(255,${Math.round(60 + 40 * warm)},${Math.round(40 + 10 * warm)})` : C.redHot} 0%, ${C.red} ${28 * glow}%, ${C.redDeep} 72%, ${C.redNight} 100%)`}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(30,0,4,0.45) 100%)'}} />
  </div>
);

/** Estilhaços (papel / confete) com física simples: saem do centro, giram em 3D e caem. */
export const Burst: React.FC<{f: number; start: number; cx: number; cy: number; n: number; seed: number; palette: string[]; power?: number; size?: number; life?: number}> = ({f, start, cx, cy, n, seed, palette, power = 1, size = 26, life = 90}) => {
  const t = (f - start) / 60;
  if (t < 0 || f - start > life) return null;
  return (
    <div style={{position: 'absolute', inset: 0, perspective: 1200, pointerEvents: 'none'}}>
      {Array.from({length: n}).map((_, i) => {
        const a = rnd(seed + i) * Math.PI * 2;
        const v = (700 + rnd(seed + i * 3) * 1300) * power;
        const x = cx + Math.cos(a) * v * t;
        const y = cy + Math.sin(a) * v * t * 0.85 + 1500 * t * t;
        const sz = size * (0.5 + rnd(seed + i * 7));
        const spin = (rnd(seed + i * 11) - 0.5) * 1400 * t;
        const fade = 1 - clamp01((f - start - life * 0.6) / (life * 0.4));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: sz,
              height: sz * (0.45 + rnd(seed + i * 5) * 0.6),
              background: palette[i % palette.length],
              borderRadius: rnd(seed + i * 13) > 0.6 ? '50%' : 3,
              transform: `rotateX(${spin}deg) rotateY(${spin * 0.7}deg) rotateZ(${a * 57}deg)`,
              opacity: fade,
              boxShadow: '0 2px 4px rgba(40,0,4,0.3)',
            }}
          />
        );
      })}
    </div>
  );
};

/** Tarja de encarte: retângulo chapado, cantos pouco arredondados, sombra dura curta. */
export const Pill: React.FC<{children: React.ReactNode; tone?: 'yellow' | 'white' | 'red'; size: number; style?: React.CSSProperties}> = ({children, tone = 'yellow', size, style}) => {
  const bg = tone === 'yellow' ? C.yellow : tone === 'white' ? '#FFFFFF' : C.red;
  const fg = tone === 'red' ? '#FFFFFF' : C.red;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size * 0.28,
        padding: `${size * 0.2}px ${size * 0.45}px ${size * 0.17}px`,
        borderRadius: size * 0.14,
        background: bg,
        boxShadow: `0 ${size * 0.09}px 0 ${tone === 'red' ? '#5A0710' : '#7A0510'}, 0 ${size * 0.25}px ${size * 0.4}px rgba(50,0,6,0.35)`,
        fontFamily: FONT.display,
        fontWeight: 900,
        fontStretch: '80%',
        fontSize: size,
        lineHeight: 1,
        letterSpacing: size * 0.01,
        color: fg,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Produto recortado (foto do cliente) com sombra de contato e um brilho que atravessa uma vez. Sem giro 3D falso. */
export const Product: React.FC<{src: string; w: number; h: number; x: number; y: number; ry?: number; rz?: number; scale?: number; opacity?: number; sheen?: number; blur?: number; shadow?: number}> = ({src, w, h, x, y, rz = 0, scale = 1, opacity = 1, sheen = -1, blur = 0, shadow = 1}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, perspective: 1600, opacity, transform: `scale(${scale})`, transformOrigin: '50% 100%'}}>
    <div style={{position: 'absolute', left: w * 0.05, right: w * 0.05, bottom: -h * 0.035, height: h * 0.08, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(40,0,4,0.6), rgba(40,0,4,0) 70%)', filter: 'blur(6px)', opacity: shadow}} />
    <div style={{position: 'absolute', inset: 0, transform: `rotateZ(${rz}deg)`, transformOrigin: '50% 100%', filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 18px 22px rgba(50,0,6,0.35))'}} />
      {sheen >= 0 && sheen <= 1 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            WebkitMaskImage: `url(${staticFile(src)})`,
            WebkitMaskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
            background: `linear-gradient(105deg, rgba(255,255,255,0) ${lerp(-20, 120, sheen) - 12}%, rgba(255,255,255,0.42) ${lerp(-20, 120, sheen)}%, rgba(255,255,255,0) ${lerp(-20, 120, sheen) + 12}%)`,
            mixBlendMode: 'screen',
          }}
        />
      )}
    </div>
  </div>
);
