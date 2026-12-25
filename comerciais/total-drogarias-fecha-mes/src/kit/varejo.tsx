import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, HEAVY} from '../config';
import {EASE, lerp, pop, prog} from '../lib/motion';

/** Letra de cartaz de varejo: contorno grosso, volume embaixo e, se pedido, degradê amarelo. Centrada em x. y = linha de base. */
export const Grito: React.FC<{x?: number; y: number; size: number; children: string; cor?: string; contorno?: string; volume?: string; borda?: number; esticaY?: number; rot?: number}> = ({x = 540, y, size, children, cor = C.white, contorno = C.redDeep, volume = '#4A0204', borda, esticaY = 1, rot = 0}) => {
  const id = React.useId().replace(/:/g, '');
  const b = borda ?? size * 0.13;
  const n = Math.max(4, Math.round(size * 0.07));
  const t = {fontFamily: HEAVY, fontWeight: 900, fontStyle: 'italic', fontSize: size, letterSpacing: `${size * -0.03}px`, textAnchor: 'middle' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.15" stopColor="#FFF6A8" />
          <stop offset="0.5" stopColor={C.yellow} />
          <stop offset="0.9" stopColor={C.amber} />
        </linearGradient>
      </defs>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(1 ${esticaY})`}>
        <text {...t} fill={volume} stroke={volume} strokeWidth={b} transform={`translate(${n * 0.5} ${n})`}>{children}</text>
        <text {...t} fill={volume} stroke={volume} strokeWidth={b} transform={`translate(${n * 0.25} ${n * 0.5})`}>{children}</text>
        <text {...t} fill={contorno} stroke={contorno} strokeWidth={b}>{children}</text>
        <text {...t} fill={cor === 'ouro' ? `url(#${id})` : cor}>{children}</text>
      </g>
    </svg>
  );
};

/** Batida: chega grande e assenta com peso. ox/oy = centro da batida. */
export const Bate: React.FC<{f: number; at: number; ox?: number; oy: number; de?: number; gira?: number; children: React.ReactNode}> = ({f, at, ox = 540, oy, de = 2.1, gira = 0, children}) => {
  if (f < at) return null;
  const p = pop(f, at, {damping: 20, stiffness: 300, mass: 0.7});
  return <div style={{position: 'absolute', inset: 0, transformOrigin: `${ox}px ${oy}px`, opacity: Math.min(1, 0.35 + (f - at) * 0.3), transform: `scale(${lerp(de, 1, p)}) rotate(${(1 - p) * gira}deg)`}}>{children}</div>;
};

/** Tremor da câmera depois de uma batida. */
export const tremor = (f: number, at: number, k = 16) => (f < at ? 0 : k * Math.exp(-(f - at) / 5.5) * Math.sin((f - at) * 1.5));

const PALETAS = {
  vermelho: ['#FF2A22', '#D90509', '#A50306', '#F5140F'],
  amarelo: ['#FFF08A', '#FFD21F', '#FFB000', '#FFE04A'],
  ciano: ['#7DF3FF', '#01C8F5', '#0B86C4', '#22D9FB'],
  claro: ['#FFFFFF', '#FFF3F0', '#FFD9D3', '#FFFFFF'],
} as const;
/** Fundo de encarte: explosão de raios girando, com retícula de impressão nas bordas. */
export const Encarte: React.FC<{f: number; cor: keyof typeof PALETAS; y?: number; vel?: number}> = ({f, cor, y = 900, vel = 0.16}) => {
  const [a, b, c, r] = PALETAS[cor];
  const id = `ret-${cor}`;
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% ${(y / 1920) * 100}%, ${a} 0%, ${b} 45%, ${c} 100%)`}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <defs>
          <pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><circle cx="13" cy="13" r="6.500" fill={c} /></pattern>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.8" /><stop offset="0.24" stopColor="#fff" stopOpacity="0" /><stop offset="0.74" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity="0.9" /></linearGradient>
          <mask id={`${id}m`}><rect width="1080" height="1920" fill={`url(#${id}g)`} /></mask>
        </defs>
        <g transform={`translate(540 ${y}) rotate(${f * vel})`} opacity={cor === 'claro' ? 0.55 : 0.5}>
          {Array.from({length: 16}).map((_, i) => <path key={i} d="M0 0L-160 -1800H160Z" fill={cor === 'claro' ? '#FFD3CC' : r} transform={`rotate(${i * 22.5})`} />)}
        </g>
        <rect width="1080" height="1920" fill={`url(#${id})`} mask={`url(#${id}m)`} opacity={0.55} />
      </svg>
    </AbsoluteFill>
  );
};

/** Estouro de oferta: estrela de muitas pontas, com volume. */
const estrela = (rx: number, ry: number, n: number, fundo: number) =>
  Array.from({length: n * 2}).map((_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const k = i % 2 ? fundo : 1 - (((i / 2) * 7) % 3) * 0.035;
    return `${i ? 'L' : 'M'}${(Math.cos(a) * rx * k).toFixed(1)} ${(Math.sin(a) * ry * k).toFixed(1)}`;
  }).join('') + 'Z';
export const Estouro: React.FC<{x?: number; y: number; rx: number; ry: number; rot?: number; escala?: number; cor?: 'ouro' | 'vermelho'}> = ({x = 540, y, rx, ry, rot = 0, escala = 1, cor = 'ouro'}) => {
  const id = React.useId().replace(/:/g, '');
  const d = estrela(rx, ry, 18, 0.83);
  const o = cor === 'ouro';
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs><radialGradient id={id}><stop offset="0" stopColor={o ? '#FFF6A8' : '#FF3B33'} /><stop offset="0.6" stopColor={o ? C.yellow : C.red} /><stop offset="1" stopColor={o ? C.amber : C.redMid} /></radialGradient></defs>
      <g transform={`translate(${x} ${y}) scale(${escala})`}>
        <path d={d} transform={`translate(10 34) rotate(${rot})`} fill="#3A0103" opacity={0.35} />
        <path d={d} transform={`translate(6 16) rotate(${rot})`} fill={o ? '#B85C00' : C.redDeep} />
        <path d={d} transform={`rotate(${rot})`} fill={C.white} />
        <path d={d} transform={`rotate(${rot}) scale(0.955)`} fill={`url(#${id})`} />
      </g>
    </svg>
  );
};

/** Faixa de tecido inclinada, como na arte da campanha. Entra correndo de um lado (lado = -1 esquerda, 1 direita). */
export const Faixa: React.FC<{f: number; at: number; y: number; h: number; rot: number; lado?: 1 | -1; sai?: number; cor?: 'vermelho' | 'ciano' | 'ouro'; x0?: number; w?: number; children?: React.ReactNode}> = ({f, at, y, h, rot, lado = -1, sai, cor = 'vermelho', x0 = -120, w = 1320, children}) => {
  if (f < at) return null;
  const e = prog(f, at, at + 14, EASE.snap);
  const t = sai === undefined ? 0 : prog(f, sai, sai + 11, EASE.in);
  const bg = {vermelho: 'linear-gradient(180deg,#F01016 0%,#D2060B 45%,#A80407 100%)', ciano: 'linear-gradient(180deg,#5DF1FF 0%,#01D2FD 45%,#02A9DA 100%)', ouro: 'linear-gradient(180deg,#FFF08A 0%,#FFD21F 50%,#FFB400 100%)'}[cor];
  return (
    <div style={{position: 'absolute', left: x0, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg) translateX(${(1 - e) * lado * 1400 - t * lado * 1500}px)`, background: bg, boxShadow: '0 22px 34px rgba(40,0,2,0.42), inset 0 4px 0 rgba(255,255,255,0.35), inset 0 -8px 0 rgba(60,0,2,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      {children}
    </div>
  );
};

export type Item = {src: string; x: number; y: number; h: number; at: number; rot?: number; sw: number};
const salto = (f: number, at: number, de: number, alto: number, dur: number) => {
  if (f >= at + dur) return 0;
  const meio = at + dur * 0.56;
  return f < meio ? lerp(de, -alto, prog(f, at, meio, EASE.out)) : -alto * (1 - prog(f, meio, at + dur, EASE.in));
};
const peso = (f: number, chao: number, k = 0.045) => (f < chao ? 0 : k * Math.exp(-(f - chao) / 4) * Math.cos((f - chao) * 0.55));

/** Produto real que sobe de fora do quadro, assenta com peso e pula nas batidas (pulos). */
export const Produto: React.FC<Item & {f: number; pulo?: number; pulos?: number[]}> = ({f, src, x, y, h, at, rot = 0, sw, pulo = 40, pulos = []}) => {
  if (f < at) return null;
  let dy = salto(f, at, 1920 - y + h * 1.1, 46, 18);
  let am = peso(f, at + 18);
  let gira = (1 - prog(f, at, at + 18)) * (x < 540 ? -14 : 14);
  pulos.forEach((q, i) => {
    if (f < q) return;
    dy += salto(f, q, 0, pulo, 15);
    am += peso(f, q + 15, 0.03);
    gira += (i % 2 ? -1 : 1) * (x < 540 ? -2.5 : 2.5) * Math.sin(Math.PI * prog(f, q, q + 15));
  });
  const ar = Math.min(1, Math.abs(dy) / 120);
  return (
    <>
      <div style={{position: 'absolute', left: x - (h * sw) / 2, top: y - h * 0.045, width: h * sw, height: h * 0.09, opacity: 0.75 * (1 - ar), background: 'radial-gradient(closest-side, rgba(45,0,2,0.9), rgba(45,0,2,0.4) 55%, rgba(45,0,2,0))'}} />
      <Img src={staticFile(`real/${src}.png`)} style={{position: 'absolute', left: x, top: y + dy - h, height: h, maxWidth: 'none', transformOrigin: '50% 100%', transform: `translateX(-50%) rotate(${rot + gira}deg) scale(${1 + am}, ${1 - am})`, filter: 'contrast(1.05) saturate(1.08)'}} />
    </>
  );
};

/** Produto lançado do centro para fora por um estouro; fica boiando no lugar final. */
export const Voa: React.FC<{f: number; at: number; src: string; x: number; y: number; h: number; rot: number; ox?: number; oy: number}> = ({f, at, src, x, y, h, rot, ox = 540, oy}) => {
  if (f < at) return null;
  const p = pop(f, at, {damping: 14, stiffness: 150, mass: 0.8});
  const d = Math.sin((f + x) * 0.045) * 9;
  return <Img src={staticFile(`real/${src}.png`)} style={{position: 'absolute', left: lerp(ox, x, p), top: lerp(oy, y, p) + d, height: h, maxWidth: 'none', transform: `translate(-50%,-50%) scale(${lerp(0.2, 1, p)}) rotate(${rot * p + (1 - p) * rot * 6 + d * 0.25}deg)`, filter: 'contrast(1.05) saturate(1.08) drop-shadow(0 22px 16px rgba(50,0,2,0.38))'}} />;
};

/** Papel picado de inauguração, só nas batidas. */
export const Confete: React.FC<{f: number; at: number; y: number; n?: number; cores?: string[]; forca?: number}> = ({f, at, y, n = 46, cores = [C.yellow, C.white, C.cyan], forca = 1}) => {
  const t = (f - at) / 60;
  if (t < 0 || t > 1.7) return null;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {Array.from({length: n}).map((_, i) => {
        const a = i * 2.399;
        const v = (700 + ((i * 97) % 11) * 95) * forca;
        const d = (1 - Math.exp(-t * 3.4)) / 3.4;
        const px = 540 + Math.cos(a) * v * d * 2.1;
        const py = y + Math.sin(a) * v * d * 2.1 - 160 * d + 620 * t * t;
        const w = 16 + (i % 4) * 7;
        return <rect key={i} x={-w / 2} y={-w * 0.3} width={w} height={w * 0.6} rx={2} fill={cores[i % cores.length]} opacity={Math.min(1, (1.7 - t) * 3)} transform={`translate(${px} ${py}) rotate(${i * 40 + t * (300 + i * 13)}) scale(1 ${0.25 + Math.abs(Math.cos(t * 9 + i))})`} />;
      })}
    </svg>
  );
};

/** Entrada de cena por cima da anterior. */
export const Entrada: React.FC<{f: number; at: number; tipo: 'diagonal' | 'iris' | 'cima' | 'corte'; cor?: string; y?: number; dur?: number; children: React.ReactNode}> = ({f, at, tipo, cor = C.white, y = 900, dur = 13, children}) => {
  const p = prog(f, at, at + dur, EASE.inOut);
  if (tipo === 'corte' || p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (tipo === 'iris') {
    const r = p * 1250;
    return (
      <>
        <AbsoluteFill style={{background: cor, clipPath: `circle(${r + 90 * Math.sin(Math.PI * p) + 20 * p}px at 540px ${y}px)`}} />
        <AbsoluteFill style={{clipPath: `circle(${r}px at 540px ${y}px)`}}>{children}</AbsoluteFill>
      </>
    );
  }
  if (tipo === 'cima') {
    const t = lerp(-2060, 0, p);
    return (
      <AbsoluteFill style={{transform: `translateY(${t}px)`}}>
        {children}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1920, height: 60, background: cor}} />
      </AbsoluteFill>
    );
  }
  const x = lerp(1560, -480, p);
  return (
    <>
      <AbsoluteFill style={{background: cor, clipPath: `polygon(${x + 360}px 0, 1700px 0, 1700px 1920px, ${x - 60}px 1920px)`}} />
      <AbsoluteFill style={{clipPath: `polygon(${x + 420}px 0, 1700px 0, 1700px 1920px, ${x}px 1920px)`}}>{children}</AbsoluteFill>
    </>
  );
};
