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

/** Raios de sol giratórios (conic-gradient), como nos cartazes de oferta. */
export const Rays: React.FC<{f: number; cx: number; cy: number; opacity: number; n?: number; speed?: number; color?: string; r?: number}> = ({f, cx, cy, opacity, n = 18, speed = 0.12, color = 'rgba(255,214,60,0.22)', r = 1700}) => {
  const step = 360 / n;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - r,
        top: cy - r,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        opacity: opacity * 0.5,
        transform: `rotate(${f * speed}deg)`,
        background: `repeating-conic-gradient(from 0deg, ${color} 0deg ${step * 0.42}deg, rgba(255,255,255,0) ${step * 0.42}deg ${step}deg)`,
        WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.6) 35%, rgba(0,0,0,0) 70%)',
      }}
    />
  );
};

/** Estrela arredondada amarela com volume (gradiente + sombra). */
export const Star: React.FC<{size: number; color?: 'yellow' | 'cream'}> = ({size, color = 'yellow'}) => {
  const id = `st${color}`;
  return (
    <svg width={size} height={size} viewBox="-55 -55 110 110" style={{overflow: 'visible', filter: `drop-shadow(0 ${size * 0.08}px ${size * 0.08}px rgba(60,0,6,0.45))`}}>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="80%">
          {color === 'yellow' ? (
            <>
              <stop offset="0%" stopColor="#FFF8B0" />
              <stop offset="45%" stopColor="#FFD21F" />
              <stop offset="100%" stopColor="#E89400" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#FFEFD6" />
              <stop offset="100%" stopColor="#E9C9A0" />
            </>
          )}
        </radialGradient>
      </defs>
      <path
        d="M0,-46 C6,-46 9,-20 14,-16 C19,-12 44,-14 46,-8 C48,-2 27,13 25,19 C23,25 32,48 27,51 C22,54 5,38 0,38 C-5,38 -22,54 -27,51 C-32,48 -23,25 -25,19 C-27,13 -48,-2 -46,-8 C-44,-14 -19,-12 -14,-16 C-9,-20 -6,-46 0,-46 Z"
        fill={`url(#${id})`}
        stroke="rgba(255,255,255,0.55)"
        strokeWidth={2}
      />
    </svg>
  );
};

/** Partículas de luz (bokeh) em profundidade — dão ar e profundidade sem enfeite de clip-art. */
export type Floater = {x: number; y: number; size: number; kind: 'star' | 'cream' | 'dot' | 'ring'; delay: number; depth: number};
export const Floaters: React.FC<{f: number; start: number; items: Floater[]; out?: number; drift?: number}> = ({f, start, items, out, drift = 1}) => (
  <>
    {items.map((it, i) => {
      if (f < start + it.delay) return null;
      const a = prog(f, start + it.delay, start + it.delay + 30);
      const o = out !== undefined ? prog(f, out, out + 14) : 0;
      const t = (f - start) / 60;
      const s = it.size * (0.6 + 0.6 * it.depth);
      const warm = it.kind === 'star' || it.kind === 'dot';
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: it.x - s / 2 + Math.sin(t * 0.5 + i) * 10 * drift,
            top: it.y - s / 2 - t * 18 * it.depth * drift,
            width: s,
            height: s,
            borderRadius: '50%',
            background: warm ? 'radial-gradient(circle, rgba(255,226,120,0.55) 0%, rgba(255,210,31,0.18) 45%, rgba(255,210,31,0) 70%)' : 'radial-gradient(circle, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.12) 45%, rgba(255,255,255,0) 70%)',
            opacity: a * (1 - o) * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2) ** 2),
            filter: `blur(${(1 - it.depth) * 4}px)`,
          }}
        />
      );
    })}
  </>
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

/** Produto recortado com sombra de contato, leve rotação 3D e brilho que atravessa. */
export const Product: React.FC<{src: string; w: number; h: number; x: number; y: number; ry?: number; rz?: number; scale?: number; opacity?: number; sheen?: number; blur?: number; shadow?: number}> = ({src, w, h, x, y, ry = 0, rz = 0, scale = 1, opacity = 1, sheen = -1, blur = 0, shadow = 1}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, perspective: 1600, opacity, transform: `scale(${scale})`, transformOrigin: '50% 100%'}}>
    <div style={{position: 'absolute', left: w * 0.05, right: w * 0.05, bottom: -h * 0.035, height: h * 0.08, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(40,0,4,0.6), rgba(40,0,4,0) 70%)', filter: 'blur(6px)', opacity: shadow}} />
    <div style={{position: 'absolute', inset: 0, transform: `rotateY(${ry}deg) rotateZ(${rz}deg)`, transformOrigin: '50% 100%', filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}>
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
            background: `linear-gradient(105deg, rgba(255,255,255,0) ${lerp(-20, 120, sheen) - 12}%, rgba(255,255,255,0.6) ${lerp(-20, 120, sheen)}%, rgba(255,255,255,0) ${lerp(-20, 120, sheen) + 12}%)`,
            mixBlendMode: 'screen',
          }}
        />
      )}
    </div>
  </div>
);
