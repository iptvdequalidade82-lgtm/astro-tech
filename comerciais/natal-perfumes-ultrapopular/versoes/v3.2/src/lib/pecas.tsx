import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {AR, C, KIT} from '../config';

const img = (id: string) => staticFile(`prod/${id}.jpg`);
const LOGO = staticFile('logo.png');
/* ───────────────────────── Caixa 3D (foto real na frente) ───────────────────────── */
export const Box3D: React.FC<{id: string; h: number; ry?: number; rx?: number; sweep?: number}> = ({id, h, ry = -18, rx = -4, sweep = -1}) => {
  const w = h * AR[id];
  const d = Math.min(w, h) * 0.32;
  const src = img(id);
  const face: React.CSSProperties = {position: 'absolute', overflow: 'hidden', backfaceVisibility: 'hidden'};
  const fill: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', display: 'block'};
  const sp = sweep * 140 - 20;
  return (
    <div style={{width: w, height: h, position: 'relative', transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg)`}}>
      {/* lateral direita */}
      <div style={{...face, top: 0, left: (w - d) / 2, width: d, height: h, transform: `rotateY(90deg) translateZ(${w / 2}px)`}}>
        <Img src={src} style={{...fill, objectPosition: 'right center', transform: 'scaleX(-1)'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(0,0,0,.28), rgba(0,0,0,.62))'}} />
      </div>
      {/* lateral esquerda */}
      <div style={{...face, top: 0, left: (w - d) / 2, width: d, height: h, transform: `rotateY(-90deg) translateZ(${w / 2}px)`}}>
        <Img src={src} style={{...fill, objectPosition: 'left center', transform: 'scaleX(-1)'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(0,0,0,.6), rgba(0,0,0,.3))'}} />
      </div>
      {/* topo */}
      <div style={{...face, left: 0, top: (h - d) / 2, width: w, height: d, transform: `rotateX(90deg) translateZ(${h / 2}px)`}}>
        <Img src={src} style={{...fill, objectPosition: 'center top'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,.22), rgba(0,0,0,.12))'}} />
      </div>
      {/* frente */}
      <div style={{...face, inset: 0, transform: `translateZ(${d / 2}px)`, borderRadius: 3}}>
        <Img src={src} style={fill} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${sp}%, rgba(255,255,255,.42) ${sp + 12}%, rgba(255,255,255,0) ${sp + 24}%)`}} />
        <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.16), inset -18px 0 40px rgba(0,0,0,.16), inset 0 -30px 50px rgba(0,0,0,.14)'}} />
      </div>
    </div>
  );
};

/** Caixa posicionada pela base (x centro, y base), com sombra no chão. */
export const Produto: React.FC<{id: string; h: number; x: number; y: number; ry?: number; rz?: number; sweep?: number; op?: number; sombra?: number; reflexo?: number}> = ({id, h, x, y, ry, rz = 0, sweep, op = 1, sombra = 1, reflexo = 0}) => {
  const w = h * AR[id];
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, opacity: op}}>
      <div style={{position: 'absolute', left: -w * 0.25, width: w * 1.5, top: h - h * 0.05, height: h * 0.12, background: 'radial-gradient(ellipse at center, rgba(0,0,0,.55), rgba(0,0,0,0) 70%)', opacity: sombra}} />
      {reflexo > 0 ? (
        <div style={{position: 'absolute', left: 0, top: h, width: w, height: h * 0.3, overflow: 'hidden', opacity: reflexo,
          maskImage: 'linear-gradient(180deg, rgba(0,0,0,1), rgba(0,0,0,0))', WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,1), rgba(0,0,0,0))'}}>
          <Img src={img(id)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transform: 'scaleY(-1)'}} />
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, perspective: 1600, transform: `rotate(${rz}deg)`, transformOrigin: '50% 100%'}}>
        <Box3D id={id} h={h} ry={ry} sweep={sweep} />
      </div>
    </div>
  );
};

/* Packshot oficial (caixa + frasco) recortado, com sombra, reflexo e brilho que passa. */
export const Kit: React.FC<{id: string; h: number; x: number; y: number; ry?: number; rz?: number; sweep?: number; op?: number; sc?: number; reflexo?: number; sombra?: number}> = ({id, h, x, y, ry = 0, rz = 0, sweep = -1, op = 1, sc = 1, reflexo = 0, sombra = 1}) => {
  const w = h * KIT[id];
  const src = staticFile(`kit/${id}.png`);
  const sp = sweep * 140 - 20;
  const msk: React.CSSProperties = {maskImage: `url(${src})`, WebkitMaskImage: `url(${src})`, maskSize: '100% 100%', WebkitMaskSize: '100% 100%'};
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, opacity: op, transform: `scale(${sc}) rotate(${rz}deg)`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', left: -w * 0.12, width: w * 1.24, top: h - h * 0.06, height: h * 0.12, background: 'radial-gradient(ellipse at center, rgba(0,0,0,.55), rgba(0,0,0,0) 70%)', opacity: sombra}} />
      {reflexo > 0 ? (
        <div style={{position: 'absolute', left: 0, top: h, width: w, height: h * 0.3, overflow: 'hidden', opacity: reflexo,
          maskImage: 'linear-gradient(180deg, rgba(0,0,0,1), rgba(0,0,0,0))', WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,1), rgba(0,0,0,0))'}}>
          <Img src={src} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `perspective(1600px) rotateY(${ry}deg) scaleY(-1)`}} />
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, transform: `perspective(1600px) rotateY(${ry}deg)`}}>
        <Img src={src} style={{width: '100%', height: '100%', display: 'block', filter: 'drop-shadow(0 10px 18px rgba(40,0,4,.35))'}} />
        <div style={{position: 'absolute', inset: 0, ...msk, background: `linear-gradient(115deg, rgba(255,255,255,0) ${sp}%, rgba(255,255,255,.5) ${sp + 10}%, rgba(255,255,255,0) ${sp + 20}%)`}} />
      </div>
    </div>
  );
};

/** Usa o packshot oficial quando existe; senão a caixa 3D da foto do cliente. */
export const Item: React.FC<{id: string; h: number; x: number; y: number; ry?: number; rz?: number; sweep?: number; op?: number; sombra?: number; sc?: number; reflexo?: number}> = (p) =>
  KIT[p.id] ? <Kit {...p} ry={(p.ry ?? 0) * 0.35} /> : (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${p.sc ?? 1})`, transformOrigin: `${p.x}px ${p.y}px`}}>
      <Produto {...p} />
    </div>
  );

/* Brilho dourado caindo (camada global, bem sutil). */
export const Faiscas: React.FC<{f: number; f0: number; cx: number; cy: number; n?: number; forca?: number; seed?: string}> = ({f, f0, cx, cy, n = 46, forca = 1, seed = 'p'}) => {
  const t = f - f0;
  if (t < 0 || t > 80) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const ang = random(`${seed}a${i}`) * Math.PI * 2;
        const v = (6 + random(`${seed}v${i}`) * 16) * forca;
        const life = 40 + random(`${seed}l${i}`) * 38;
        if (t > life) return null;
        const k = 1 - Math.exp(-t / 14);
        const x = cx + Math.cos(ang) * v * 14 * k;
        const y = cy + Math.sin(ang) * v * 14 * k + 0.05 * t * t;
        const a = 1 - t / life;
        const sz = 6 + random(`${seed}s${i}`) * 12;
        const estrela = i % 3 === 0;
        return estrela ? (
          <div key={i} style={{position: 'absolute', left: x - sz, top: y - sz, width: sz * 2, height: sz * 2, opacity: a,
            background: `radial-gradient(circle, #FFF6D8 0%, ${C.goldLight} 18%, rgba(255,200,90,0) 60%)`,
            clipPath: 'polygon(50% 0, 58% 42%, 100% 50%, 58% 58%, 50% 100%, 42% 58%, 0 50%, 42% 42%)', transform: `rotate(${t * 4}deg)`}} />
        ) : (
          <div key={i} style={{position: 'absolute', left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, borderRadius: '50%', opacity: a,
            background: `radial-gradient(circle, #FFF8E0 0%, ${C.gold} 45%, rgba(233,185,73,0) 75%)`}} />
        );
      })}
    </>
  );
};

/* Gorro de Papai Noel em vetor (veludo vermelho + pelúcia branca), ponta caída para a direita. */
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

/** Logo com gorro opcional sobre a cruz. Logo 1246×556; topo da cruz em (170, 92). */
export const Logo: React.FC<{w: number; x?: number; y: number; op?: number; sc?: number; gorro?: number; balanco?: number}> = ({w, x = 540, y, op = 1, sc = 1, gorro = 0, balanco = 0}) => {
  const k = w / 1246;
  const gw = 430 * k;
  return (
    <div style={{position: 'absolute', width: w, height: 556 * k, left: x - w / 2, top: y, opacity: op, transform: `scale(${sc})`}}>
      <Img src={LOGO} style={{position: 'absolute', inset: 0, width: w, filter: 'drop-shadow(0 6px 14px rgba(60,0,6,.45))'}} />
      {gorro > 0 ? (
        <div style={{position: 'absolute', left: 170 * k - gw / 2, top: 104 * k - gw * 0.86 + gw * 0.22 - (1 - gorro) * 220 * k, width: gw, opacity: Math.min(1, gorro * 1.5),
          transform: `rotate(-14deg)`, transformOrigin: '50% 90%', filter: 'drop-shadow(0 8px 10px rgba(40,0,4,.4))'}}>
          <Gorro w={gw} balanco={balanco} />
        </div>
      ) : null}
    </div>
  );
};

/* Neve caindo (camada global, discreta). */
export const Neve: React.FC<{f: number; n?: number; op?: number}> = ({f, n = 70, op = 0.8}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const r1 = random(`nv${i}`), r2 = random(`nw${i}`), r3 = random(`nz${i}`);
      const prof = 0.35 + r3 * 0.65; // profundidade: perto = maior e mais rápido
      const sz = 4 + prof * 12;
      const v = 1.2 + prof * 2.6;
      const y = ((r2 * 2100 + f * v) % 2100) - 90;
      const x = r1 * 1080 + Math.sin(f / (40 + r2 * 30) + i) * 26 * prof;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', background: '#FFFFFF',
        opacity: op * (0.35 + prof * 0.6), filter: prof < 0.6 ? 'blur(1.5px)' : undefined, boxShadow: '0 0 6px rgba(255,255,255,.6)'}} />;
    })}
  </>
);

/* Bola de Natal pendurada, balançando. x = ponto de fixação no topo, comp = comprimento do fio. */
export const Bola: React.FC<{f: number; at: number; x: number; comp: number; r: number; cor: 'ouro' | 'vermelha' | 'branca'; fase?: number}> = ({f, at, x, comp, r, cor, fase = 0}) => {
  if (f < at) return null;
  const t = f - at;
  const desce = Math.min(1, t / 26);
  const e = 1 - Math.pow(1 - desce, 3);
  const ang = Math.sin(t / 34 + fase) * 6 * (0.6 + 0.4 * Math.exp(-t / 90)) + (1 - e) * 18;
  const G = {ouro: ['#FFF3C4', '#E9B949', '#8A5A12'], vermelha: ['#FF8A8F', '#E3172A', '#6E040C'], branca: ['#FFFFFF', '#E9E4DF', '#A8A09A']}[cor];
  const L = comp * e;
  return (
    <div style={{position: 'absolute', left: x, top: -10, width: 0, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0'}}>
      <div style={{position: 'absolute', left: -1.5, top: 0, width: 3, height: L, background: 'linear-gradient(180deg, rgba(233,185,73,.4), #E9B949)'}} />
      <div style={{position: 'absolute', left: -r * 0.28, top: L - 2, width: r * 0.56, height: r * 0.32, borderRadius: 4, background: 'linear-gradient(90deg,#8A5A12,#FFE6A3,#8A5A12)'}} />
      <div style={{position: 'absolute', left: -r, top: L + r * 0.22, width: r * 2, height: r * 2, borderRadius: '50%',
        background: `radial-gradient(circle at 34% 30%, ${G[0]} 0%, ${G[1]} 38%, ${G[2]} 100%)`, boxShadow: '0 14px 26px rgba(30,0,4,.45)'}}>
        <div style={{position: 'absolute', left: '22%', top: '14%', width: '26%', height: '16%', borderRadius: '50%', background: 'rgba(255,255,255,.75)', filter: 'blur(2px)', transform: 'rotate(-30deg)'}} />
      </div>
    </div>
  );
};

/* Texto extrudado (3D chapado). */
