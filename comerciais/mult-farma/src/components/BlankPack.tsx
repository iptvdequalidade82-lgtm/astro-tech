import React from 'react';

/**
 * Embalagens "blank" (mockup neutro, sem marca) — placeholders profissionais
 * enquanto as fotos oficiais não chegam. Cada forma tem sombreamento cilíndrico
 * ou de caixa, brilho especular e oclusão nas bordas, como um render de estúdio.
 * Ao receber o PNG real, basta preencher `src` no item da cena de produtos.
 */
export type PackKind = 'tube' | 'bottle' | 'box' | 'spray' | 'device';

const Defs: React.FC<{id: string; tint: string}> = ({id, tint}) => (
  <defs>
    <linearGradient id={`${id}-cyl`} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#C9D3CD" />
      <stop offset="0.16" stopColor="#EEF2EF" />
      <stop offset="0.34" stopColor="#FFFFFF" />
      <stop offset="0.6" stopColor="#F2F5F3" />
      <stop offset="0.86" stopColor="#D9E1DC" />
      <stop offset="1" stopColor="#B3BFB8" />
    </linearGradient>
    <linearGradient id={`${id}-tint`} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor={tint} stopOpacity="0.75" />
      <stop offset="0.35" stopColor={tint} stopOpacity="0.95" />
      <stop offset="1" stopColor={tint} stopOpacity="0.7" />
    </linearGradient>
    <linearGradient id={`${id}-face`} x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="1" stopColor="#E3E9E5" />
    </linearGradient>
    <linearGradient id={`${id}-side`} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#CBD4CF" />
      <stop offset="1" stopColor="#AEBAB3" />
    </linearGradient>
    <linearGradient id={`${id}-top`} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="1" stopColor="#EDF1EE" />
    </linearGradient>
    <linearGradient id={`${id}-shine`} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#fff" stopOpacity="0" />
      <stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
      <stop offset="1" stopColor="#fff" stopOpacity="0" />
    </linearGradient>
    <linearGradient id={`${id}-screen`} x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stopColor="#3A4741" />
      <stop offset="1" stopColor="#1A221E" />
    </linearGradient>
  </defs>
);

export const BlankPack: React.FC<{kind: PackKind; tint?: string; id: string}> = ({kind, tint = '#00843D', id}) => {
  const c = (n: string) => `url(#${id}-${n})`;
  switch (kind) {
    case 'tube':
      return (
        <svg viewBox="0 0 200 520" width="100%" height="100%">
          <Defs id={id} tint={tint} />
          {/* corpo afunilando até a solda */}
          <path d="M28 18 H172 L160 400 Q158 418 140 420 H60 Q42 418 40 400 Z" fill={c('cyl')} />
          <rect x="24" y="8" width="152" height="22" rx="4" fill={c('cyl')} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <rect key={i} x={30 + i * 14.4} y="10" width="2" height="18" fill="#000" opacity="0.06" />
          ))}
          {/* faixa de cor (área de rótulo) */}
          <path d="M37 250 H163 L158 330 H42 Z" fill={c('tint')} opacity="0.9" />
          {/* tampa */}
          <rect x="52" y="420" width="96" height="92" rx="14" fill={c('cyl')} />
          <rect x="52" y="420" width="96" height="10" fill="#000" opacity="0.07" />
          <rect x="74" y="30" width="18" height="380" fill={c('shine')} opacity="0.55" />
        </svg>
      );
    case 'bottle':
      return (
        <svg viewBox="0 0 220 560" width="100%" height="100%">
          <Defs id={id} tint={tint} />
          <rect x="70" y="10" width="80" height="70" rx="14" fill={c('cyl')} />
          <rect x="70" y="58" width="80" height="8" fill="#000" opacity="0.08" />
          <path d="M78 80 H142 Q146 110 186 132 Q206 146 206 176 V510 Q206 548 168 550 H52 Q14 548 14 510 V176 Q14 146 34 132 Q74 110 78 80 Z" fill={c('cyl')} />
          <path d="M14 260 H206 V420 H14 Z" fill={c('tint')} opacity="0.92" />
          <rect x="58" y="150" width="20" height="380" rx="10" fill={c('shine')} opacity="0.6" />
        </svg>
      );
    case 'spray':
      return (
        <svg viewBox="0 0 180 500" width="100%" height="100%">
          <Defs id={id} tint={tint} />
          <path d="M80 8 Q90 2 100 8 L104 70 H76 Z" fill={c('cyl')} />
          <rect x="52" y="70" width="76" height="40" rx="8" fill={c('cyl')} />
          <rect x="62" y="110" width="56" height="30" fill={c('cyl')} />
          <path d="M44 140 H136 Q166 150 166 190 V460 Q166 490 136 492 H44 Q14 490 14 460 V190 Q14 150 44 140 Z" fill={c('cyl')} />
          <path d="M14 260 H166 V400 H14 Z" fill={c('tint')} opacity="0.92" />
          <rect x="48" y="170" width="16" height="300" rx="8" fill={c('shine')} opacity="0.6" />
        </svg>
      );
    case 'box':
      return (
        <svg viewBox="0 0 360 420" width="100%" height="100%">
          <Defs id={id} tint={tint} />
          {/* tampo */}
          <path d="M20 70 L230 40 L340 70 L130 100 Z" fill={c('top')} />
          {/* frente */}
          <path d="M20 70 L130 100 V410 L20 380 Z" fill={c('side')} />
          <path d="M130 100 L340 70 V380 L130 410 Z" fill={c('face')} />
          {/* faixa de rótulo */}
          <path d="M130 250 L340 220 V300 L130 330 Z" fill={c('tint')} opacity="0.92" />
          <path d="M20 225 L130 255 V335 L20 305 Z" fill={tint} opacity="0.55" />
          <path d="M130 100 V410" stroke="#fff" strokeWidth="2" opacity="0.8" />
        </svg>
      );
    case 'device':
      return (
        <svg viewBox="0 0 380 330" width="100%" height="100%">
          <Defs id={id} tint={tint} />
          <rect x="10" y="10" width="360" height="310" rx="58" fill={c('face')} />
          <rect x="10" y="10" width="360" height="310" rx="58" fill="none" stroke="#B8C3BC" strokeWidth="3" />
          <rect x="60" y="48" width="260" height="150" rx="20" fill={c('screen')} />
          <rect x="72" y="58" width="236" height="40" rx="10" fill="#fff" opacity="0.06" />
          <circle cx="140" cy="258" r="28" fill={c('cyl')} stroke="#C2CCC6" strokeWidth="3" />
          <circle cx="240" cy="258" r="28" fill={tint} opacity="0.9" />
          <rect x="30" y="22" width="200" height="14" rx="7" fill={c('shine')} opacity="0.7" />
        </svg>
      );
  }
};
