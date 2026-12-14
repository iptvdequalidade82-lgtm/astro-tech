import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, HEAVY, UI} from './config';
import {EASE, lerp, prog, settle} from './lib/motion';

/* ---------- fundos chapados da marca, com luz que deriva devagar ---------- */
export const FundoVermelho: React.FC<{f: number; deep?: boolean}> = ({f, deep}) => {
  const d = Math.sin(f / 170) * 4;
  const base = deep ? '#A80008' : '#DC0710';
  return (
    <AbsoluteFill
      style={{
        background: [
          `radial-gradient(ellipse 90% 60% at ${30 + d}% ${12 - d / 2}%, rgba(255,60,50,${deep ? 0.35 : 0.45}) 0%, rgba(255,60,50,0) 70%)`,
          `linear-gradient(180deg, ${base} 0%, ${deep ? '#8A0006' : '#C2040C'} 100%)`,
        ].join(','),
      }}
    />
  );
};

/* tipografia-fantasma: número gigante atrás do produto (camada de profundidade) */
export const Fantasma: React.FC<{text: string; size: number; top: number; opacity: number; dx?: number; color?: string}> = ({
  text,
  size,
  top,
  opacity,
  dx = 0,
  color = C.white,
}) => (
  <div
    style={{
      position: 'absolute',
      left: -600,
      width: 2280,
      top,
      textAlign: 'center',
      fontFamily: HEAVY,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1,
      letterSpacing: '-0.05em',
      color,
      opacity,
      transform: `translateX(${dx}px)`,
      whiteSpace: 'nowrap',
    }}
  >
    {text}
  </div>
);

export const FundoChapado: React.FC<{cor: string}> = ({cor}) => <AbsoluteFill style={{background: cor}} />;

export const Grao: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill
    style={{
      backgroundImage: `url(${staticFile('img/grain.png')})`,
      backgroundPosition: `${(f * 37) % 300}px ${(f * 53) % 300}px`,
      opacity: 0.035,
      mixBlendMode: 'overlay',
      pointerEvents: 'none',
    }}
  />
);

/* ---------- texto: cada palavra sobe por trás de uma linha de corte ---------- */
export const Words: React.FC<{
  f: number;
  text: string;
  at: number | number[];
  size: number;
  color?: string;
  heavy?: boolean;
  out?: number;
  colors?: Record<number, string>;
  track?: number;
  weight?: number;
  align?: 'center' | 'left';
}> = ({f, text, at, size, color = C.white, heavy = true, out, colors = {}, track, weight, align = 'center'}) => {
  const words = text.split(' ');
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        gap: `0 ${heavy ? 0.22 : 0.26}em`,
        fontFamily: heavy ? HEAVY : UI,
        fontWeight: weight ?? (heavy ? 900 : 600),
        fontSize: size,
        letterSpacing: `${track ?? (heavy ? -0.035 : -0.015)}em`,
        lineHeight: 1,
        color,
        whiteSpace: 'nowrap',
      }}
    >
      {words.map((w, i) => {
        const a = Array.isArray(at) ? at[Math.min(i, at.length - 1)] : at + i * 3;
        const p = settle(f, a, 230);
        const ex = out === undefined ? 0 : prog(f, out + i * 2, out + 14 + i * 2, EASE.in);
        if (f < a - 1) return <span key={i} style={{display: 'inline-block', opacity: 0}}>{w}</span>;
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: '0.1em 0.1em 0.16em', margin: '-0.1em -0.1em -0.16em'}}>
            <span style={{display: 'inline-block', color: colors[i] ?? color, transform: `translateY(${(1 - p) * 115 - ex * 115}%)`}}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/* ---------- bloco de linhas com ritmo vertical calculado ---------- */
export type Linha = {
  text: string;
  at: number | number[];
  size: number;
  heavy?: boolean;
  color?: string;
  colors?: Record<number, string>;
  weight?: number;
};
export const GAP_LINHA = 10;
const alturaLinha = (l: Linha) => (l.heavy === false ? l.size * 1.2 : l.size * 0.96);
export const alturaBloco = (ls: Linha[]) => ls.reduce((a, l) => a + alturaLinha(l), 0) + GAP_LINHA * (ls.length - 1);

export const M = 96;
export const Bloco: React.FC<{f: number; linhas: Linha[]; top?: number; cy?: number; out?: number; align?: 'left' | 'center'}> = ({f, linhas, top, cy, out, align = 'left'}) => {
  const H = alturaBloco(linhas);
  let y = top ?? (cy ?? 960) - H / 2;
  return (
    <>
      {linhas.map((l, i) => {
        const h = alturaLinha(l);
        const t = y;
        y += h + GAP_LINHA;
        return (
          <div key={i} style={{position: 'absolute', left: align === 'left' ? M : 0, width: align === 'left' ? 1080 - 2 * M : 1080, top: t}}>
            <Words f={f} text={l.text} at={l.at} size={l.size} heavy={l.heavy !== false} color={l.color ?? C.white} colors={l.colors} out={out} weight={l.weight} align={align} />
          </div>
        );
      })}
    </>
  );
};

/* ---------- hodômetro: dígitos que rolam até o valor ----------
 * Cada dígito gira "voltas" vezes antes de parar; caracteres não numéricos ficam fixos.
 * troca: [frame, índice, novo dígito] — um dígito que muda depois (2026 → 2027). */
export const Rolo: React.FC<{
  f: number;
  text: string;
  at: number;
  dur?: number;
  size: number;
  color?: string;
  stagger?: number;
  troca?: [number, number, number][];
  track?: number;
  align?: 'left' | 'center';
}> = ({f, text, at, dur = 46, size, color = C.white, stagger = 5, troca = [], track = -0.03, align = 'center'}) => {
  const h = size * 1.0;
  let di = 0;
  return (
    <div style={{display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', fontFamily: HEAVY, fontWeight: 900, fontSize: size, lineHeight: 1, color, letterSpacing: `${track}em`}}>
      {text.split('').map((ch, i) => {
        if (!/[0-9]/.test(ch)) {
          const p = settle(f, at + 8, 160);
          return (
            <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 30}%)`, whiteSpace: 'pre'}}>
              {ch}
            </span>
          );
        }
        const k = di++;
        const alvo = Number(ch);
        const voltas = 1 + (k % 2);
        const a = at + k * stagger;
        const p = prog(f, a, a + dur, EASE.out);
        let pos = lerp(alvo - voltas * 10 - 3, alvo, p);
        for (const [tf, idx, novo] of troca) {
          if (idx === i) {
            const q = prog(f, tf, tf + 22, EASE.snap);
            pos += ((novo - alvo + 10) % 10) * q;
          }
        }
        const col = Array.from({length: 40}, (_, n) => (n + 100) % 10);
        const off = ((pos % 10) + 10) % 10; // 0..10
        const vis = f >= a - 1 ? 1 : 0;
        return (
          <span key={i} style={{display: 'inline-block', height: h, overflow: 'hidden', width: '0.69em', textAlign: 'center', opacity: vis}}>
            <span style={{display: 'block', transform: `translateY(${-(off + 10) * h}px)`}}>
              {col.map((n, j) => (
                <span key={j} style={{display: 'block', height: h, lineHeight: `${h}px`}}>
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/* ---------- cupom: forma chapada de tíquete (marca, não objeto realista) ---------- */
export const Cupom: React.FC<{w: number; cor?: string; tinta?: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({
  w,
  cor = C.white,
  tinta = C.red,
  children,
  style,
}) => {
  const h = w * 0.46;
  const r = h * 0.13;
  const sx = w * 0.27;
  const d = `M ${r} 0 H ${sx - r} A ${r} ${r} 0 0 0 ${sx + r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h / 2 - r} A ${r} ${r} 0 0 0 ${w} ${h / 2 + r} V ${h - r} Q ${w} ${h} ${w - r} ${h} H ${sx + r} A ${r} ${r} 0 0 0 ${sx - r} ${h} H ${r} Q 0 ${h} 0 ${h - r} V ${h / 2 + r} A ${r} ${r} 0 0 0 0 ${h / 2 - r} V ${r} Q 0 0 ${r} 0 Z`;
  return (
    <div style={{position: 'relative', width: w, height: h, ...style}}>
      <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <path d={d} fill={cor} />
        <line x1={sx} y1={r * 1.6} x2={sx} y2={h - r * 1.6} stroke={tinta} strokeWidth={w * 0.008} strokeDasharray={`${w * 0.02} ${w * 0.018}`} opacity={0.55} />
        <g transform={`translate(${sx / 2} ${h / 2})`}>
          <circle r={sx * 0.3} fill="none" stroke={tinta} strokeWidth={w * 0.012} />
          <path d={`M ${-sx * 0.12} 0 L ${-sx * 0.02} ${sx * 0.1} L ${sx * 0.15} ${-sx * 0.1}`} fill="none" stroke={tinta} strokeWidth={w * 0.014} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <div style={{position: 'absolute', left: sx, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
    </div>
  );
};

/* ---------- ícones de linha, desenhados no tempo ---------- */
const ICONES: Record<string, string[]> = {
  sacola: ['M24 42 L96 42 L90 106 L30 106 Z', 'M44 42 L44 32 Q44 14 60 14 Q76 14 76 32 L76 42'],
  caneta: ['M18 24 L80 24 L80 96 L18 96 Z', 'M30 44 L64 44', 'M30 60 L56 60', 'M60 104 L100 52 L110 60 L70 112 L58 114 Z'],
  urna: ['M16 52 L104 52 L104 108 L16 108 Z', 'M40 52 L80 52', 'M46 62 L74 62', 'M48 10 L72 10 L72 46 L48 46 Z'],
  pin: ['M60 108 C 60 108 22 70 22 46 A 38 38 0 0 1 98 46 C 98 70 60 108 60 108 Z', 'M60 46 m-13 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0'],
  relogio: ['M60 60 m-44 0 a44 44 0 1 0 88 0 a44 44 0 1 0 -88 0', 'M60 32 L60 60 L80 72'],
};

export const Icone: React.FC<{f: number; at: number; nome: keyof typeof ICONES; size: number; cor?: string; stroke?: number}> = ({
  f,
  at,
  nome,
  size,
  cor = C.white,
  stroke = 8,
}) => (
  <svg width={size} height={size} viewBox="0 0 120 120" style={{overflow: 'visible', display: 'block'}}>
    {ICONES[nome].map((d, i) => {
      const p = prog(f, at + i * 6, at + 28 + i * 6, EASE.inOut);
      return (
        <path
          key={i}
          d={d}
          pathLength={1}
          fill="none"
          stroke={cor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={`${p} 1`}
          opacity={p > 0.001 ? 1 : 0}
        />
      );
    })}
  </svg>
);

/* ---------- peças do logo enviado (recortadas do fundo vermelho) ---------- */
export const Peca: React.FC<{nome: 'capsulas' | 'wordmark' | 'slogan'; width: number; reveal?: number; style?: React.CSSProperties}> = ({
  nome,
  width,
  reveal = 1,
  style,
}) => (
  <div style={{width, clipPath: `inset(-10% ${(1 - reveal) * 100}% -10% 0)`, ...style}}>
    <Img src={staticFile(`img/${nome}.png`)} style={{width, display: 'block'}} />
  </div>
);

export const Moto: React.FC<{width: number; style?: React.CSSProperties; sombra?: boolean}> = ({width, style, sombra = true}) => (
  <div style={{position: 'relative', width, ...style}}>
    {sombra && (
      <div
        style={{
          position: 'absolute',
          left: '8%',
          right: '6%',
          bottom: '-3%',
          height: '9%',
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(40,0,0,0.55) 0%, rgba(40,0,0,0) 70%)',
        }}
      />
    )}
    <Img src={staticFile('img/moto.png')} style={{width, display: 'block', position: 'relative'}} />
  </div>
);

export const Legal: React.FC<{text: string; top: number; opacity: number; color?: string}> = ({text, top, opacity, color = 'rgba(255,255,255,0.72)'}) => (
  <div style={{position: 'absolute', left: 0, width: 1080, top, textAlign: 'center', fontFamily: UI, fontWeight: 500, fontSize: 24, color, opacity, letterSpacing: '0.01em'}}>
    {text}
  </div>
);
