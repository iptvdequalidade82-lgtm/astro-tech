import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

let uid = 0;
const novoId = (p: string) => `${p}${uid++}`;

/** Desfoque direcional (motion blur) via SVG. */
export const Blur: React.FC<{bx?: number; by?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({bx = 0, by = 0, style, children}) => {
  const id = React.useMemo(() => novoId('mb'), []);
  const ativo = bx > 0.05 || by > 0.05;
  return (
    <div style={{...style, filter: ativo ? `url(#${id})` : undefined}}>
      {ativo && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-30%" y="-60%" width="160%" height="220%">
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

export const Vinheta: React.FC<{op?: number; cor?: string}> = ({op = 0.5, cor = '20,0,4'}) => (
  <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 78% 62% at 50% 46%, rgba(${cor},0) 52%, rgba(${cor},${op}) 100%)`}} />
);
