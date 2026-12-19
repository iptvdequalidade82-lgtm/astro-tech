import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {TYPE} from '../config';
import {EASE, clamp01, lerp, prog} from '../lib/motion';

/* ======================================================================
 * Elementos de apoio (v3). Um por batida, sempre ligado à palavra.
 * Só luz, linha e tipografia: nada de objeto improvisado.
 * ==================================================================== */

const vida = (f: number, a: number, out: number, ent = 14, sai = 12) => {
  const p = prog(f, a, a + ent, EASE.snap);
  const o = prog(f, out, out + sai, EASE.in);
  return {p, o, on: p > 0 && o < 1};
};

/** Anel de relógio (HUD): 60 marcas que acendem em varredura + arcos girando. "Tá chegando a hora". */
export const AnelHUD: React.FC<{f: number; a: number; out: number; cx: number; cy: number; r: number; cor: string; acento: string; varre: [number, number]}> = ({f, a, out, cx, cy, r, cor, acento, varre}) => {
  const {p, o, on} = vida(f, a, out, 26, 14);
  if (!on) return null;
  const v = prog(f, varre[0], varre[1], EASE.inOut);
  const rot = (f - a) * 0.35;
  const C = 2 * Math.PI * r;
  const W = r * 2 + 120;
  return (
    <div style={{position: 'absolute', left: cx - W / 2, top: cy - W / 2, width: W, height: W, opacity: (1 - o) * Math.min(1, p * 1.4), transform: `scale(${lerp(0.82, 1, p) * lerp(1, 1.25, o)})`}}>
      <svg width={W} height={W} viewBox={`${-W / 2} ${-W / 2} ${W} ${W}`} style={{overflow: 'visible'}}>
        <circle r={r} fill="none" stroke={cor} strokeOpacity={0.35} strokeWidth={2} strokeDasharray={C} strokeDashoffset={C * (1 - p)} transform="rotate(-90)" />
        <circle r={r - 34} fill="none" stroke={cor} strokeOpacity={0.22} strokeWidth={1.5} strokeDasharray="2 10" />
        {new Array(60).fill(0).map((_, i) => {
          const ang = (i / 60) * 360;
          const longa = i % 5 === 0;
          const acesa = i / 60 < v;
          const ent = clamp01(p * 60 - i * 0.6);
          return (
            <line
              key={i}
              x1={0}
              y1={-r - 8}
              x2={0}
              y2={-r - 8 - (longa ? 30 : 14) * ent}
              stroke={acesa ? acento : cor}
              strokeOpacity={acesa ? 1 : 0.5}
              strokeWidth={longa ? 4 : 2}
              strokeLinecap="round"
              transform={`rotate(${ang})`}
              style={{filter: acesa ? `drop-shadow(0 0 6px ${acento})` : undefined}}
            />
          );
        })}
        <g transform={`rotate(${rot})`}>
          <circle r={r + 54} fill="none" stroke={cor} strokeOpacity={0.55} strokeWidth={3} strokeDasharray={`${C * 0.12} ${C * 0.38}`} strokeLinecap="round" />
        </g>
        <g transform={`rotate(${-rot * 1.6 + 40})`}>
          <circle r={r - 60} fill="none" stroke={acento} strokeOpacity={0.8} strokeWidth={3} strokeDasharray={`${C * 0.05} ${C * 0.95}`} strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
};

/** Selo com texto circular girando (textPath). */
export const Selo: React.FC<{f: number; a: number; out: number; cx: number; cy: number; r: number; txt: string; cor: string; fs?: number; vel?: number}> = ({f, a, out, cx, cy, r, txt, cor, fs = 34, vel = 0.4}) => {
  const {p, o, on} = vida(f, a, out, 22, 12);
  if (!on) return null;
  const id = `selo${a}`;
  const W = r * 2 + fs * 3;
  const giro = (f - a) * vel + lerp(-120, 0, p);
  return (
    <div style={{position: 'absolute', left: cx - W / 2, top: cy - W / 2, width: W, height: W, opacity: (1 - o) * p, transform: `scale(${lerp(0.7, 1, p) * lerp(1, 1.2, o)}) rotate(${giro}deg)`}}>
      <svg width={W} height={W} viewBox={`${-W / 2} ${-W / 2} ${W} ${W}`}>
        <defs>
          <path id={id} d={`M 0 ${-r} A ${r} ${r} 0 1 1 -0.01 ${-r} Z`} />
        </defs>
        <circle r={r + fs * 0.95} fill="none" stroke={cor} strokeOpacity={0.4} strokeWidth={2} />
        <circle r={r - fs * 0.6} fill="none" stroke={cor} strokeOpacity={0.4} strokeWidth={2} />
        <text style={{...TYPE.label, fontSize: fs, letterSpacing: fs * 0.22}} fill={cor}>
          <textPath href={`#${id}`} textLength={2 * Math.PI * r - fs * 0.4} lengthAdjust="spacing">
            {txt}
          </textPath>
        </text>
      </svg>
    </div>
  );
};

/** Leque de raios de luz girando atrás do herói. */
export const Raios: React.FC<{f: number; a: number; out: number; cx: number; cy: number; cor: string; n?: number; forca?: number}> = ({f, a, out, cx, cy, cor, n = 18, forca = 1}) => {
  const {p, o, on} = vida(f, a, out, 20, 14);
  if (!on) return null;
  const passo = 360 / n;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - 1400,
        top: cy - 1400,
        width: 2800,
        height: 2800,
        transform: `rotate(${(f - a) * 0.12}deg) scale(${lerp(0.6, 1, p)})`,
        opacity: forca * p * (1 - o),
        background: `repeating-conic-gradient(from 0deg, ${cor} 0deg, rgba(0,0,0,0) ${passo * 0.18}deg, rgba(0,0,0,0) ${passo * 0.82}deg, ${cor} ${passo}deg)`,
        maskImage: 'radial-gradient(circle at center, rgba(0,0,0,1) 4%, rgba(0,0,0,0.5) 22%, rgba(0,0,0,0) 44%)',
        WebkitMaskImage: 'radial-gradient(circle at center, rgba(0,0,0,1) 4%, rgba(0,0,0,0.5) 22%, rgba(0,0,0,0) 44%)',
        mixBlendMode: 'screen',
        filter: 'blur(3px)',
      }}
    />
  );
};

/** Linhas de velocidade horizontais. dir 1 = vão para a direita. */
export const Velocidade: React.FC<{f: number; a: number; out: number; dir?: 1 | -1; cor?: string; n?: number; y0?: number; y1?: number}> = ({f, a, out, dir = -1, cor = 'rgba(170,215,255,0.9)', n = 26, y0 = 420, y1 = 1500}) => {
  const {p, o, on} = vida(f, a, out, 6, 10);
  if (!on) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: p * (1 - o), mixBlendMode: 'screen'}}>
      {new Array(n).fill(0).map((_, i) => {
        const r = (k: string) => random(`vl${i}${k}`);
        const len = 220 + r('l') * 640;
        const th = 1.5 + r('t') * 4.5;
        const vel = 60 + r('v') * 70;
        const y = y0 + r('y') * (y1 - y0);
        const x0 = r('x') * 2400 - 600;
        let x = ((x0 + (f - a) * vel * dir) % 2400 + 2400) % 2400 - 700;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: len,
              height: th,
              borderRadius: th,
              background: `linear-gradient(${dir > 0 ? 90 : 270}deg, rgba(255,255,255,0), ${cor})`,
              opacity: 0.35 + r('o') * 0.65,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Faíscas elétricas: arcos em zigue-zague que mudam a cada 3 quadros. "elétrica". */
export const Faiscas: React.FC<{f: number; a: number; out: number; zonas: {x: number; y: number; w: number; h: number}[]; cor?: string}> = ({f, a, out, zonas, cor = '#7FD4FF'}) => {
  const {p, o, on} = vida(f, a, out, 4, 8);
  if (!on) return null;
  const q = Math.floor(f / 3);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: (1 - o) * p}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {zonas.map((z, zi) =>
          [0, 1].map((k) => {
            const r = (s: string) => random(`fa${zi}${k}${q}${s}`);
            if (r('on') < 0.25) return null;
            const ax = z.x + r('ax') * z.w;
            const ay = z.y + r('ay') * z.h;
            const ang = r('g') * Math.PI * 2;
            const L = 90 + r('L') * 170;
            const pts: string[] = [];
            const N = 7;
            for (let i = 0; i <= N; i++) {
              const t = i / N;
              const j = i === 0 || i === N ? 0 : (random(`fj${zi}${k}${q}${i}`) - 0.5) * 46;
              const x = ax + Math.cos(ang) * L * t - Math.sin(ang) * j;
              const y = ay + Math.sin(ang) * L * t + Math.cos(ang) * j;
              pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
            }
            const d = pts.join(' ');
            return (
              <g key={`${zi}-${k}`}>
                <polyline points={d} fill="none" stroke={cor} strokeWidth={9} strokeOpacity={0.35} strokeLinejoin="round" style={{filter: 'blur(6px)'}} />
                <polyline points={d} fill="none" stroke="#FFFFFF" strokeWidth={2.6} strokeLinejoin="round" />
              </g>
            );
          }),
        )}
      </svg>
    </AbsoluteFill>
  );
};

/** Grade de prancheta + cantoneiras de visor enquadrando o herói. "É muito fácil". */
export const Grade: React.FC<{f: number; a: number; out: number; cor: string; caixa: {x: number; y: number; w: number; h: number}; cantosAte?: number}> = ({f, a, out, cor, caixa, cantosAte = 1e9}) => {
  const {p, o, on} = vida(f, a, out, 24, 12);
  if (!on) return null;
  const linhas = [] as React.ReactNode[];
  for (let i = 0; i <= 10; i++) {
    const x = i * 108;
    const e = clamp01(p * 1.6 - Math.abs(i - 5) * 0.08);
    linhas.push(<div key={`v${i}`} style={{position: 'absolute', left: x, top: 960 - 960 * e, width: 1, height: 1920 * e, background: cor, opacity: i % 5 === 0 ? 0.22 : 0.1}} />);
  }
  for (let j = 0; j <= 18; j++) {
    const y = j * 108;
    const e = clamp01(p * 1.6 - Math.abs(j - 9) * 0.05);
    linhas.push(<div key={`h${j}`} style={{position: 'absolute', top: y, left: 540 - 540 * e, height: 1, width: 1080 * e, background: cor, opacity: j % 5 === 0 ? 0.22 : 0.1}} />);
  }
  // cantoneiras
  const snap = prog(f, a + 8, a + 22, EASE.snap);
  const folga = lerp(90, 0, snap);
  const L = 70;
  const can = (x: number, y: number, sx: number, sy: number, k: number) => (
    <div key={k} style={{position: 'absolute', left: x + sx * folga - (sx < 0 ? 0 : L), top: y + sy * folga - (sy < 0 ? 0 : L), width: L, height: L, borderColor: '#DE1011', borderStyle: 'solid', borderWidth: 0, [sy < 0 ? 'borderTopWidth' : 'borderBottomWidth']: 6, [sx < 0 ? 'borderLeftWidth' : 'borderRightWidth']: 6}} />
  );
  const {x, y, w, h} = caixa;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - o}}>
      {linhas}
      <div style={{opacity: snap * (1 - prog(f, cantosAte, cantosAte + 8, EASE.in))}}>
        {can(x, y, -1, -1, 1)}
        {can(x + w, y, 1, -1, 2)}
        {can(x, y + h, -1, 1, 3)}
        {can(x + w, y + h, 1, 1, 4)}
      </div>
    </AbsoluteFill>
  );
};

/** Onda de choque (anel que expande) no impacto de uma palavra/número. */
export const Onda: React.FC<{f: number; a: number; cx: number; cy: number; cor: string; r?: number; dur?: number}> = ({f, a, cx, cy, cor, r = 620, dur = 30}) => {
  const t = prog(f, a, a + dur, EASE.out);
  if (t <= 0 || t >= 1) return null;
  return (
    <>
      {[0, 1].map((k) => {
        const tt = clamp01(t * (1 + k * 0.35) - k * 0.12);
        const rr = r * tt;
        return <div key={k} style={{position: 'absolute', left: cx - rr, top: cy - rr, width: rr * 2, height: rr * 2, borderRadius: '50%', border: `${lerp(14, 1, tt) / (k + 1)}px solid ${cor}`, opacity: (1 - tt) * 0.9}} />;
      })}
    </>
  );
};

/** Fogos de luz: estouro radial de rastros com gravidade (luz, não confete). */
export const Fogos: React.FC<{f: number; a: number; cx: number; cy: number; cores: string[]; n?: number; raio?: number; seed: string}> = ({f, a, cx, cy, cores, n = 44, raio = 420, seed}) => {
  const t = (f - a) / 60;
  if (t <= 0 || t > 1.6) return null;
  const flashC = clamp01(1 - t * 6);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
      {flashC > 0 && <div style={{position: 'absolute', left: cx - 120, top: cy - 120, width: 240, height: 240, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.95), rgba(255,255,255,0) 70%)', opacity: flashC}} />}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {new Array(n).fill(0).map((_, i) => {
          const r = (k: string) => random(`fg${seed}${i}${k}`);
          const ang = (i / n) * Math.PI * 2 + (r('a') - 0.5) * 0.18;
          const v = raio * (0.65 + r('v') * 0.45);
          const e = 1 - Math.exp(-t * 4.2);
          const g = 260 * t * t;
          const x = cx + Math.cos(ang) * v * e;
          const y = cy + Math.sin(ang) * v * e + g;
          const tr = 0.09;
          const e2 = 1 - Math.exp(-Math.max(0, t - tr) * 4.2);
          const g2 = 260 * Math.max(0, t - tr) ** 2;
          const x2 = cx + Math.cos(ang) * v * e2;
          const y2 = cy + Math.sin(ang) * v * e2 + g2;
          const op = clamp01(1.5 - t * 1.1) * (r('tw') > 0.85 ? 0.5 + 0.5 * Math.sin(f * 1.3 + i) : 1);
          const cor = cores[i % cores.length];
          return (
            <g key={i} opacity={op}>
              <line x1={x2} y1={y2} x2={x} y2={y} stroke={cor} strokeWidth={7} strokeOpacity={0.35} strokeLinecap="round" style={{filter: 'blur(4px)'}} />
              <line x1={x2} y1={y2} x2={x} y2={y} stroke={cor} strokeWidth={3} strokeLinecap="round" />
              <circle cx={x} cy={y} r={3.2} fill="#FFFFFF" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Círculo de caneta desenhado em volta da data. "Anote na agenda". */
export const Marcador: React.FC<{f: number; a: number; out: number; cx: number; cy: number; rx: number; ry: number; cor: string}> = ({f, a, out, cx, cy, rx, ry, cor}) => {
  const p = prog(f, a, a + 28, EASE.inOut);
  const o = prog(f, out, out + 10, EASE.in);
  if (p <= 0 || o >= 1) return null;
  // elipse de mão: 1,12 volta com raio variando levemente
  const pts: string[] = [];
  const N = 90;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2 * 1.12 - 2.2;
    const k = 1 + 0.035 * Math.sin(t * 3 + 1) + (i / N) * 0.06;
    pts.push(`${(cx + Math.cos(t) * rx * k).toFixed(1)},${(cy + Math.sin(t) * ry * k + Math.sin(t * 2) * 6).toFixed(1)}`);
  }
  const d = 'M ' + pts.join(' L ');
  const len = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 1.2;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - o, pointerEvents: 'none'}}>
      <path d={d} fill="none" stroke={cor} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} style={{filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.25))'}} />
    </svg>
  );
};

/** Fitas diagonais com texto correndo (atrás do herói). "Participe". */
export const Fitas: React.FC<{f: number; a: number; out: number; itens: {y: number; ang: number; txt: string; fundo: string; cor: string; vel: number}[]}> = ({f, a, out, itens}) => {
  const {p, o, on} = vida(f, a, out, 12, 10);
  if (!on) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {itens.map((it, i) => {
        const e = prog(f, a + i * 3, a + 14 + i * 3, EASE.snap);
        const desl = ((f - a) * it.vel) % 2000;
        const rep = new Array(8).fill(it.txt).join('');
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: -400,
              width: 1880,
              top: it.y - 62,
              height: 124,
              background: it.fundo,
              transform: `rotate(${it.ang}deg) scaleX(${e})`,
              transformOrigin: i % 2 ? '100% 50%' : '0% 50%',
              boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
              overflow: 'hidden',
              opacity: 1 - o,
            }}
          >
            <div style={{position: 'absolute', top: 0, left: (it.vel > 0 ? -2000 : 0) + desl, whiteSpace: 'nowrap', ...TYPE.display, fontSize: 92, lineHeight: '124px', color: it.cor, letterSpacing: 2}}>
              {rep}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Letreiro: palavra gigante só em contorno, correndo atrás do herói. */
export const Letreiro: React.FC<{f: number; a: number; out: number; txt: string; y: number; fs: number; cor: string; vel: number}> = ({f, a, out, txt, y, fs, cor, vel}) => {
  const {p, o, on} = vida(f, a, out, 16, 12);
  if (!on) return null;
  const x = -((f - a) * vel) % 3000;
  return (
    <div style={{position: 'absolute', left: x - 200, top: y, whiteSpace: 'nowrap', ...TYPE.display, fontSize: fs, lineHeight: `${fs}px`, color: 'transparent', WebkitTextStroke: `3px ${cor}`, opacity: p * (1 - o), letterSpacing: 4}}>
      {`${txt} · ${txt} · ${txt} · ${txt}`}
    </div>
  );
};

/** Flare anamórfico: risco horizontal de luz que cruza a tela. */
export const Flare: React.FC<{f: number; a: number; y: number; dur?: number; cor?: string; dir?: 1 | -1}> = ({f, a, y, dur = 40, cor = 'rgba(120,200,255,1)', dir = 1}) => {
  const t = prog(f, a, a + dur, EASE.inOut);
  if (t <= 0 || t >= 1) return null;
  const x = dir > 0 ? lerp(-300, 1380, t) : lerp(1380, -300, t);
  const op = Math.sin(t * Math.PI);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: op}}>
      <div style={{position: 'absolute', left: -200, width: 1480, top: y - 3, height: 6, background: `linear-gradient(90deg, rgba(0,0,0,0), ${cor} ${((x + 200) / 1480) * 100}%, rgba(0,0,0,0))`, filter: 'blur(1.5px)'}} />
      <div style={{position: 'absolute', left: -200, width: 1480, top: y - 30, height: 60, background: `linear-gradient(90deg, rgba(0,0,0,0), ${cor} ${((x + 200) / 1480) * 100}%, rgba(0,0,0,0))`, filter: 'blur(22px)', opacity: 0.45}} />
      <div style={{position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(150,210,255,0.4) 25%, rgba(0,0,0,0) 65%)'}} />
    </AbsoluteFill>
  );
};

/** Brilho de 4 pontas (reflexo de estúdio). */
export const Estrela: React.FC<{f: number; a: number; x: number; y: number; s?: number; dur?: number}> = ({f, a, x, y, s = 120, dur = 26}) => {
  const t = (f - a) / dur;
  if (t <= 0 || t >= 1) return null;
  const k = Math.sin(t * Math.PI);
  const ray = (rot: number, len: number) => (
    <div style={{position: 'absolute', left: -len / 2, top: -2, width: len, height: 4, borderRadius: 4, background: 'linear-gradient(90deg, rgba(255,255,255,0), #FFFFFF, rgba(255,255,255,0))', transform: `rotate(${rot}deg)`}} />
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `scale(${k}) rotate(${t * 60}deg)`, mixBlendMode: 'screen'}}>
      <div style={{position: 'absolute', left: -s * 0.18, top: -s * 0.18, width: s * 0.36, height: s * 0.36, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.95), rgba(160,215,255,0) 70%)'}} />
      {ray(0, s)}
      {ray(90, s)}
      {ray(45, s * 0.45)}
      {ray(-45, s * 0.45)}
    </div>
  );
};
