import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {AR, C} from '../config';
import {EASE, clamp01, prog} from './motion';

export const TIPO: React.CSSProperties = {fontFamily: 'Montserrat', fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 0.92, letterSpacing: '-0.035em'};

/** Largura máx. para caber na tela. */
export const fit = (txt: string, max: number, larg = 960) => Math.min(max, larg / (txt.length * 0.72));

/**
 * Palavra que entra letra a letra saindo do desfoque (linguagem da referência)
 * e sai esticando na vertical com desfoque.
 */
export const Palavra: React.FC<{f: number; at: number; out?: number; txt: string; size: number; cor: string; top: number; x?: number; align?: 'center' | 'left'; peso?: number; sombra?: boolean}> = ({f, at, out = 1e9, txt, size, cor, top, x = 540, align = 'center', peso = 900, sombra = false}) => {
  if (f < at - 1) return null;
  const q = prog(f, out, out + 10, EASE.in);
  if (q >= 1) return null;
  const letras = Array.from(txt);
  const st = Math.min(1.6, 14 / letras.length);
  const left = align === 'center' ? 0 : x;
  return (
    <div style={{position: 'absolute', top, left: align === 'center' ? 0 : left, right: align === 'center' ? 0 : undefined, display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start',
      opacity: 1 - q, filter: q > 0 ? `blur(${q * 18}px)` : undefined, transform: `translateY(${-q * 60}px) scaleY(${1 + q * 1.4})`, transformOrigin: '50% 0%'}}>
      {letras.map((l, i) => {
        const p = prog(f, at + i * st, at + i * st + 10, EASE.out);
        return (
          <span key={i} style={{...TIPO, fontWeight: peso, fontSize: size, color: cor, display: 'inline-block', whiteSpace: 'pre', opacity: clamp01(p * 1.6),
            filter: p < 1 ? `blur(${(1 - p) * 16}px)` : undefined, transform: `translateY(${(1 - p) * size * 0.28}px) scaleY(${1 + (1 - p) * 0.5})`,
            textShadow: sombra ? '0 10px 30px rgba(0,0,0,.28)' : undefined}}>
            {l}
          </span>
        );
      })}
    </div>
  );
};

/** Produto herói recortado: entra com escala+desfoque, respira, sai em chicote. */
export const Produto: React.FC<{f: number; id: string; h: number; x: number; base: number; at: number; out?: number; dir?: 1 | -1; sombra?: boolean; rot?: number}> = ({f, id, h, x, base, at, out = 1e9, dir = 1, sombra = true, rot = 0}) => {
  if (f < at) return null;
  const p = prog(f, at, at + 14, EASE.out);
  const q = prog(f, out, out + 9, EASE.in);
  if (q >= 1) return null;
  const w = AR[id] * h;
  const resp = 1 + (f - at) * 0.0009;
  const dx = (1 - p) * 260 * -dir + q * 420 * dir;
  const bl = (1 - p) * 18 + q * 22;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: base - h, width: w, height: h, opacity: clamp01(p * 1.4) * (1 - q * 0.6),
      transform: `translateX(${dx}px) scale(${(0.82 + p * 0.18) * resp}) rotate(${rot}deg)`, transformOrigin: '50% 100%', filter: bl > 0.3 ? `blur(${bl}px)` : undefined}}>
      {sombra ? <div style={{position: 'absolute', left: '8%', right: '8%', bottom: -14, height: 30, borderRadius: '50%', background: 'rgba(0,0,0,.35)', filter: 'blur(14px)'}} /> : null}
      <Img src={staticFile(`prod/${id}.png`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.25))'}} />
    </div>
  );
};

/** Fundo chapado com vinheta suave. */
export const Fundo: React.FC<{cor: string; luz?: string}> = ({cor, luz = 'rgba(255,255,255,.10)'}) => (
  <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 80% 55% at 50% 45%, ${luz}, transparent 70%), ${cor}`}} />
);

/** Forma geométrica (círculo, cartão) — usada para as transições "forma vira cena". */
export const Forma: React.FC<{cx: number; cy: number; w: number; h: number; r: number; cor: string; sombra?: boolean; children?: React.ReactNode}> = ({cx, cy, w, h, r, cor, sombra, children}) => (
  <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: r, background: cor, overflow: 'hidden',
    boxShadow: sombra ? '0 40px 80px rgba(0,0,0,.28)' : undefined}}>
    {children}
  </div>
);

export const Logo: React.FC<{w: number; x?: number; y: number; sc?: number; op?: number}> = ({w, x = 540, y, sc = 1, op = 1}) => (
  <Img src={staticFile('brand/logo.png')} style={{position: 'absolute', left: x - w / 2, top: y, width: w, opacity: op, transform: `scale(${sc})`, filter: 'drop-shadow(0 16px 26px rgba(0,0,0,.35))'}} />
);

export const Neve: React.FC<{f: number; n?: number; op?: number}> = ({f, n = 50, op = 0.6}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const r1 = random(`nv${i}`), r2 = random(`nw${i}`), r3 = random(`nz${i}`);
      const prof = 0.35 + r3 * 0.65;
      const sz = 3 + prof * 10;
      const y = ((r2 * 2100 + f * (1 + prof * 2.2)) % 2100) - 90;
      const x = r1 * 1080 + Math.sin(f / (40 + r2 * 30) + i) * 22 * prof;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', background: '#FFFFFF', opacity: op * (0.3 + prof * 0.6), filter: prof < 0.6 ? 'blur(1.5px)' : undefined}} />;
    })}
  </>
);

/** Brilhos dourados (estrelinhas) que estouram num ponto. */
export const Brilhos: React.FC<{f: number; f0: number; cx: number; cy: number; n?: number; raio?: number; seed: string; cor?: string}> = ({f, f0, cx, cy, n = 16, raio = 420, seed, cor = C.gold}) => {
  const t = f - f0;
  if (t < 0 || t > 50) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const d = (0.4 + random(`${seed}d${i}`) * 0.6) * raio * EASE.out(Math.min(1, t / 40));
        const sz = 10 + random(`${seed}s${i}`) * 18;
        const op = 1 - t / 50;
        return (
          <svg key={i} width={sz} height={sz} viewBox="0 0 10 10" style={{position: 'absolute', left: cx + Math.cos(a) * d - sz / 2, top: cy + Math.sin(a) * d - sz / 2, opacity: op, transform: `rotate(${t * 4}deg)`}}>
            <path d="M5 0 L6 4 L10 5 L6 6 L5 10 L4 6 L0 5 L4 4 Z" fill={cor} />
          </svg>
        );
      })}
    </>
  );
};

export const Gorro: React.FC<{w: number; balanco?: number}> = ({w, balanco = 0}) => (
  <svg width={w} height={w * 0.86} viewBox="0 0 300 258" style={{overflow: 'visible', display: 'block'}}>
    <defs>
      <linearGradient id="gv" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F2343F" />
        <stop offset="0.55" stopColor="#C20E1A" />
        <stop offset="1" stopColor="#6E040C" />
      </linearGradient>
      <radialGradient id="gp" cx="0.38" cy="0.32" r="0.75">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.7" stopColor="#F1EEEA" />
        <stop offset="1" stopColor="#CFC8C2" />
      </radialGradient>
      <linearGradient id="gf" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.6" stopColor="#F2EFEB" />
        <stop offset="1" stopColor="#C9C1BA" />
      </linearGradient>
    </defs>
    <g transform={`rotate(${balanco} 150 200)`}>
      <path d="M38 200 C52 112 112 30 204 14 C252 6 286 36 292 96 C295 122 292 140 286 152 C272 116 252 94 230 88 C244 126 254 166 262 200 Z" fill="url(#gv)" stroke="#4A0207" strokeWidth="4" strokeLinejoin="round" />
      <path d="M204 14 C252 6 286 36 292 96 C282 66 254 42 214 42 C180 42 146 62 116 98 C136 56 166 24 204 14 Z" fill="#FFFFFF" opacity="0.2" />
      <path d="M230 88 C244 126 254 166 262 200 L230 200 C224 166 214 130 204 104 Z" fill="#000" opacity="0.2" />
      <circle cx="286" cy="164" r="32" fill="url(#gp)" stroke="rgba(0,0,0,.15)" strokeWidth="3" />
      {[[272, 154], [294, 150], [282, 176], [300, 170], [268, 172]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" fill="#FFFFFF" opacity="0.55" />)}
    </g>
    <rect x="14" y="190" width="272" height="62" rx="31" fill="url(#gf)" />
    {Array.from({length: 11}, (_, i) => <circle key={i} cx={36 + i * 23} cy={196 + (i % 2) * 6} r="12" fill="#FFFFFF" opacity="0.7" />)}
    <rect x="14" y="190" width="272" height="62" rx="31" fill="none" stroke="rgba(60,0,6,.35)" strokeWidth="3" />
  </svg>
);
