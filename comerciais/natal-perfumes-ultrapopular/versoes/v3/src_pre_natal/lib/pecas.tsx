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

export const Logo: React.FC<{w: number; x?: number; y: number; op?: number; sc?: number}> = ({w, x = 540, y, op = 1, sc = 1}) => (
  <Img src={LOGO} style={{position: 'absolute', width: w, left: x - w / 2, top: y, opacity: op, transform: `scale(${sc})`, filter: 'drop-shadow(0 6px 14px rgba(60,0,6,.45))'}} />
);

/* Texto extrudado (3D chapado). */
