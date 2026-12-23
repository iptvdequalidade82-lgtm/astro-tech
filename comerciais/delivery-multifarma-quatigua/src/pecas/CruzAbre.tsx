import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {keys} from '../lib/motion';

/** Revela os filhos por uma cruz de farmácia que cresce e gira até tomar a tela. */
export const CruzAbre: React.FC<{em: number; x: number; y: number; children: React.ReactNode}> = ({em, x, y, children}) => {
  const f = useCurrentFrame();
  if (f < em) return null;
  if (f >= em + 7) return <>{children}</>;
  const m = keys(f, [[em, 150], [em + 4, 640, 'gentleIn'], [em + 7, 2100, 'gentleIn']]); // meia largura do braço
  const g = (keys(f, [[em, -16], [em + 6, 0, 'glide']]) * Math.PI) / 180;
  const b = m * 2.9;
  const pontos = [[-m, -b], [m, -b], [m, -m], [b, -m], [b, m], [m, m], [m, b], [-m, b], [-m, m], [-b, m], [-b, -m], [-m, -m]]
    .map(([a, c]) => `${x + a * Math.cos(g) - c * Math.sin(g)}px ${y + a * Math.sin(g) + c * Math.cos(g)}px`)
    .join(',');
  return <AbsoluteFill style={{clipPath: `polygon(${pontos})`}}>{children}</AbsoluteFill>;
};
