import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {AR, C} from '../config';
import {EASE, clamp01, lerp, prog} from './motion';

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
  <Img src={staticFile('brand/logo3d.png')} style={{position: 'absolute', left: x - w / 2, top: y, width: w, opacity: op, transform: `scale(${sc})`, filter: 'drop-shadow(0 16px 26px rgba(0,0,0,.35))'}} />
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

/* ===================== v2 — objetos reais ===================== */
import {OAR} from '../config';
import {pop} from './motion';

type De = 'cima' | 'baixo' | 'esq' | 'dir' | 'zoom';
const DESL: Record<De, [number, number]> = {cima: [0, -900], baixo: [0, 900], esq: [-900, 0], dir: [900, 0], zoom: [0, 0]};

/**
 * Objeto fotográfico recortado. Centro em (cx, cy), altura h.
 * Entra com mola a partir de uma direção, flutua, tem paralaxe por profundidade (z)
 * e desfoque de profundidade opcional (primeiro plano / fundo).
 */
export const Obj: React.FC<{f: number; id: string; h: number; cx: number; cy: number; at: number; out?: number; de?: De; sai?: De; rot?: number; rot0?: number; z?: number; dof?: number; float?: number; sombra?: boolean; mola?: number; op?: number; escala?: number}> = ({f, id, h, cx, cy, at, out = 1e9, de = 'baixo', sai = 'zoom', rot = 0, rot0, z = 1, dof = 0, float = 1, sombra = false, mola = 150, op = 1, escala = 1}) => {
  if (f < at) return null;
  const p = pop(f, at, {damping: 14, stiffness: mola});
  const pl = clamp01(prog(f, at, at + 10));
  const q = prog(f, out, out + 12, EASE.in);
  if (q >= 1) return null;
  const w = OAR[id] * h;
  const [dx0, dy0] = DESL[de];
  const [dx1, dy1] = DESL[sai];
  const t = f - at;
  const fy = Math.sin(t / 34 + cx) * 9 * float;
  const fr = Math.sin(t / 47 + cy) * 1.8 * float;
  const par = Math.sin(f / 110) * 22 * (z - 1);
  const x = cx + dx0 * (1 - p) + dx1 * q + par;
  const y = cy + dy0 * (1 - p) + dy1 * q + fy;
  const r = (rot0 ?? rot + (de === 'esq' ? -25 : de === 'dir' ? 25 : -10)) * (1 - p) + rot * p + fr;
  const sc = (de === 'zoom' ? 0.3 + 0.7 * p : 1) * (sai === 'zoom' ? 1 + q * 0.6 : 1) * escala * (1 + t * 0.0004);
  const vel = Math.abs(1 - p) * 16 + q * 22;
  const bl = dof + (vel > 0.6 ? vel : 0);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op * pl * (1 - q), transform: `rotate(${r}deg) scale(${sc})`, filter: bl > 0.4 ? `blur(${bl}px)` : undefined}}>
      {sombra ? <div style={{position: 'absolute', left: '10%', right: '10%', bottom: -h * 0.03, height: h * 0.07, borderRadius: '50%', background: 'rgba(0,0,0,.42)', filter: `blur(${h * 0.03}px)`}} /> : null}
      <Img src={staticFile(`obj/${id}.png`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'drop-shadow(0 24px 30px rgba(0,0,0,.30))'}} />
    </div>
  );
};

/** Bola de Natal pendurada num cordão dourado: desce com mola, balança e reage a impactos. */
export const Pendente: React.FC<{f: number; id: string; h: number; x: number; len: number; at: number; imp?: number[]; out?: number; dof?: number; topo?: number}> = ({f, id, h, x, len, at, imp = [], out = 1e9, dof = 0, topo = -30}) => {
  if (f < at) return null;
  const q = prog(f, out, out + 12, EASE.in);
  if (q >= 1) return null;
  const d = pop(f, at, {damping: 8, stiffness: 85});
  const t = f - at;
  let ang = 16 * Math.exp(-t / 45) * Math.sin(t / 8) + 2.2 * Math.sin(f / 36 + x);
  for (const i of imp) if (f >= i) ang += 9 * Math.exp(-(f - i) / 28) * Math.sin((f - i) / 6);
  const L = len * d - q * len;
  const w = OAR[id] * h;
  return (
    <div style={{position: 'absolute', left: x, top: topo, width: 0, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0', filter: dof ? `blur(${dof}px)` : undefined, opacity: 1 - q}}>
      <div style={{position: 'absolute', left: -1.5, top: 0, width: 3, height: Math.max(0, L) + 12, background: 'linear-gradient(90deg,#8C6420,#F3D27A,#8C6420)'}} />
      <Img src={staticFile(`obj/${id}.png`)} style={{position: 'absolute', left: -w / 2, top: L, width: w, height: h, filter: 'drop-shadow(0 20px 24px rgba(0,0,0,.35))'}} />
    </div>
  );
};

/** Luzes do galho de pinheiro piscando (posições normalizadas na foto). */
const BULBOS: [number, number][] = [[0.09, 0.5], [0.225, 0.45], [0.235, 0.56], [0.285, 0.42], [0.327, 0.5], [0.43, 0.41], [0.517, 0.77], [0.484, 0.32], [0.576, 0.33], [0.62, 0.4], [0.673, 0.47], [0.78, 0.37], [0.855, 0.3], [0.885, 0.48], [0.37, 0.56]];
export const Luzes: React.FC<{f: number; w: number; h: number; seed?: string; forca?: number}> = ({f, w, h, seed = 'lz', forca = 1}) => (
  <>
    {BULBOS.map(([nx, ny], i) => {
      const fase = random(`${seed}${i}`) * 6.28;
      const b = 0.45 + 0.55 * Math.max(0, Math.sin(f / (9 + (i % 4) * 3) + fase));
      const sz = w * 0.05;
      return <div key={i} style={{position: 'absolute', left: nx * w - sz / 2, top: ny * h - sz / 2, width: sz, height: sz, borderRadius: '50%', mixBlendMode: 'screen', opacity: b * forca,
        background: 'radial-gradient(circle, rgba(255,246,200,1) 0%, rgba(255,205,90,.75) 25%, rgba(255,170,40,0) 70%)'}} />;
    })}
  </>
);

/** Galho de pinheiro com luzes acesas. */
export const Galho: React.FC<{f: number; w: number; cx: number; cy: number; at: number; de?: 'esq' | 'dir' | 'cima'; rot?: number; out?: number; dof?: number; espelho?: boolean}> = ({f, w, cx, cy, at, de = 'esq', rot = 0, out = 1e9, dof = 0, espelho = false}) => {
  if (f < at) return null;
  const p = prog(f, at, at + 22, EASE.out);
  const q = prog(f, out, out + 12, EASE.in);
  if (q >= 1) return null;
  const h = w / OAR.galho;
  const dx = de === 'esq' ? -1100 : de === 'dir' ? 1100 : 0;
  const dy = de === 'cima' ? -500 : 0;
  const bl = dof + (1 - p) * 14 + q * 16;
  return (
    <div style={{position: 'absolute', left: cx - w / 2 + dx * (1 - p), top: cy - h / 2 + dy * (1 - p) - q * 200, width: w, height: h, opacity: clamp01(p * 2) * (1 - q),
      transform: `rotate(${rot + Math.sin(f / 50) * 0.8}deg) scaleX(${espelho ? -1 : 1})`, filter: bl > 0.4 ? `blur(${bl}px)` : undefined}}>
      <Img src={staticFile('obj/galho.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'drop-shadow(0 16px 20px rgba(0,0,0,.35))'}} />
      <Luzes f={f} w={w} h={h} forca={clamp01(p * 1.5)} />
    </div>
  );
};

/** Fita de cetim dourada atravessando a tela — transição entre cenas. */
export const FitaWipe: React.FC<{f: number; at: number; dur?: number; inv?: boolean}> = ({f, at, dur = 18, inv = false}) => {
  const t = (f - at) / dur;
  if (t < 0 || t > 1) return null;
  const e = EASE.inOut(t);
  const vel = Math.sin(t * Math.PI);
  const h = 2900, w = OAR.fita * h;
  const x = lerp(-1500, 2300, e), y = lerp(2500, -1500, e);
  return (
    <div style={{position: 'absolute', left: (inv ? 1080 - x : x) - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${inv ? 25 : -25}deg) scaleX(${inv ? -1 : 1})`, filter: `blur(${vel * 10}px)`}}>
      <Img src={staticFile('obj/fita.png')} style={{width: '100%', height: '100%'}} />
    </div>
  );
};

/* ===================== v3 — briefing de revisão ===================== */

/** Fundo azul com gradiente radial mais claro atrás do produto (cx, cy). */
export const FundoAzul: React.FC<{cy?: number; cx?: number}> = ({cy = 1050, cx = 540}) => (
  <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 40% at ${(cx / 1080) * 100}% ${(cy / 1920) * 100}%, #2B4BB0 0%, #1A2F78 45%, ${C.navy} 75%, ${C.navyDeep} 100%)`}} />
);

/** Três camadas de partículas (fundo desfocado lento, meio, frente grande e rápida). */
export const Particulas: React.FC<{f: number; op?: number}> = ({f, op = 1}) => {
  const camada = (n: number, seed: string, sz: [number, number], vel: number, blur: number, o: number) =>
    Array.from({length: n}, (_, i) => {
      const r1 = random(`${seed}x${i}`), r2 = random(`${seed}y${i}`), r3 = random(`${seed}z${i}`);
      const d = sz[0] + r3 * (sz[1] - sz[0]);
      const y = ((r2 * 2200 + f * vel) % 2200) - 140;
      const x = r1 * 1080 + Math.sin(f / (50 + r2 * 40) + i) * 18 * vel;
      return <div key={seed + i} style={{position: 'absolute', left: x, top: y, width: d, height: d, borderRadius: '50%', background: '#FFFFFF', opacity: o * op, filter: blur ? `blur(${blur}px)` : undefined}} />;
    });
  return (
    <>
      {camada(46, 'pa', [2, 4], 0.7, 1.2, 0.35)}
      {camada(26, 'pb', [5, 8], 1.6, 0, 0.55)}
      {camada(7, 'pc', [16, 26], 3.4, 5, 0.3)}
    </>
  );
};

const SOMBRA_FRENTE = 'drop-shadow(0 12px 24px rgba(0,0,0,.35))';

/**
 * Objeto real v3: entra com mola, depois "vive" (rotação lenta em Y ~15°, flutuação,
 * sombra de contato que pulsa com a altura). `dof` = desfoque de profundidade (bordas 6 px).
 */
export const Peca: React.FC<{f: number; id: string; h: number; cx: number; cy: number; at: number; out?: number; de?: De; rot?: number; dof?: number; float?: number; chao?: boolean; mola?: number; op?: number; giro?: number; sai?: De}> = ({f, id, h, cx, cy, at, out = 1e9, de = 'baixo', rot = 0, dof = 0, float = 1, chao = false, mola = 150, op = 1, giro = 15, sai = 'zoom'}) => {
  if (f < at) return null;
  const p = pop(f, at, {damping: 15, stiffness: mola});
  const pl = clamp01(prog(f, at, at + 10));
  const q = prog(f, out, out + 14, EASE.in);
  if (q >= 1) return null;
  const w = OAR[id] * h;
  const [dx0, dy0] = DESL[de];
  const [dx1, dy1] = DESL[sai];
  const t = f - at;
  const fy = Math.sin(t / 38 + cx * 0.01) * 10 * float;
  const ry = Math.sin(t / 70 + cy * 0.01) * (giro / 2) * float;
  const fr = Math.sin(t / 52) * 1.2 * float;
  const x = cx + dx0 * (1 - p) + dx1 * q;
  const y = cy + dy0 * (1 - p) + dy1 * q + fy;
  const r = (rot + (de === 'esq' ? -20 : de === 'dir' ? 20 : -8)) * (1 - p) + rot * p + fr;
  const sc = (de === 'zoom' ? 0.3 + 0.7 * p : 1) * (sai === 'zoom' ? 1 + q * 0.5 : 1);
  const bl = dof + Math.abs(1 - p) * 14 + q * 18;
  const sombraK = 1 - (fy / (10 * Math.max(float, 0.01))) * 0.12; // sobe -> sombra menor/mais clara
  return (
    <>
      {chao ? (
        <div style={{position: 'absolute', left: cx - w * 0.42, width: w * 0.84, top: cy + h / 2 - h * 0.04, height: h * 0.08, borderRadius: '50%', background: 'rgba(0,0,0,.5)',
          filter: `blur(${18 + dof}px)`, opacity: pl * (1 - q) * op * (0.75 + 0.25 * sombraK), transform: `scaleX(${sombraK})`}} />
      ) : null}
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op * pl * (1 - q),
        transform: `perspective(1400px) rotateY(${ry}deg) rotate(${r}deg) scale(${sc})`, filter: bl > 0.4 ? `blur(${bl}px)` : undefined}}>
        <Img src={staticFile(`obj/${id}.png`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: SOMBRA_FRENTE}} />
      </div>
    </>
  );
};

/** Bola pendurada v3: escala (0,7 atrás com blur), balanço contido para a corda não sair da tela. */
export const Bola: React.FC<{f: number; id: string; h: number; x: number; len: number; at: number; imp?: number[]; out?: number; tras?: boolean; topo?: number}> = ({f, id, h, x, len, at, imp = [], out = 1e9, tras = false, topo = -20}) => {
  if (f < at) return null;
  const q = prog(f, out, out + 12, EASE.in);
  if (q >= 1) return null;
  const k = tras ? 0.7 : 1;
  const d = pop(f, at, {damping: 9, stiffness: 90});
  const t = f - at;
  let ang = 7 * Math.exp(-t / 45) * Math.sin(t / 9) + 1.6 * Math.sin(f / 40 + x);
  for (const i of imp) if (f >= i) ang += 5 * Math.exp(-(f - i) / 26) * Math.sin((f - i) / 6);
  const L = (len * d - q * len) * k;
  const hh = h * k, w = OAR[id] * hh;
  return (
    <div style={{position: 'absolute', left: x, top: topo, width: 0, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0', opacity: (1 - q) * (tras ? 0.7 : 1), filter: tras ? 'blur(3.5px)' : undefined}}>
      <div style={{position: 'absolute', left: -1.5, top: 0, width: 3, height: Math.max(0, L) + 12, background: 'linear-gradient(90deg,#8C6420,#F3D27A,#8C6420)'}} />
      <Img src={staticFile(`obj/${id}.png`)} style={{position: 'absolute', left: -w / 2, top: L, width: w, height: hh, filter: tras ? undefined : SOMBRA_FRENTE}} />
    </div>
  );
};

/** Palavra com blur direcional (horizontal) que zera em 0,25 s, ease (0.16,1,0.3,1). */
export const PalavraDir: React.FC<{f: number; at: number; out?: number; txt: string; size: number; cor: string; top: number; id: string}> = ({f, at, out = 1e9, txt, size, cor, top, id}) => {
  if (f < at) return null;
  const p = prog(f, at, at + 15, EASE.expo);
  const q = prog(f, out, out + 12, EASE.in);
  if (q >= 1) return null;
  const b = (1 - p) * 34 + q * 40;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', opacity: clamp01(p * 1.5) * (1 - q),
      transform: `translateX(${(1 - p) * -110 + q * 160}px) scaleY(${1 + q * 0.6})`, filter: b > 0.3 ? `url(#${id})` : undefined}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id={id} x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation={`${b} 0`} /></filter>
      </svg>
      <span style={{...TIPO, fontSize: size, color: cor, textShadow: '0 14px 34px rgba(0,0,0,.3)'}}>{txt}</span>
    </div>
  );
};

/** Pílula branca de unidade (texto azul-marinho #14246B), estica ao entrar. */
export const Pilula: React.FC<{f: number; at: number; txt: string; top: number; w: number; size?: number; out?: number}> = ({f, at, txt, top, w, size = 46, out = 1e9}) => {
  if (f < at - 2) return null;
  const p = prog(f, at, at + 16, EASE.expo);
  const q = prog(f, out, out + 10, EASE.in);
  const ww = lerp(110, w, p);
  return (
    <div style={{position: 'absolute', left: 540 - ww / 2, top, width: ww, height: size * 1.95, borderRadius: size, background: '#FFFFFF', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: clamp01(p * 2) * (1 - q), boxShadow: '0 12px 24px rgba(0,0,0,.35)', filter: q > 0 ? `blur(${q * 12}px)` : undefined}}>
      <span style={{...TIPO, fontSize: size, color: '#14246B', letterSpacing: '-0.015em', opacity: prog(f, at + 6, at + 16)}}>{txt}</span>
    </div>
  );
};

/** Confete dourado (burst de partículas) a partir de um ponto. */
export const Burst: React.FC<{f: number; f0: number; cx: number; cy: number; n?: number; seed: string}> = ({f, f0, cx, cy, n = 44, seed}) => {
  const t = f - f0;
  if (t < 0 || t > 70) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = -Math.PI / 2 + (random(`${seed}a${i}`) - 0.5) * Math.PI * 1.5;
        const v = 14 + random(`${seed}v${i}`) * 22;
        const x = cx + Math.cos(a) * v * t * 0.9;
        const y = cy + Math.sin(a) * v * t * 0.9 + 0.32 * t * t;
        const sz = 8 + random(`${seed}s${i}`) * 14;
        const cor = [C.gold, '#F6DA8A', C.yellow, '#FFFFFF'][i % 4];
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz * 0.55, background: cor, borderRadius: 2, opacity: 1 - t / 70, transform: `rotate(${t * (8 + i)}deg) rotateX(${t * 12}deg)`}} />;
      })}
    </>
  );
};

/**
 * Escudo "Promoção Especial de Natal da BIG+" redesenhado em vetor (nítido em qualquer tamanho),
 * fiel ao selo do post do cliente. Estrela e pinheiro são as fotos reais recortadas.
 */
export const EscudoNatal: React.FC<{w: number; f: number}> = ({w, f}) => {
  const h = w * 0.78;
  const brilho = 0.5 + 0.5 * Math.sin(f / 26);
  const SHIELD = 'M130,150 Q130,100 180,100 L820,100 Q870,100 870,150 L890,450 Q896,540 812,598 L560,724 Q500,754 440,724 L188,598 Q104,540 110,450 Z';
  const fonte = {fontFamily: 'Montserrat', fontWeight: 900} as const;
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      {/* pinheiros reais atrás do escudo */}
      <Img src={staticFile('obj/galho.png')} style={{position: 'absolute', width: w * 0.5, left: w * 0.6, top: h * 0.02, transform: 'rotate(-14deg)', filter: 'drop-shadow(0 8px 12px rgba(0,0,0,.35))'}} />
      <Img src={staticFile('obj/galho.png')} style={{position: 'absolute', width: w * 0.5, left: w * -0.1, top: h * 0.02, transform: 'scaleX(-1) rotate(-14deg)', filter: 'drop-shadow(0 8px 12px rgba(0,0,0,.35))'}} />
      <svg viewBox="0 0 1000 780" width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 12px 24px rgba(0,0,0,.45))'}}>
        <defs>
          <linearGradient id="ouro" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF3B8" />
            <stop offset="0.28" stopColor="#F2C14E" />
            <stop offset="0.55" stopColor="#B57C1C" />
            <stop offset="0.8" stopColor="#F7D57E" />
            <stop offset="1" stopColor="#9C6A12" />
          </linearGradient>
          <linearGradient id="ouroH" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#B07A1E" />
            <stop offset="0.5" stopColor="#FFE9A0" />
            <stop offset="1" stopColor="#B07A1E" />
          </linearGradient>
          <radialGradient id="azulEsc" cx="0.5" cy="0.35" r="0.75">
            <stop offset="0" stopColor="#2E57C8" />
            <stop offset="0.55" stopColor="#173A9A" />
            <stop offset="1" stopColor="#0B1A55" />
          </radialGradient>
          <linearGradient id="branco" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.6" stopColor="#F1F3F8" />
            <stop offset="1" stopColor="#C9CFDC" />
          </linearGradient>
          <linearGradient id="fita" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFE680" />
            <stop offset="0.5" stopColor="#FFC928" />
            <stop offset="1" stopColor="#D99A08" />
          </linearGradient>
          <path id="curvaFita" d="M230,680 Q500,728 770,680" />
          <clipPath id="clipEsc"><path d={SHIELD} /></clipPath>
        </defs>
        {/* borda dourada em bisel */}
        <path d={SHIELD} fill="url(#ouro)" stroke="#7A4E0A" strokeWidth="6" transform="translate(500 420) scale(1.07) translate(-500 -420)" />
        <path d={SHIELD} fill="url(#azulEsc)" stroke="url(#ouroH)" strokeWidth="10" />
        {/* reflexo suave no topo */}
        <g clipPath="url(#clipEsc)">
          <ellipse cx="500" cy="150" rx="420" ry="120" fill="#FFFFFF" opacity={0.08 + 0.04 * brilho} />
        </g>
        <text x="500" y="238" textAnchor="middle" style={{...fonte, fontSize: 82, letterSpacing: 1}} fill="url(#branco)" stroke="#0A1A55" strokeWidth="3" paintOrder="stroke">PROMOÇÃO</text>
        <text x="500" y="330" textAnchor="middle" style={{...fonte, fontSize: 92, letterSpacing: 0}} fill="url(#branco)" stroke="#0A1A55" strokeWidth="3" paintOrder="stroke">ESPECIAL DE</text>
        {/* NATAL extrudado */}
        {Array.from({length: 12}, (_, i) => (
          <text key={i} x="500" y={545 + i * 1.6} textAnchor="middle" style={{...fonte, fontSize: 232, letterSpacing: -6}} fill={i === 11 ? '#3A4566' : '#8E98B2'}>NATAL</text>
        ))}
        <text x="500" y="545" textAnchor="middle" style={{...fonte, fontSize: 232, letterSpacing: -6}} fill="url(#branco)">NATAL</text>
        {/* faixa "DA BIG+" com pontas dobradas */}
        <path d="M200,602 L95,618 L135,664 L95,714 L205,700 Z" fill="#C98A06" stroke="#8A5A00" strokeWidth="4" />
        <path d="M800,602 L905,618 L865,664 L905,714 L795,700 Z" fill="#C98A06" stroke="#8A5A00" strokeWidth="4" />
        <path d="M180,592 Q500,646 820,592 L820,698 Q500,752 180,698 Z" fill="url(#fita)" stroke="#9A6400" strokeWidth="5" />
        <text style={{...fonte, fontSize: 80, letterSpacing: 2}} fill="#13235A" textAnchor="middle"><textPath href="#curvaFita" startOffset="50%">DA BIG+</textPath></text>
      </svg>
      {/* estrela real no topo */}
      <Img src={staticFile('obj/estrela.png')} style={{position: 'absolute', width: w * 0.2, left: w * 0.4, top: -w * 0.085, filter: `drop-shadow(0 8px 14px rgba(0,0,0,.4)) brightness(${1 + 0.15 * brilho})`}} />
    </div>
  );
};
