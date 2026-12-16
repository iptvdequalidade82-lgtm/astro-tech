import React from 'react';
import {C, SANS} from '../config';
import {lerp} from './motion';
import {Aprox} from './fx';

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`;
};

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

