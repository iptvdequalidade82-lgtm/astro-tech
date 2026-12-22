import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';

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

/** Grão de filme: textura pré-rasterizada (img/grain.png) com deslocamento a cada 2 quadros — sem feTurbulence por quadro. */
export const Grain: React.FC<{op?: number}> = ({op = 0.08}) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2);
  const ox = (seed * 137) % 384, oy = (seed * 251) % 384;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: op * 1.6,
      backgroundImage: `url(${staticFile('img/grain.png')})`, backgroundSize: '384px 384px', backgroundPosition: `${ox}px ${oy}px`}} />
  );
};

export const Vinheta: React.FC<{op?: number; cor?: string}> = ({op = 0.5, cor = '20,0,4'}) => (
  <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 78% 62% at 50% 46%, rgba(${cor},0) 52%, rgba(${cor},${op}) 100%)`}} />
);
