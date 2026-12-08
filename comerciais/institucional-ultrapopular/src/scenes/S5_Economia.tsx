import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, s, T} from '../config';
import {EASE, lerp, prog} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {RedStage} from '../components/Decor';
import {IMG} from '../produtos';

/**
 * CENA 05 — "Quem comparou, economizou!"
 * Cortina vermelha desce. Cofrinho no centro; três moedas caem de cutelo, girando, e somem na fenda —
 * a cada uma o cofrinho afunda de leve e um brilho estala.
 */
const PW = 800;
const PH = (PW * IMG.cofrinho.h) / IMG.cofrinho.w;
const BOTTOM = 1420;
const SLOT = {x: 540 - PW / 2 + 0.455 * PW, y: BOTTOM - PH + 0.085 * PH};

const Coin: React.FC<{f: number; land: number}> = ({f, land}) => {
  const t0 = land - 22;
  const p = prog(f, t0, land, EASE.in);
  if (f < t0 || f > land + 2) return null;
  const y = lerp(-180, SLOT.y + 30, p);
  const spin = Math.abs(Math.cos((f - t0) * 0.42));
  return (
    <div style={{position: 'absolute', left: SLOT.x - 60, top: y - 60, width: 120, height: 120, transform: `scaleX(${Math.max(0.14, spin)}) rotate(${(1 - p) * 30}deg)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFF3B0 0%, #F7C948 35%, #D99A16 75%, #A86E0A 100%)', boxShadow: 'inset 0 0 0 7px #C08512, inset 0 0 0 12px #F5CF5B, 0 10px 18px rgba(40,0,4,0.4)'}} />
    </div>
  );
};

const Sparkle: React.FC<{f: number; at: number; dx: number; dy: number; sz: number}> = ({f, at, dx, dy, sz}) => {
  const p = prog(f, at, at + 18, EASE.out);
  if (p <= 0 || p >= 1) return null;
  const sc = Math.sin(p * Math.PI);
  return (
    <svg width={sz} height={sz} viewBox="-10 -10 20 20" style={{position: 'absolute', left: SLOT.x + dx - sz / 2, top: SLOT.y + dy - sz / 2, transform: `scale(${sc}) rotate(${p * 40}deg)`}}>
      <path d="M0 -10 L2.2 -2.2 L10 0 L2.2 2.2 L0 10 L-2.2 2.2 L-10 0 L-2.2 -2.2 Z" fill={C.yellowHot} />
    </svg>
  );
};

export const S5_Economia: React.FC<{a: number; out: number}> = ({a, out}) => {
  const f = useCurrentFrame();
  const sh = prog(f, a, a + 16, EASE.inOut);
  const lands = [s(T.comparou) + 6, s(T.economizou) + 2, s(T.economizou) + 18];
  const squash = lands.reduce((acc, l) => acc + (f >= l ? 0.05 * Math.exp(-(f - l) / 5) * Math.cos((f - l) * 0.5) : 0), 0);
  const bob = Math.sin(f / 20) * 6;
  const z = prog(f, out, out + 14, EASE.in);

  return (
    <AbsoluteFill style={{clipPath: `inset(0 0 ${(1 - sh) * 100}% 0)`}}>
      <AbsoluteFill style={{transform: `scale(${lerp(1, 1.35, z)})`, opacity: 1 - z}}>
        <RedStage cy={1100} glow={1.2} />
        <div style={{position: 'absolute', left: 540 - 430, top: BOTTOM - PH - 120, width: 860, height: 860, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,210,31,0.5) 0%, rgba(255,160,30,0.18) 45%, rgba(255,120,0,0) 70%)'}} />
        <Type3D text="QUEM COMPAROU," size={118} face="white" f={f} start={s(T.quem) - 4} stagger={1.6} exit={out - 12} style={{top: 240}} />
        <Type3D text="ECONOMIZOU!" size={158} face="yellow" f={f} start={s(T.economizou) - 6} stagger={1.6} exit={out - 10} style={{top: 400}} />

        {lands.map((l, i) => (
          <Coin key={i} f={f} land={l} />
        ))}
        {/* cofrinho (na frente das moedas: a moeda some atrás da borda da fenda) */}
        <div style={{position: 'absolute', left: 540 - PW / 2, top: BOTTOM - PH + bob, width: PW, height: PH, transform: `scaleY(${1 - squash}) scaleX(${1 + squash * 0.5})`, transformOrigin: '50% 100%'}}>
          <div style={{position: 'absolute', left: '10%', right: '10%', bottom: -16, height: 44, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(40,0,4,0.55), rgba(40,0,4,0) 70%)', filter: 'blur(5px)'}} />
          <Img src={staticFile('img/cofrinho.png')} style={{position: 'relative', width: '100%', height: '100%'}} />
        </div>
        {lands.map((l, i) => (
          <React.Fragment key={i}>
            <Sparkle f={f} at={l} dx={-90} dy={-60} sz={70} />
            <Sparkle f={f} at={l + 3} dx={80} dy={-90} sz={50} />
          </React.Fragment>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
