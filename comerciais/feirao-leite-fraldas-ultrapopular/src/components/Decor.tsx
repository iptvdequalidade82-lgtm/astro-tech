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
        opacity,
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

/** Elementos flutuando em profundidade: estrelas e bolinhas, entram com mola e oscilam. */
export type Floater = {x: number; y: number; size: number; kind: 'star' | 'cream' | 'dot' | 'ring'; delay: number; depth: number};
export const Floaters: React.FC<{f: number; start: number; items: Floater[]; out?: number; drift?: number}> = ({f, start, items, out, drift = 1}) => (
  <>
    {items.map((it, i) => {
      const p = pop(f, start + it.delay, {damping: 9, stiffness: 140});
      const o = out !== undefined ? prog(f, out + i, out + 14 + i, EASE.in) : 0;
      if (f < start + it.delay - 1) return null;
      const t = (f - start) / 60;
      const bob = Math.sin(t * 1.6 + i * 1.7) * 14 * it.depth * drift;
      const rot = Math.sin(t * 0.9 + i) * 18 + (1 - p) * 120;
      const s = it.size * (0.5 + 0.5 * it.depth);
      const style: React.CSSProperties = {
        position: 'absolute',
        left: it.x - s / 2,
        top: it.y - s / 2 + bob - o * 300 * it.depth,
        width: s,
        height: s,
        transform: `scale(${clamp01(p) * (1 - o)}) rotate(${rot}deg)`,
        filter: it.depth < 0.5 ? `blur(${(0.5 - it.depth) * 8}px)` : undefined,
        opacity: 0.55 + 0.45 * it.depth,
      };
      if (it.kind === 'star' || it.kind === 'cream') return <div key={i} style={style}><Star size={s} color={it.kind === 'star' ? 'yellow' : 'cream'} /></div>;
      if (it.kind === 'ring') return <div key={i} style={{...style, borderRadius: '50%', border: `${s * 0.18}px solid ${C.yellow}`, boxShadow: '0 6px 12px rgba(60,0,6,0.35)'}} />;
      return <div key={i} style={{...style, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFF6C0 0%, #FFD21F 45%, #E08E00 100%)', boxShadow: '0 6px 12px rgba(60,0,6,0.35)'}} />;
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

/** Selo em pílula com espessura (volume) — amarelo com contorno vinho, ou vermelho. */
export const Pill: React.FC<{children: React.ReactNode; tone?: 'yellow' | 'white' | 'red'; size: number; style?: React.CSSProperties}> = ({children, tone = 'yellow', size, style}) => {
  const bg = tone === 'yellow' ? 'linear-gradient(180deg,#FFF07A 0%,#FFD21F 45%,#FFB300 100%)' : tone === 'white' ? 'linear-gradient(180deg,#FFFFFF 0%,#FFF3E4 100%)' : 'linear-gradient(180deg,#FF3B3F 0%,#D90F18 100%)';
  const fg = tone === 'red' ? '#FFFFFF' : C.redDeep;
  const edge = tone === 'red' ? '#7A0510' : tone === 'yellow' ? '#B86B00' : '#C9A88A';
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size * 0.3,
        padding: `${size * 0.16}px ${size * 0.62}px ${size * 0.1}px`,
        borderRadius: size,
        background: bg,
        border: `${Math.max(3, size * 0.07)}px solid ${tone === 'red' ? C.yellow : C.maroon}`,
        boxShadow: `0 ${size * 0.14}px 0 ${edge}, 0 ${size * 0.3}px ${size * 0.4}px rgba(50,0,6,0.45), inset 0 ${size * 0.08}px 0 rgba(255,255,255,0.55)`,
        fontFamily: FONT.display,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.05,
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
