import React from 'react';
import {C} from './config';

/* Ícones chapados, mesmo traço da marca (vermelho / azul / branco). viewBox 100. */

export const Capsula: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <g transform="rotate(-40 50 50)">
      <path d="M 50 34 L 26 34 A 16 16 0 0 0 26 66 L 50 66 Z" fill={C.red} />
      <path d="M 50 34 L 74 34 A 16 16 0 0 1 74 66 L 50 66 Z" fill={C.navy} />
      <rect x={26} y={39} width={18} height={6} rx={3} fill="rgba(255,255,255,0.55)" />
    </g>
  </svg>
);

export const Perfume: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x={42} y={14} width={16} height={12} rx={3} fill={C.navy} />
    <rect x={38} y={24} width={24} height={10} rx={2} fill={C.navy} />
    <rect x={24} y={34} width={52} height={54} rx={12} fill={C.red} />
    <rect x={32} y={48} width={36} height={22} rx={4} fill={C.white} opacity={0.9} />
    <rect x={30} y={40} width={6} height={40} rx={3} fill="rgba(255,255,255,0.35)" />
  </svg>
);

export const Cruz: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 38 16 H 62 V 38 H 84 V 62 H 62 V 84 H 38 V 62 H 16 V 38 H 38 Z" fill={C.red} />
  </svg>
);

export const Sofa: React.FC<{width: number; afunda?: number}> = ({width, afunda = 0}) => (
  <svg width={width} height={(width * 64) / 100} viewBox="0 0 100 64" style={{overflow: 'visible'}}>
    <rect x={14} y={6} width={72} height={30} rx={8} fill={C.navy} />
    <rect x={18} y={30 + afunda} width={32} height={14 - afunda} rx={5} fill={C.red} />
    <rect x={50} y={30 + afunda} width={32} height={14 - afunda} rx={5} fill={C.red} />
    <rect x={2} y={22} width={18} height={30} rx={7} fill={C.navy} />
    <rect x={80} y={22} width={18} height={30} rx={7} fill={C.navy} />
    <rect x={10} y={42} width={80} height={12} rx={3} fill={C.navy2} />
    <rect x={14} y={54} width={6} height={8} rx={2} fill={C.navy} />
    <rect x={80} y={54} width={6} height={8} rx={2} fill={C.navy} />
  </svg>
);

export const Loja: React.FC<{size: number; cor?: string}> = ({size, cor = C.white}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x={14} y={40} width={72} height={52} fill={cor} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M ${10 + i * 13.33} 24 h 13.33 v 14 a 6.66 6.66 0 0 1 -13.33 0 Z`} fill={i % 2 ? cor : C.red} />
    ))}
    <rect x={10} y={18} width={80} height={8} rx={2} fill={cor} />
    <path d="M 44 54 h 12 v 8 h 8 v 12 h -8 v 8 h -12 v -8 h -8 v -12 h 8 Z" fill={C.red} />
  </svg>
);

export const Casa: React.FC<{size: number; cor?: string}> = ({size, cor = C.white}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 50 12 L 92 48 L 82 48 L 82 90 L 18 90 L 18 48 L 8 48 Z" fill={cor} />
    <rect x={42} y={60} width={16} height={30} rx={2} fill={C.red} />
    <rect x={26} y={56} width={12} height={12} rx={2} fill={C.navy} />
    <rect x={62} y={56} width={12} height={12} rx={2} fill={C.navy} />
  </svg>
);

export const Pin: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 50 96 C 50 96 16 58 16 36 A 34 34 0 0 1 84 36 C 84 58 50 96 50 96 Z" fill={C.red} />
    <circle cx={50} cy={36} r={13} fill={C.white} />
  </svg>
);
