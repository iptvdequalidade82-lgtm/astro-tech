import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, HEAVY, UI} from './config';
import {EASE, prog, settle} from './lib/motion';

/* ---------- fundo: o azul do logo, com luz que deriva devagar ---------- */
export const Fundo: React.FC<{f: number}> = ({f}) => {
  const d = Math.sin(f / 140) * 4;
  return (
    <AbsoluteFill
      style={{
        background: [
          `radial-gradient(circle at ${14 + d}% ${8 - d / 2}%, rgba(14,78,172,0.95) 0%, rgba(14,78,172,0) 46%)`,
          `radial-gradient(circle at ${88 - d}% ${96 + d / 2}%, rgba(20,70,190,0.75) 0%, rgba(20,70,190,0) 42%)`,
          `radial-gradient(ellipse at 50% 55%, ${C.navy} 0%, ${C.navyDeep} 100%)`,
        ].join(','),
      }}
    />
  );
};

export const Grao: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill
    style={{
      backgroundImage: `url(${staticFile('img/grain.png')})`,
      backgroundPosition: `${(f * 37) % 300}px ${(f * 53) % 300}px`,
      opacity: 0.05,
      mixBlendMode: 'overlay',
      pointerEvents: 'none',
    }}
  />
);

/* ---------- o "C" do logo, em vetor (medido sobre o logo enviado) ----------
 * Três anéis com abertura de 84° à direita, cortes radiais.
 * p[i] = quanto de cada anel está desenhado (0–1); spin[i] = giro extra em graus. */
export const RINGS = [
  {r: 107, w: 42},
  {r: 60, w: 32},
  {r: 28.5, w: 13},
] as const;
const OPEN = 42;
const SWEEP = 360 - OPEN * 2;

export const CMark: React.FC<{
  id: string;
  size: number;
  p?: [number, number, number];
  spin?: [number, number, number];
  track?: string;
  style?: React.CSSProperties;
}> = ({id, size, p = [1, 1, 1], spin = [0, 0, 0], track, style}) => {
  const grads = [
    [C.blueHi, C.blue, '#262A97'],
    [C.limeHi, C.lime, '#82BE2C'],
    ['#2C30A8', '#22279C', '#1E2290'],
  ];
  return (
    <svg width={size} height={size} viewBox="-128 -128 256 256" style={{overflow: 'visible', ...style}}>
      <defs>
        {RINGS.map((_, i) => (
          <linearGradient
            key={i}
            id={`${id}-g${i}`}
            gradientUnits="userSpaceOnUse"
            x1={-128}
            y1={-128}
            x2={128}
            y2={128}
            gradientTransform={`rotate(${-(OPEN + spin[i])})`}
          >
            <stop offset="0" stopColor={grads[i][0]} />
            <stop offset="0.42" stopColor={grads[i][1]} />
            <stop offset="1" stopColor={grads[i][2]} />
          </linearGradient>
        ))}
      </defs>
      {RINGS.map((ring, i) => {
        const circ = 2 * Math.PI * ring.r;
        const L = (circ * SWEEP) / 360;
        const pi = Math.max(0, Math.min(1, p[i]));
        return (
          <g key={i}>
            {track && (
              <circle r={ring.r} fill="none" stroke={track} strokeWidth={ring.w} strokeDasharray={`${L} ${circ}`} transform={`rotate(${OPEN})`} />
            )}
            {pi > 0.001 && (
              <circle
                r={ring.r}
                fill="none"
                stroke={`url(#${id}-g${i})`}
                strokeWidth={ring.w}
                strokeDasharray={`${L * pi} ${circ}`}
                transform={`rotate(${OPEN + spin[i]})`}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- texto: cada palavra sobe por trás de uma linha de corte ---------- */
export const Words: React.FC<{
  f: number;
  text: string;
  at: number | number[];
  size: number;
  color?: string;
  heavy?: boolean;
  out?: number;
  align?: 'left' | 'center';
  colors?: Record<number, string>;
  track?: number;
  style?: React.CSSProperties;
}> = ({f, text, at, size, color = C.white, heavy = true, out, align = 'center', colors = {}, track, style}) => {
  const words = text.split(' ');
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'nowrap',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        gap: `0 ${heavy ? 0.24 : 0.26}em`,
        fontFamily: heavy ? HEAVY : UI,
        fontWeight: heavy ? 900 : 600,
        fontStyle: heavy ? 'italic' : 'normal',
        fontSize: size,
        letterSpacing: `${track ?? (heavy ? -0.03 : -0.015)}em`,
        lineHeight: 1,
        color,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {words.map((w, i) => {
        const a = Array.isArray(at) ? at[Math.min(i, at.length - 1)] : at + i * 3;
        const p = settle(f, a, 190);
        const ex = out === undefined ? 0 : prog(f, out + i * 2, out + 16 + i * 2, EASE.in);
        if (f < a - 1) return <span key={i} style={{display: 'inline-block', opacity: 0}}>{w}</span>;
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: '0.08em 0.12em 0.16em', margin: '-0.08em -0.12em -0.16em'}}>
            <span
              style={{
                display: 'inline-block',
                color: colors[i] ?? color,
                transform: `translateY(${(1 - p) * 118 - ex * 118}%) rotate(${(1 - p) * 7}deg)`,
                transformOrigin: '0% 100%',
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/* ---------- ícones de linha, desenhados no tempo ---------- */
const ICONES: Record<string, string[]> = {
  // etiqueta
  tag: ['M58 14 L104 14 L106 60 L56 110 L10 64 Z', 'M84 36 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0'],
  // caixa de seleção com o "certo"
  check: ['M22 14 L98 14 Q106 14 106 22 L106 98 Q106 106 98 106 L22 106 Q14 106 14 98 L14 22 Q14 14 22 14 Z', 'M34 60 L52 78 L88 40'],
  // casa
  casa: ['M14 56 L60 16 L106 56', 'M26 46 L26 104 L94 104 L94 46', 'M50 104 L50 74 L70 74 L70 104'],
};

export const Icone: React.FC<{f: number; at: number; nome: keyof typeof ICONES; size: number}> = ({f, at, nome, size}) => {
  const paths = ICONES[nome];
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={{overflow: 'visible'}}>
      {paths.map((d, i) => {
        const p = prog(f, at + i * 7, at + 30 + i * 7, EASE.inOut);
        return (
          <path
            key={i}
            d={d}
            pathLength={1}
            fill="none"
            stroke={C.lime}
            strokeWidth={8}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={`${p} 1`}
            opacity={p > 0.001 ? 1 : 0}
          />
        );
      })}
    </svg>
  );
};

/* ---------- assinatura: logotipo recortado do logo enviado ---------- */
export const Logotipo: React.FC<{width: number; reveal: number}> = ({width, reveal}) => (
  <div style={{width, clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`}}>
    <Img src={staticFile('img/logotipo.png')} style={{width, display: 'block'}} />
  </div>
);

/* ---------- bloco de linhas com ritmo vertical calculado ----------
 * Todas as linhas centralizadas; espaço entre linhas sempre o mesmo. */
export type Linha = {
  text: string;
  at: number | number[];
  size: number;
  heavy?: boolean;
  color?: string;
  colors?: Record<number, string>;
};
export const GAP_LINHA = 18;
const alturaLinha = (l: Linha) => (l.heavy === false ? l.size * 1.06 : l.size * 0.96);
export const alturaBloco = (ls: Linha[]) => ls.reduce((a, l) => a + alturaLinha(l), 0) + GAP_LINHA * (ls.length - 1);

export const Bloco: React.FC<{f: number; linhas: Linha[]; top?: number; cy?: number; out?: number; opacity?: number}> = ({
  f,
  linhas,
  top,
  cy,
  out,
  opacity = 1,
}) => {
  const H = alturaBloco(linhas);
  let y = top ?? (cy ?? 960) - H / 2;
  return (
    <div style={{opacity}}>
      {linhas.map((l, i) => {
        const h = alturaLinha(l);
        const t = y;
        y += h + GAP_LINHA;
        const heavy = l.heavy !== false;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              width: 1080,
              top: t - (heavy ? l.size * 0.02 : l.size * 0.0),
              // itálico pesado: compensa a inclinação para o centro ótico
              transform: heavy ? `translateX(${-l.size * 0.025}px)` : undefined,
            }}
          >
            <Words f={f} text={l.text} at={l.at} size={l.size} heavy={heavy} color={l.color ?? C.white} colors={l.colors} out={out} />
          </div>
        );
      })}
    </div>
  );
};
