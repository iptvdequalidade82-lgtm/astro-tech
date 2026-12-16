import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BODY, C, SANS} from '../config';
import {EASE, clamp01, lerp, prog} from './motion';

/* ---------- texto: linha revelada por máscara ---------- */
export const Linha: React.FC<{
  f: number;
  at: number;
  out?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({f, at, out, children, style}) => {
  if (f < at - 1) return null;
  const pin = prog(f, at, at + 28, EASE.out);
  const pout = out != null ? prog(f, out - 14, out, EASE.in) : 0;
  if (pout >= 1) return null;
  return (
    <div style={{overflow: 'hidden', padding: '0.14em 0 0.16em', margin: '-0.14em 0 -0.16em', ...style}}>
      <div style={{transform: `translateY(${(1 - pin) * 105 - pout * 105}%) rotate(${(1 - pin) * 2.5}deg)`, transformOrigin: '0 100%'}}>{children}</div>
    </div>
  );
};

/** Título com palavras sincronizadas à fala: cada palavra sobe da máscara no seu tempo. */
export const Titulo: React.FC<{
  f: number;
  palavras: string;
  at: number[];
  out?: number;
  top: number;
  size: number;
  cor?: string;
  peso?: number;
  align?: 'left' | 'center';
  left?: number;
  track?: string;
}> = ({f, palavras, at, out, top, size, cor = C.white, peso = 800, align = 'left', left = 96, track = '-0.025em'}) => {
  const ws = palavras.split(' ');
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: align === 'left' ? left : 0,
        right: align === 'left' ? undefined : 0,
        display: 'flex',
        justifyContent: align === 'left' ? 'flex-start' : 'center',
        gap: `0 ${0.26 * size}px`,
        fontFamily: SANS,
        fontWeight: peso,
        fontSize: size,
        letterSpacing: track,
        lineHeight: 1.05,
        color: cor,
        whiteSpace: 'nowrap',
      }}
    >
      {ws.map((w, i) => (
        <Linha key={i} f={f} at={at[Math.min(i, at.length - 1)] - 2} out={out}>
          {w}
        </Linha>
      ))}
    </div>
  );
};

/** Sobretítulo: fio que cresce + texto espaçado que assenta. */
export const Olho: React.FC<{f: number; at: number; out?: number; text: string; top: number; cor?: string; align?: 'left' | 'center'; icone?: React.ReactNode}> = ({
  f,
  at,
  out,
  text,
  top,
  cor = C.cyan,
  align = 'left',
  icone,
}) => {
  if (f < at - 1) return null;
  const fio = prog(f, at - 2, at + 18, EASE.out);
  const tx = prog(f, at + 4, at + 26, EASE.out);
  const sai = out != null ? prog(f, out - 12, out, EASE.in) : 0;
  if (sai >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: align === 'left' ? 96 : 0,
        right: align === 'left' ? undefined : 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: align === 'left' ? 'flex-start' : 'center',
        gap: 22,
        opacity: 1 - sai,
        transform: `translateY(${-sai * 20}px)`,
      }}
    >
      {icone ?? <div style={{width: 56 * fio, height: 3, background: cor, borderRadius: 2}} />}
      <div
        style={{
          fontFamily: BODY,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: `${lerp(0.34, 0.2, tx)}em`,
          color: cor,
          opacity: tx,
          transform: `translateX(${(1 - tx) * -14}px)`,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};

/* ---------- fundo azul da marca com luz em movimento ---------- */
export const FundoAzul: React.FC<{f: number; tom?: 'deep' | 'royal'}> = ({f, tom = 'deep'}) => {
  const base = tom === 'deep' ? `radial-gradient(120% 75% at 30% 20%, ${C.royal} 0%, ${C.deep} 62%, #030E2C 100%)` : `radial-gradient(120% 75% at 70% 25%, ${C.blue} 0%, ${C.royal} 55%, ${C.deep} 100%)`;
  return (
    <AbsoluteFill style={{background: base, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          width: 1100,
          height: 1100,
          left: 300 + Math.sin(f * 0.006) * 180,
          top: -200 + Math.cos(f * 0.005) * 140,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${C.cyan}38 0%, transparent 65%)`,
          filter: 'blur(40px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 1300,
          height: 1300,
          left: -500 + Math.cos(f * 0.004) * 160,
          top: 1000 + Math.sin(f * 0.005) * 160,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${C.blue}55 0%, transparent 65%)`,
          filter: 'blur(50px)',
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------- foto com movimento de câmera (push + deriva) ---------- */
export const Foto: React.FC<{
  src: string;
  f: number;
  de: number;
  ate: number;
  s0?: number;
  s1?: number;
  x0?: number;
  x1?: number;
  y0?: number;
  y1?: number;
  origem?: string;
  filtro?: string;
}> = ({src, f, de, ate, s0 = 1.08, s1 = 1.18, x0 = 0, x1 = 0, y0 = 0, y1 = 0, origem = '50% 50%', filtro}) => {
  const t = EASE.soft(clamp01((f - de) / Math.max(1, ate - de)));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${lerp(x0, x1, t)}px, ${lerp(y0, y1, t)}px) scale(${lerp(s0, s1, t)})`, transformOrigin: origem}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: filtro}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- logo com reflexo de luz ---------- */
export const Logo: React.FC<{w: number; f: number; at: number}> = ({w, f, at}) => {
  const wipe = prog(f, at, at + 30, EASE.inOut);
  const sheen = prog(f, at + 26, at + 64, EASE.inOut);
  const sc = lerp(0.94, 1, prog(f, at, at + 40, EASE.out));
  const src = staticFile('img/logo-niteroi.png');
  return (
    <div style={{position: 'relative', width: w, clipPath: `inset(-10% ${(1 - wipe) * 100}% -10% 0)`, transform: `scale(${sc})`}}>
      <Img src={src} style={{width: w, display: 'block'}} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(105deg, transparent ${sheen * 150 - 35}%, rgba(255,255,255,0.7) ${sheen * 150 - 22}%, transparent ${sheen * 150 - 9}%)`,
          WebkitMaskImage: `url(${src})`,
          WebkitMaskSize: '100% 100%',
          maskImage: `url(${src})`,
          maskSize: '100% 100%',
          opacity: sheen > 0 && sheen < 1 ? 1 : 0,
        }}
      />
    </div>
  );
};
