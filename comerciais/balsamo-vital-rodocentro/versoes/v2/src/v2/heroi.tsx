import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {FRASCO_AR} from '../config';
import {EASE, clamp01, lerp, prog, tw} from '../lib/motion';
import {ATO, BEN, CARTELA, MERGULHO, atoEm, q} from './tempo';

/* ------------------------------------------------------------------ poses do frasco */
export type Pose = {x: number; base: number; h: number; rot: number};
const P = (x: number, base: number, h: number, rot: number): Pose => ({x, base, h, rot});
const ROT_BEN = [-7, 6, -6, 7, -5];
const POSES: [number, Pose, number?][] = [
  [0, P(540, 1225, 780, -4)],
  [q('dores'), P(540, 1225, 800, 3)],
  [q('isso'), P(540, 1225, 810, -2), 40],
  [q('acumulo'), P(540, 1228, 820, 2), 60],
  [ATO.luz, P(540, 1235, 840, 0), 30],
  ...BEN.map((b, i): [number, Pose, number] => [b - 4, P(540, 1235, 840, ROT_BEN[i]), 18]),
  [MERGULHO.a, P(540, 1235, 840, 0), 24],
  [q('com'), P(540, 1200, 700, 0), 1],
  [q('essa'), P(540, 1235, 840, 0), 30],
  [ATO.creme, P(540, 1225, 800, -3), 26],
  [q('menos'), P(540, 1225, 800, 3), 26],
  [q('qualidade'), P(540, 1225, 800, 0), 26],
  [ATO.marca, P(540, 1230, 780, 0), 30],
  [CARTELA, P(540, 1150, 640, 0), 36],
];

export const poseEm = (f: number): Pose => {
  let pose = POSES[0][1];
  for (let i = 1; i < POSES.length; i++) {
    const [k, alvo, dur = 26] = POSES[i];
    if (f < k) break;
    const t = prog(f, k, k + dur, EASE.inOut);
    pose = {x: lerp(pose.x, alvo.x, t), base: lerp(pose.base, alvo.base, t), h: lerp(pose.h, alvo.h, t), rot: lerp(pose.rot, alvo.rot, t)};
  }
  return pose;
};

/** Momentos em que a faixa de luz de estúdio varre o frasco. */
const VARRE = [ATO.luz + 30, ...BEN.map((b) => b + 6), q('graviola'), q('essa'), q('mais'), q('balsamo2'), CARTELA + 20];
/** Batidas que dão um "tranco" no frasco. */
export const TRANCOS = [q('pesado'), q('dores'), q('inflamacao'), q('toxinas'), q('balsamo'), q('vital'), ...BEN, q('poderosa'), q('novo'), q('novo2'), q('rodocentro')];

/** Luz do ato: brilho, saturação, cor e força do rim light. */
const luzDoAto = (f: number) => {
  const acende = prog(f, ATO.luz - 2, ATO.luz + 26, EASE.out);
  const a = atoEm(f);
  if (a === 'dor') return {brilho: 0.3, sat: 0.55, rim: '190,225,255', rimOp: 0.95};
  const pico = clamp01(1 - Math.abs(f - (ATO.luz + 6)) / 22) * 0.3;
  if (a === 'luz') return {brilho: lerp(0.3, 1.03, acende) + pico, sat: lerp(0.55, 1.05, acende), rim: '255,226,160', rimOp: 0.6};
  if (a === 'creme') return {brilho: 1.04, sat: 1.05, rim: '255,255,255', rimOp: 0.45};
  return {brilho: 1.04, sat: 1.05, rim: '255,190,120', rimOp: 0.6};
};

/**
 * Frasco real (recorte da ficha do fornecedor). Contraluz no ato da dor, estúdio depois.
 * Sombra de contato, reflexo no piso, rim light por máscara, faixa de luz e varredura (scan).
 */
export const Heroi: React.FC<{scan?: number}> = ({scan = -1}) => {
  const f = useCurrentFrame();
  const ps = poseEm(f);
  // vida: balanço, respiração e "giro" (compressão horizontal sugerindo rotação)
  let rot = ps.rot + Math.sin(f / 52) * 1.1;
  let bob = Math.sin(f / 41) * 5;
  let giro = Math.sin(f / 95) * 0.5;
  let tranco = 0;
  TRANCOS.forEach((t, i) => {
    const d = f - t;
    if (d >= 0 && d < 40) {
      const k = Math.exp(-d / 8);
      tranco += k * Math.sin(d * 0.55) * (i % 2 ? 1 : -1);
    }
  });
  rot += tranco * 2.2;
  // giro completo no "NOVO" (a garrafa vira de frente de novo)
  const g = prog(f, q('novo') - 6, q('novo') + 18, EASE.inOut);
  const vira = g > 0 && g < 1 ? Math.abs(Math.cos(g * Math.PI)) : 1;
  const L = luzDoAto(f);
  const flashGiro = g > 0 && g < 1 ? Math.sin(g * Math.PI) * 0.5 : 0;
  const h = ps.h;
  const w = h * FRASCO_AR;
  const sx = (1 - Math.abs(giro) * 0.05) * Math.max(0.04, vira);
  const src = staticFile('prod/frasco.png');
  const mask: React.CSSProperties = {WebkitMaskImage: `url(${src})`, WebkitMaskSize: '100% 100%', maskImage: `url(${src})`, maskSize: '100% 100%'};
  // faixa de luz
  let banda = -2;
  VARRE.forEach((v) => {
    if (f >= v && f <= v + 40) banda = tw(f, v, v + 40, -0.3, 1.3, EASE.soft);
  });
  const bp = -40 + banda * 180;
  const ato = atoEm(f);
  const escuro = ato === 'dor';
  const top = ps.base - h + bob;
  return (
    <div style={{position: 'absolute', left: ps.x - w / 2, top, width: w, height: h}}>
      {/* sombra de contato */}
      <div style={{position: 'absolute', left: -w * 0.35, width: w * 1.7, top: h - h * 0.04 - bob, height: h * 0.08, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(0,0,0,${escuro ? 0.8 : ato === 'creme' ? 0.42 : 0.6}) 0%, rgba(0,0,0,0) 100%)`, filter: 'blur(5px)'}} />
      {/* reflexo no piso */}
      <div style={{position: 'absolute', left: 0, top: h - 2 - bob * 2, width: w, height: h * 0.5, overflow: 'hidden', opacity: escuro ? 0.14 : ato === 'creme' ? 0.2 : 0.26, transform: `rotate(${-rot * 0.3}deg) scaleX(${sx})`, WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.6), rgba(0,0,0,0) 75%)', maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.6), rgba(0,0,0,0) 75%)'}}>
        <Img src={src} style={{width: w, height: h, transform: 'scaleY(-1)', filter: `blur(3px) brightness(${L.brilho})`}} />
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${rot}deg) scaleX(${sx})`, transformOrigin: '50% 96%'}}>
        <div style={{position: 'absolute', inset: 0, filter: `brightness(${L.brilho + flashGiro}) saturate(${L.sat}) drop-shadow(0 24px 34px rgba(0,0,0,${escuro ? 0.6 : 0.4}))`}}>
          <Img src={src} style={{position: 'absolute', inset: 0, width: w, height: h}} />
        </div>
        {/* rim light (contraluz forte na dor, quente no estúdio) */}
        <div style={{position: 'absolute', inset: 0, ...mask, mixBlendMode: 'screen', opacity: L.rimOp, background: `linear-gradient(90deg, rgba(${L.rim},0.85) 0%, rgba(${L.rim},0.25) 5%, rgba(255,255,255,0) 13%, rgba(255,255,255,0) ${84 + giro * 6}%, rgba(${L.rim},0.3) 94%, rgba(${L.rim},0.9) 100%)`}} />
        {escuro && <div style={{position: 'absolute', inset: 0, ...mask, mixBlendMode: 'screen', opacity: 0.5, background: `linear-gradient(180deg, rgba(${L.rim},0.5) 0%, rgba(${L.rim},0) 9%)`}} />}
        {/* faixa de luz de estúdio */}
        {banda > -0.5 && banda < 1.5 && (
          <div style={{position: 'absolute', inset: 0, ...mask, mixBlendMode: 'screen', background: `linear-gradient(105deg, rgba(255,255,255,0) ${bp}%, rgba(255,244,214,0.6) ${bp + 8}%, rgba(255,255,255,0) ${bp + 16}%)`}} />
        )}
        {/* varredura (limpeza do fígado) */}
        {scan >= 0 && scan <= 1 && (
          <div style={{position: 'absolute', inset: 0, ...mask, mixBlendMode: 'screen', background: `linear-gradient(180deg, rgba(255,255,255,0) ${scan * 100 - 7}%, rgba(255,220,150,0.75) ${scan * 100}%, rgba(255,255,255,0) ${scan * 100 + 2}%)`}} />
        )}
      </div>
    </div>
  );
};

/** Ponto do rótulo (título) e da ilustração, em px do quadro, para os mergulhos de câmera. */
export const pontoRotulo = (f: number, onde: 'titulo' | 'ervas') => {
  const ps = poseEm(f);
  const k = onde === 'titulo' ? 0.49 : 0.6;
  return {x: ps.x, y: ps.base - ps.h * (1 - k)};
};
