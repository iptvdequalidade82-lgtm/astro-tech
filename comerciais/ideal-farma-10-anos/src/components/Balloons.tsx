import React from 'react';
import {Img, staticFile} from 'remotion';

/**
 * Balões de festa (aniversário de 10 anos) em profundidade.
 * Cada balão: corpo com sombreamento esférico + reflexo especular, nó e fita com
 * ondulação (secondary motion). Sobem com leve balanço, com parallax por camada
 * (balões "perto" maiores, mais rápidos e desfocados). Se BALAO_IMG existir
 * (render do Flow), ele substitui o desenho vetorial mantendo o mesmo movimento.
 */
export type BalloonSpec = {x: number; size: number; color: 'blue' | 'navy' | 'red' | 'white' | 'gold'; delay: number; depth: number; drift?: number};

const PALETTE: Record<BalloonSpec['color'], [string, string, string]> = {
  blue: ['#5EC2F5', '#0080C0', '#004A80'],
  navy: ['#3F6FC4', '#123A8A', '#061A4A'],
  red: ['#FF6B6B', '#DE1011', '#8A0508'],
  white: ['#FFFFFF', '#E9EEF5', '#B9C6D6'],
  gold: ['#F6E2A6', '#C9A55A', '#7E6224'],
};

const BalloonSVG: React.FC<{c: BalloonSpec['color']; t: number; id: string}> = ({c, t, id}) => {
  const [hi, mid, lo] = PALETTE[c];
  const wave = (k: number) => Math.sin(t / 9 + k) * 6;
  return (
    <svg viewBox="0 0 100 190" width="100%" height="100%" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id={`b${id}`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="45%" stopColor={mid} />
          <stop offset="100%" stopColor={lo} />
        </radialGradient>
      </defs>
      {/* fita */}
      <path d={`M50 118 C ${50 + wave(0)} 135, ${50 - wave(1)} 155, ${50 + wave(2)} 188`} stroke="rgba(120,130,150,0.85)" strokeWidth="1.2" fill="none" />
      {/* corpo (gota) */}
      <path d="M50 2 C 80 2, 96 28, 94 54 C 92 84, 70 108, 52 114 L48 114 C 30 108, 8 84, 6 54 C 4 28, 20 2, 50 2 Z" fill={`url(#b${id})`} />
      {/* nó */}
      <path d="M44 113 L56 113 L53 120 L47 120 Z" fill={lo} />
      {/* reflexos */}
      <ellipse cx="32" cy="30" rx="9" ry="15" fill="rgba(255,255,255,0.55)" transform="rotate(-25 32 30)" />
      <ellipse cx="40" cy="16" rx="3.5" ry="5" fill="rgba(255,255,255,0.8)" />
      <path d="M74 70 C 78 62, 80 54, 79 46" stroke="rgba(255,255,255,0.25)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
};

export const Balloons: React.FC<{f: number; start: number; items: BalloonSpec[]; from?: number; to?: number; img?: string | null; fadeAbove?: number}> = ({f, start, items, from = 2100, to = -500, img = null, fadeAbove}) => (
  <>
    {items
      .slice()
      .sort((a, b) => a.depth - b.depth)
      .map((b, i) => {
        const t = f - start - b.delay;
        if (t < 0) return null;
        const speed = 7 + b.depth * 5; // px/frame: perto = mais rápido
        const y = from - t * speed;
        if (y < to - b.size * 2) return null;
        const sway = Math.sin(t / 22 + i) * 14 * (b.drift ?? 1);
        const rot = Math.sin(t / 26 + i * 1.7) * 6;
        const w = b.size;
        const h = w * 1.9;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: b.x - w / 2 + sway,
              top: y,
              width: w,
              height: h,
              transform: `rotate(${rot}deg)`,
              transformOrigin: '50% 60%',
              filter: b.depth > 1.2 ? `blur(${(b.depth - 1.2) * 6}px)` : b.depth < 0.6 ? `blur(${(0.6 - b.depth) * 5}px)` : undefined,
              opacity: (b.depth < 0.6 ? 0.85 : 1) * (fadeAbove === undefined ? 1 : Math.max(0, Math.min(1, (y - fadeAbove) / 160))),
            }}
          >
            {img ? <Img src={staticFile(img)} style={{width: '100%', height: '100%', objectFit: 'contain'}} /> : <BalloonSVG c={b.color} t={t} id={`${i}`} />}
          </div>
        );
      })}
  </>
);
