import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {C, OAR} from './config';
import {EASE, clamp01, lerp, pop, prog} from './lib/motion';

type De = 'baixo' | 'cima' | 'esq' | 'dir' | 'zoom' | 'nada';

/**
 * Objeto fotográfico recortado. cx/cy = centro em px; h = altura.
 * Entra com mola (de um lado ou da câmera), flutua devagar, sai com chicote.
 * prof: 0 = plano do herói; >0 = primeiro plano (desfocado, maior); <0 = fundo (desfocado, escuro).
 */
export const Obj: React.FC<{
  id: string; cx: number; cy: number; h: number; a: number; b?: number; de?: De; sai?: De; rot?: number; giro?: number;
  prof?: number; flut?: number; sombra?: number; op?: number; amort?: number; src?: string; brilho?: number;
}> = ({id, cx, cy, h, a, b, de = 'baixo', sai = 'baixo', rot = 0, giro = 0, prof = 0, flut = 1, sombra = 0.45, op = 1, amort = 12, src, brilho = 1}) => {
  const f = useCurrentFrame();
  if (f < a - 1) return null;
  const w = h * (OAR[id] ?? 1);
  const p = pop(f, a, {damping: amort, stiffness: 150});
  const o = b === undefined ? 0 : prog(f, b, b + 14, EASE.in);
  if (o >= 1) return null;
  const off = (d: De, t: number) => {
    const k = 1 - t;
    if (d === 'baixo') return {x: 0, y: k * 1300, s: 1};
    if (d === 'cima') return {x: 0, y: -k * 1300, s: 1};
    if (d === 'esq') return {x: -k * 1100, y: 0, s: 1};
    if (d === 'dir') return {x: k * 1100, y: 0, s: 1};
    if (d === 'zoom') return {x: 0, y: 0, s: lerp(0.2, 1, t)};
    return {x: 0, y: 0, s: 1};
  };
  const e = off(de, p);
  const s2 = off(sai, 1 - o);
  const t = (f - a) / 60;
  const fx = Math.sin(t * 1.3 + cx * 0.01) * 8 * flut;
  const fy = Math.cos(t * 1.1 + cy * 0.01) * 12 * flut;
  const r = rot + Math.sin(t * 0.9 + cx) * 2.2 * flut + (1 - p) * giro;
  const vel = Math.abs(1 - p) * 30 + o * 30;
  const blur = Math.abs(prof) * 7 + (de === 'nada' ? 0 : Math.min(10, vel * 0.25));
  const dark = prof < 0 ? 1 + prof * 0.25 : 1;
  return (
    <div
      style={{
        position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, opacity: op * (de === 'zoom' ? Math.min(1, p * 2) : 1),
        transform: `translate(${e.x + s2.x + fx}px, ${e.y + s2.y + fy}px) scale(${e.s * s2.s}) rotate(${r}deg)`,
        filter: `${blur > 0.3 ? `blur(${blur.toFixed(1)}px) ` : ''}brightness(${dark * brilho}) drop-shadow(0 ${h * 0.06}px ${h * 0.07}px rgba(30,0,4,${sombra}))`,
      }}
    >
      <Img src={staticFile(src ?? `obj/${id}.png`)} style={{width: w, height: h}} />
    </div>
  );
};

/** Bola de Natal pendurada num fio: desce do topo e balança como pêndulo amortecido. */
export const Enfeite: React.FC<{id: string; x: number; fio: number; h: number; a: number; b?: number; amp?: number; prof?: number}> = ({id, x, fio, h, a, b, amp = 10, prof = 0}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const desce = pop(f, a, {damping: 9, stiffness: 90});
  const sobe = b === undefined ? 0 : prog(f, b, b + 18, EASE.in);
  const t = (f - a) / 60;
  const ang = amp * Math.exp(-t * 0.9) * Math.sin(t * 4.2) + Math.sin(t * 1.4 + x) * 2.2;
  const w = h * (OAR[id] ?? 0.78);
  const L = fio * desce - sobe * (fio + h + 100);
  const blur = Math.abs(prof) * 6;
  return (
    <div style={{position: 'absolute', left: x, top: -40, width: 0, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0', filter: blur > 0.2 ? `blur(${blur}px)` : undefined}}>
      <div style={{position: 'absolute', left: -1.5, top: 0, width: 3, height: Math.max(0, L + 40), background: 'linear-gradient(180deg, rgba(233,185,73,0.9), rgba(255,236,170,0.9))'}} />
      <Img src={staticFile(`obj/${id}.png`)} style={{position: 'absolute', left: -w / 2, top: L + 30, width: w, height: h, filter: 'drop-shadow(0 18px 22px rgba(30,0,4,0.45))'}} />
    </div>
  );
};

/** Brilho de 4 pontas. */
export const Brilho: React.FC<{x: number; y: number; a: number; s?: number; cor?: string}> = ({x, y, a, s = 70, cor = '#FFF3C4'}) => {
  const f = useCurrentFrame();
  const t = f - a;
  if (t < 0 || t > 34) return null;
  const k = Math.sin((t / 34) * Math.PI);
  return (
    <svg width={s} height={s} viewBox="-50 -50 100 100" style={{position: 'absolute', left: x - s / 2, top: y - s / 2, transform: `scale(${k}) rotate(${t * 3}deg)`, filter: `drop-shadow(0 0 ${s * 0.25}px ${cor})`}}>
      <path d="M0,-50 C4,-8 8,-4 50,0 C8,4 4,8 0,50 C-4,8 -8,4 -50,0 C-8,-4 -4,-8 0,-50Z" fill={cor} />
    </svg>
  );
};

/** Explosão de confete dourado e vermelho a partir de um ponto. */
export const Explosao: React.FC<{x: number; y: number; a: number; n?: number; forca?: number}> = ({x, y, a, n = 46, forca = 1}) => {
  const f = useCurrentFrame();
  const t = f - a;
  if (t < 0 || t > 110) return null;
  const cores = [C.gold, C.yellowHot, '#FFFFFF', C.redHot, C.gold];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: n}).map((_, i) => {
        const ang = random(`ang${i}${a}`) * Math.PI * 2;
        const v = (10 + random(`v${i}${a}`) * 22) * forca;
        const k = 1 - Math.exp(-t / 16);
        const px = x + Math.cos(ang) * v * 16 * k;
        const py = y + Math.sin(ang) * v * 14 * k - v * 6 * k + t * t * 0.045;
        const sz = 10 + random(`s${i}${a}`) * 16;
        const al = 1 - clamp01((t - 55) / 50);
        const rot = t * (6 + random(`r${i}`) * 10);
        const tipo = i % 3;
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: px, top: py, width: tipo === 0 ? sz * 0.5 : sz, height: tipo === 0 ? sz * 1.4 : sz * 0.6,
              background: cores[i % cores.length], borderRadius: tipo === 2 ? '50%' : 2, opacity: al,
              transform: `rotate(${rot}deg) scaleX(${Math.cos(t * 0.3 + i)})`, boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Luzes desfocadas (bokeh) e neve fina — profundidade constante. */
export const Bokeh: React.FC<{n?: number; cor?: string; op?: number}> = ({n = 16, cor = '255,214,120', op = 1}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: op}}>
      {Array.from({length: n}).map((_, i) => {
        const r = 40 + random(`br${i}`) * 110;
        const x = random(`bx${i}`) * 1180 - 50 + Math.sin(f / 90 + i) * 20;
        const y = ((random(`by${i}`) * 2200 - f * (0.25 + random(`bs${i}`) * 0.5)) % 2200 + 2200) % 2200 - 140;
        const a = 0.08 + random(`ba${i}`) * 0.16;
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, rgba(${cor},${a}) 0%, rgba(${cor},${a * 0.6}) 45%, rgba(${cor},0) 70%)`}} />;
      })}
    </AbsoluteFill>
  );
};

export const Neve: React.FC<{n?: number; op?: number}> = ({n = 60, op = 0.8}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: op}}>
      {Array.from({length: n}).map((_, i) => {
        const z = random(`nz${i}`);
        const s = 3 + z * 7;
        const vy = 0.8 + z * 2.2;
        const x = random(`nx${i}`) * 1080 + Math.sin(f / (40 + z * 30) + i) * 24 * z;
        const y = ((random(`ny${i}`) * 2000 + f * vy) % 2000) - 40;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: '#FFFFFF', opacity: 0.35 + z * 0.5, filter: z > 0.75 ? 'blur(2px)' : undefined}} />;
      })}
    </AbsoluteFill>
  );
};

/** Fundo de estúdio: radial da paleta + xadrez da cruz do logo deslizando, quase invisível. */
export const PALETAS = {
  vermelho: [C.redHot, C.red, C.wine],
  noite: ['#C4121C', '#7A0710', C.night],
  amarelo: [C.yellowHot, C.yellow, C.amber],
} as const;
export type Paleta = keyof typeof PALETAS;

export const Fundo: React.FC<{pal: Paleta; xadrez?: number}> = ({pal, xadrez = 0.05}) => {
  const f = useCurrentFrame();
  const [c0, c1, c2] = PALETAS[pal];
  const d = (f * 0.4) % 260;
  const claro = pal === 'amarelo';
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 95% 70% at 50% 44%, ${c0} 0%, ${c1} 48%, ${c2} 100%)`}}>
      <AbsoluteFill
        style={{
          backgroundImage: `conic-gradient(rgba(${claro ? '255,255,255' : '255,255,255'},${xadrez}) 25%, transparent 0 50%, rgba(255,255,255,${xadrez}) 0 75%, transparent 0)`,
          backgroundSize: '260px 260px', backgroundPosition: `${d}px ${-d}px`, transform: 'rotate(-6deg) scale(1.3)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 45%, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 85%)',
        }}
      />
    </AbsoluteFill>
  );
};

/** Raios de luz girando atrás do herói. */
export const Raios: React.FC<{x: number; y: number; a: number; b?: number; cor?: string; op?: number; r?: number}> = ({x, y, a, b, cor = '255,228,140', op = 0.5, r = 1300}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const k = prog(f, a, a + 24) * (1 - (b === undefined ? 0 : prog(f, b, b + 14)));
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', opacity: op * k,
        background: `repeating-conic-gradient(from ${f * 0.35}deg, rgba(${cor},0.55) 0deg 7deg, rgba(${cor},0) 7deg 20deg)`,
        WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.6) 30%, rgba(0,0,0,0) 62%)',
        transform: `scale(${lerp(0.6, 1, k)})`,
      }}
    />
  );
};
