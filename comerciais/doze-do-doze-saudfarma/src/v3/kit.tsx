import React from 'react';
import {Img, staticFile} from 'remotion';
import {EASE, lerp, prog, settle} from '../lib/motion';

/** v3 — modelo Mult Farma: estúdio limpo branco/vermelho, tipografia monumental, produtos recortados. */
export const FONT = '"Inter Display", Inter, sans-serif';
export const K = {
  red: '#C8102E',
  redDeep: '#A00C25',
  ink: '#1C0D11',
  white: '#FFFFFF',
  floor: 'rgba(60,0,10,0.045)',
} as const;

/* ---------- produtos recortados (fotos da loja, fundo removido) ---------- */
export const P = {
  espuma: {src: 'prod/above-espuma-barbear.png', w: 383, h: 1147},
  protetor: {src: 'prod/above-protetor-80.png', w: 295, h: 1114},
  barbours: {src: 'prod/barbours-body-splash.png', w: 742, h: 1383},
  cadiveu: {src: 'prod/cadiveu-quartzo-shine.png', w: 273, h: 815},
  fino: {src: 'prod/fino-hair-mask.png', w: 541, h: 570},
  lutex: {src: 'prod/lutex-acetona.png', w: 458, h: 1235},
  intimo: {src: 'prod/nivea-intimo.png', w: 660, h: 1075},
  milk: {src: 'prod/nivea-milk.png', w: 333, h: 986},
} as const;
export type PK = keyof typeof P;

/* ---------- letras que chegam cada uma por uma trajetória ---------- */
const TRAJ = [
  {x: -260, y: -420, r: -40},
  {x: 120, y: 520, r: 30},
  {x: -60, y: -500, r: 18},
  {x: 200, y: 460, r: -26},
  {x: -180, y: 380, r: 34},
  {x: 90, y: -460, r: -22},
  {x: 260, y: 400, r: 28},
  {x: -120, y: -380, r: -30},
  {x: 160, y: -420, r: 24},
  {x: -220, y: 440, r: -18},
];

export const FlyWord: React.FC<{
  f: number;
  text: string;
  at: number | number[];
  size: number;
  color?: string;
  weight?: number;
  track?: number;
  gap?: number;
  out?: number;
  colors?: Record<number, string>;
  style?: React.CSSProperties;
}> = ({f, text, at, size, color = K.ink, weight = 800, track = -0.045, gap = 2, out, colors = {}, style}) => {
  const chars = Array.from(text);
  return (
    <div style={{display: 'flex', justifyContent: 'center', fontFamily: FONT, fontWeight: weight, fontSize: size, letterSpacing: `${track}em`, lineHeight: 1, color, whiteSpace: 'nowrap', ...style}}>
      {chars.map((ch, i) => {
        const a = Array.isArray(at) ? at[Math.min(i, at.length - 1)] : at + i * gap;
        const p = settle(f, a, 150);
        const tr = TRAJ[i % TRAJ.length];
        const ex = out === undefined ? 0 : prog(f, out + i * 1.5, out + 18 + i * 1.5, EASE.in);
        const vis = f >= a;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              color: colors[i] ?? color,
              transform: `translate(${tr.x * (1 - p)}px, ${tr.y * (1 - p) - ex * 700}px) rotate(${tr.r * (1 - p) - ex * 8}deg)`,
              opacity: vis ? Math.min(1, p * 2.2) * (1 - ex) : 0,
              filter: vis && (p < 0.85 || ex > 0.05) ? `blur(${(1 - Math.min(1, p)) * 10 + ex * 8}px)` : undefined,
              whiteSpace: 'pre',
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- palavra que sobe letra a letra (categorias) ---------- */
export const RiseWord: React.FC<{
  f: number;
  text: string;
  at: number;
  size: number;
  color?: string;
  weight?: number;
  track?: number;
  stagger?: number;
  out?: number;
  align?: 'center' | 'left';
  style?: React.CSSProperties;
}> = ({f, text, at, size, color = K.ink, weight = 800, track = -0.04, stagger = 2.2, out, align = 'center', style}) => (
  <div style={{width: '100%', textAlign: align, fontFamily: FONT, fontWeight: weight, fontSize: size, letterSpacing: `${track}em`, lineHeight: 1.02, color, whiteSpace: 'nowrap', ...style}}>
    {Array.from(text).map((ch, i) => {
      const p = prog(f, at + i * stagger, at + 26 + i * stagger, EASE.snap);
      const o = out === undefined ? 0 : prog(f, out + i * 1.2, out + 14 + i * 1.2, EASE.in);
      return (
        <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - p) * 0.3 * size - o * 0.4 * size}px)`, opacity: p * (1 - o), filter: p < 0.95 || o > 0.05 ? `blur(${(1 - p) * 8 + o * 8}px)` : undefined}}>
          {ch}
        </span>
      );
    })}
  </div>
);

/* ---------- produto no estúdio: entrada, flutuação, sombra, reflexo e brilho ---------- */
export const Prod: React.FC<{
  f: number;
  k: PK;
  h: number;
  x: number;
  floor: number;
  arrive: number;
  from?: 'below' | 'left' | 'right' | 'top';
  rz?: number;
  phase?: number;
  blur?: number;
  lift?: number;
  dark?: boolean;
  reflect?: boolean;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({f, k, h, x, floor, arrive, from = 'below', rz = 0, phase = 0, blur = 0, lift = 40, dark = false, reflect = true, children}) => {
  const it = P[k];
  const w = (h * it.w) / it.h;
  const land = settle(f, arrive, from === 'below' ? 95 : 115);
  const ey = from === 'below' ? lerp(1100, 0, land) : from === 'top' ? lerp(-1500, 0, land) : lerp(-120, 0, land);
  const ex = from === 'left' ? lerp(-700, 0, land) : from === 'right' ? lerp(700, 0, land) : 0;
  const float = Math.sin((f + phase * 40) / 32) * 10;
  const r = lerp(rz + (x > 540 ? 14 : -14), rz, land) + Math.sin((f + phase * 30) / 45) * 1.3;
  const top = floor - lift - h + ey + float;
  const gap = Math.max(0, floor - (top + h));
  const sh = Math.max(0, 1 - gap / 260);
  const shine = lerp(-30, 130, prog(f, arrive + 16, arrive + 48, EASE.inOut));
  const left = x - w / 2 + ex;
  const tint = dark ? 'rgba(40,0,8,' : 'rgba(60,0,12,';
  return (
    <>
      <div style={{position: 'absolute', left: left + w / 2 - w * 0.6, top: floor - 30, width: w * 1.2, height: 60, borderRadius: '50%', background: `radial-gradient(ellipse at center, ${tint}0.24), ${tint}0) 70%)`, filter: 'blur(10px)', opacity: sh * Math.min(1, land * 1.5), transform: `scale(${0.7 + 0.3 * sh})`}} />
      {reflect && (
        <div style={{position: 'absolute', left, top: floor + gap, width: w, height: h, transform: `scaleY(-1) rotate(${-r}deg)`, transformOrigin: '50% 0%', opacity: 0.16 * Math.min(1, land * 1.5), WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 78%, rgba(0,0,0,1) 100%)', filter: `blur(${2 + blur}px)`}}>
          <Img src={staticFile(it.src)} style={{width: '100%', height: '100%'}} />
        </div>
      )}
      <div style={{position: 'absolute', left, top, width: w, height: h, transform: `rotate(${r}deg)`, transformOrigin: '50% 90%', filter: `drop-shadow(0 10px 14px ${tint}0.16))${blur > 0.5 ? ` blur(${blur}px)` : ''}`}}>
        <Img src={staticFile(it.src)} style={{width: '100%', height: '100%'}} />
        <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${staticFile(it.src)})`, WebkitMaskSize: '100% 100%', background: `linear-gradient(110deg, rgba(255,255,255,0) ${shine - 10}%, rgba(255,255,255,0.45) ${shine}%, rgba(255,255,255,0) ${shine + 10}%)`}} />
        {children}
      </div>
    </>
  );
};

/** Produto atravessando rente à câmera (máscara por objeto entre cenários). */
export const PassBy: React.FC<{f: number; k: PK; a: number; b: number; w: number; dir?: 1 | -1}> = ({f, k, a, b, w, dir = -1}) => {
  if (f < a || f > b) return null;
  const it = P[k];
  const h = (w * it.h) / it.w;
  const p = prog(f, a, b, EASE.inOut);
  const x = dir < 0 ? lerp(1150, -w - 150, p) : lerp(-w - 150, 1150, p);
  return (
    <div style={{position: 'absolute', left: x, top: 960 - h / 2, width: w, height: h, transform: `rotate(${lerp(-12, 10, p) * -dir}deg)`, filter: 'blur(8px)'}}>
      <Img src={staticFile(it.src)} style={{width: '100%', height: '100%'}} />
    </div>
  );
};
export const passEdge = (f: number, a: number, b: number, w: number, dir: 1 | -1 = -1) => {
  const p = prog(f, a, b, EASE.inOut);
  const x = dir < 0 ? lerp(1150, -w - 150, p) : lerp(-w - 150, 1150, p);
  return x + w / 2; // borda que revela = centro do produto
};

/* ---------- calendário de mesa limpo (mesmo idioma dos produtos) ---------- */
export const CAL = {w: 520, h: 600, band: 150};
export const CalCard: React.FC<{n: number | string; flipTo?: number | string; k?: number; dark?: boolean}> = ({n, flipTo, k = 0}) => {
  const Face: React.FC<{v: number | string}> = ({v}) => (
    <div style={{position: 'absolute', inset: 0, borderRadius: 34, background: '#FFFFFF', overflow: 'hidden', boxShadow: 'inset 0 -8px 0 rgba(0,0,0,0.05)'}}>
      <div style={{height: CAL.band, background: K.red, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 26, boxSizing: 'border-box', fontFamily: FONT, fontWeight: 700, fontSize: 50, letterSpacing: '0.2em', color: '#fff'}}>
        <span style={{marginRight: '-0.2em'}}>DEZEMBRO</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: CAL.band, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 360, letterSpacing: '-0.06em', color: K.ink, lineHeight: 1, paddingBottom: 20}}>{v}</div>
    </div>
  );
  const flipping = flipTo !== undefined && k > 0 && k < 1;
  const under = flipTo !== undefined && k >= 1 ? flipTo : flipTo !== undefined && k > 0 ? flipTo : n;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {[3, 2, 1].map((i) => (
        <div key={i} style={{position: 'absolute', left: i * 2, top: i * 6, width: CAL.w - i * 4, height: CAL.h, borderRadius: 34, background: i % 2 ? '#EEE7E2' : '#F6F1EE'}} />
      ))}
      <Face v={under} />
      {flipping && (
        <>
          <div style={{position: 'absolute', inset: 0, borderRadius: 34, background: `linear-gradient(180deg, rgba(40,0,8,${0.4 * Math.sin(k * Math.PI)}), rgba(40,0,8,0) 60%)`}} />
          <div style={{position: 'absolute', inset: 0, perspective: 1800}}>
            <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 0%', transform: `rotateX(${k * 178}deg)`, transformStyle: 'preserve-3d'}}>
              <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
                <Face v={n} />
              </div>
              <div style={{position: 'absolute', inset: 0, borderRadius: 34, background: '#ECE4DE', transform: 'rotateX(180deg)', backfaceVisibility: 'hidden'}} />
            </div>
          </div>
        </>
      )}
      {[0.22, 0.4, 0.6, 0.78].map((r) => (
        <div key={r} style={{position: 'absolute', left: CAL.w * r - 12, top: -40, width: 24, height: 74, borderRadius: 12, background: 'linear-gradient(90deg, #9AA0A6 0%, #F2F4F6 45%, #B5BAC0 70%, #7D848B 100%)', boxShadow: '0 4px 8px rgba(0,0,0,0.25)'}} />
      ))}
    </div>
  );
};
