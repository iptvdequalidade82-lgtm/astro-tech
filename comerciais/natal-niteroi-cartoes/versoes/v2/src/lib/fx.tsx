import React from 'react';
import larg from './larguras.json';
import {C, SANS} from '../config';
import {EASE, clamp01, lerp, prog} from './motion';

/* ---------- utilidades ---------- */
export const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`;
};

/** Tamanho de fonte para o texto ocupar `w` px (Plus Jakarta Sans 800). */
export const fit = (text: string, w: number, italic = false, track = -0.035) => {
  const t = (italic ? larg.i : larg.n) as Record<string, number>;
  const em = [...text].reduce((a, c) => a + (t[c] ?? 0.6) + track, 0);
  return w / em;
};

/* ---------- MEGA: palavra gigante com entrada glitch RGB + rastro de movimento ---------- */
export const Mega: React.FC<{
  f: number;
  text: string;
  at: number;
  out?: number;
  top: number;
  w?: number;
  size?: number;
  max?: number;
  color?: string;
  font?: string;
  italic?: boolean;
  peso?: number;
  track?: number;
  blend?: 'screen' | 'multiply';
  seed?: number;
  clip?: string;
}> = ({f, text, at, out, top, w = 960, size, max = 420, color = C.white, font = SANS, italic = false, peso = 800, track = -0.035, blend = 'screen', seed = 1, clip}) => {
  if (f < at - 2) return null;
  const pout = out != null ? prog(f, out - 8, out, EASE.in) : 0;
  if (pout >= 1) return null;
  const sz = size ?? Math.min(max, fit(text, w, italic, track));
  const pin = prog(f, at - 2, at + 14, EASE.out);
  const g = Math.max(1 - pin, pout);
  const dir = pout > 0 ? -1 : 1;
  const k = Math.floor(f / 2);
  const j = (n: number) => hash(k * 7.13 + n * 3.7 + seed * 31.1) - 0.5;
  const shift = dir * g * 110;
  const base: React.CSSProperties = {
    position: 'absolute',
    left: -200,
    right: -200,
    top: top - 0.3 * sz,
    padding: `${0.3 * sz}px 0 ${0.2 * sz}px`,
    textAlign: 'center',
    fontFamily: font,
    fontWeight: peso,
    fontStyle: italic ? 'italic' : 'normal',
    fontSize: sz,
    letterSpacing: `${track}em`,
    lineHeight: 1,
    whiteSpace: 'nowrap',
  };
  const op = clamp01((f - at + 3) / 4);
  const corpo = `translateX(${shift}px) skewX(${-g * 16 * dir}deg) scaleX(${1 + g * 0.22})`;
  const vivo = g > 0.015;
  const fatias = vivo ? [[0, 34], [34, 67], [67, 100]] : [[0, 100]];
  return (
    <div style={{position: 'absolute', inset: 0, clipPath: clip, pointerEvents: 'none'}}>
      {vivo && (
        <>
          {[1, 2, 3].map((i) => (
            <div key={`g${i}`} style={{...base, color, opacity: 0.16 * g * op, transform: `translateX(${shift - dir * i * g * 70}px) scaleX(${1 + g * 0.22})`, filter: 'blur(3px)'}}>
              {text}
            </div>
          ))}
          <div style={{...base, color: '#FF2D6F', mixBlendMode: blend, opacity: g * op, transform: `translateX(${shift + g * 34 + j(1) * 60 * g}px) scaleX(${1 + g * 0.22})`}}>
            {text}
          </div>
          <div style={{...base, color: C.cyan, mixBlendMode: blend, opacity: g * op, transform: `translateX(${shift - g * 34 + j(2) * 60 * g}px) scaleX(${1 + g * 0.22})`}}>
            {text}
          </div>
        </>
      )}
      {fatias.map(([a, b], i) => (
        <div
          key={i}
          style={{
            ...base,
            color,
            opacity: op,
            clipPath: vivo ? `inset(${a}% 0 ${100 - b}% 0)` : undefined,
            transform: vivo ? `${corpo} translateX(${j(i + 5) * g * 150}px)` : undefined,
            filter: vivo ? `blur(${g * 3}px)` : undefined,
          }}
        >
          {text}
        </div>
      ))}
    </div>
  );
};

/** Sobretítulo pequeno espaçado (mesma entrada glitch, mais curta). */
export const Tag: React.FC<{f: number; text: string; at: number; out?: number; top: number; color?: string; size?: number; blend?: 'screen' | 'multiply'}> = ({
  f,
  text,
  at,
  out,
  top,
  color = C.cyan,
  size = 42,
  blend,
}) => <Mega f={f} text={text} at={at} out={out} top={top} size={size} color={color} peso={700} track={0.22} blend={blend} seed={7} />;

/* ---------- cartão herói (peça gráfica chapada, cor da bandeira) ---------- */
const Chip: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.76} viewBox="0 0 100 76">
    <defs>
      <linearGradient id="chipg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F6E2A6" />
        <stop offset="0.5" stopColor="#D4AE5C" />
        <stop offset="1" stopColor="#B88A36" />
      </linearGradient>
    </defs>
    <rect x="1" y="1" width="98" height="74" rx="14" fill="url(#chipg)" />
    <g stroke="#9C7430" strokeWidth="2.4" fill="none" opacity="0.75">
      <path d="M1 26 H34 M1 50 H34 M66 26 H99 M66 50 H99 M34 1 V75 M66 1 V75" />
      <rect x="34" y="20" width="32" height="36" rx="8" />
    </g>
  </svg>
);

export const Aprox: React.FC<{size: number; cor?: string; sw?: number}> = ({size, cor = '#FFFFFF', sw = 9}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <g fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round">
      <path d="M30 32 Q42 50 30 68" />
      <path d="M48 20 Q66 50 48 80" />
      <path d="M66 8 Q90 50 66 92" />
    </g>
  </svg>
);

export const Cartao3D: React.FC<{
  w?: number;
  cor: string;
  nome?: string;
  ry?: number;
  rx?: number;
  rz?: number;
  luz?: number;
}> = ({w = 620, cor, nome, ry = 0, rx = 0, rz = 0, luz = 0}) => {
  const h = w * 0.63;
  const pos = 50 + ry * 0.9 + rx * 0.4 + luz * 60;
  const claro = cor.toUpperCase() === '#FFFFFF' || cor.toUpperCase() === C.ice.toUpperCase();
  const tinta = claro ? C.royal : '#FFFFFF';
  return (
    <div style={{width: w, height: h, transform: `perspective(1900px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: w * 0.058,
          overflow: 'hidden',
          background: `linear-gradient(135deg, ${mix(cor, '#FFFFFF', 0.16)} 0%, ${cor} 46%, ${mix(cor, '#000814', 0.28)} 100%)`,
          boxShadow: `inset 0 0 0 ${w * 0.003}px rgba(255,255,255,0.3), 0 ${w * 0.06}px ${w * 0.11}px rgba(2,10,35,0.42), 0 ${w * 0.012}px ${w * 0.025}px rgba(2,10,35,0.3)`,
        }}
      >
        <div style={{position: 'absolute', right: -w * 0.22, top: -w * 0.3, width: w * 0.8, height: w * 0.8, borderRadius: '50%', border: `${w * 0.05}px solid rgba(255,255,255,0.07)`}} />
        <div style={{position: 'absolute', right: -w * 0.05, top: -w * 0.12, width: w * 0.44, height: w * 0.44, borderRadius: '50%', background: 'rgba(255,255,255,0.06)'}} />
        <div style={{position: 'absolute', left: w * 0.085, top: h * 0.34}}>
          <Chip w={w * 0.135} />
        </div>
        <div style={{position: 'absolute', left: w * 0.24, top: h * 0.335, opacity: 0.85}}>
          <Aprox size={w * 0.11} cor={tinta} sw={8} />
        </div>
        {nome && (
          <div style={{position: 'absolute', left: w * 0.085, bottom: h * 0.11, fontFamily: SANS, fontWeight: 800, fontSize: w * 0.095, letterSpacing: '-0.02em', color: tinta}}>
            {nome}
          </div>
        )}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(110deg, transparent ${pos - 22}%, rgba(255,255,255,0.32) ${pos}%, transparent ${pos + 22}%)`,
            mixBlendMode: 'soft-light',
          }}
        />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(110deg, transparent ${pos - 6}%, rgba(255,255,255,0.18) ${pos}%, transparent ${pos + 6}%)`}} />
      </div>
    </div>
  );
};

/** Giro de troca: o cartão vira de lado e volta mostrando a próxima bandeira. */
export const vira = (f: number, trocas: number[], dur = 20) => {
  const total = trocas.reduce((a, t) => a + prog(f, t - dur / 2, t + dur / 2, EASE.inOut), 0);
  const idx = Math.floor(total + 0.5);
  return {idx, ang: (total - idx) * 180};
};

/* ---------- câmera: punch-in em cada batida ---------- */
export const punch = (f: number, batidas: number[], forca = 0.035) => batidas.reduce((a, b) => a + forca * prog(f, b - 3, b + 9, EASE.out), 0);
