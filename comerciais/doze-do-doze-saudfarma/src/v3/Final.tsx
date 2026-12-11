import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Easing} from 'remotion';
import {N0, s, W} from '../config';
import {EASE, lerp, prog, settle} from '../lib/motion';
import {CAL, CalCard, FlyWord, FONT, K, RiseWord} from './kit';

/**
 * AGENDA (branco) — "Então já marca na agenda: dia doze de dezembro"
 * O calendário cai de cima e assenta; caneta vermelha circula o 12.
 * FINAL (vermelho) — "passe na Farmácia do Rodrigo e aproveite. É só nesse dia!"
 * O círculo da caneta explode e vira o fundo. Nome chega letra a letra; "É só nesse dia!" vai para um selo.
 */
const FL = 1290;
const CX = 540 - CAL.w / 2;
const CY = FL - 40 - CAL.h;
const NC = {x: 540, y: CY + CAL.band + (CAL.h - CAL.band) / 2};

const CIRC = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 80; i++) {
    const t = (i / 80) * Math.PI * 2.2 - 1.95;
    const r = 1 + 0.03 * Math.sin(t * 3.1) + (i / 80) * 0.06;
    pts.push([NC.x + Math.cos(t) * 245 * r, NC.y + 10 + Math.sin(t) * 205 * r]);
  }
  return pts;
})();
const CIRC_D = CIRC.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
const CIRC_LEN = CIRC.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - CIRC[i - 1][0], p[1] - CIRC[i - 1][1]) : 0), 0);

export const Agenda: React.FC<{f: number}> = ({f}) => {
  const tE = W('Entao');
  const tM = W('marca');
  const tA = W('agenda');
  const tD = W('doze3');
  const tDz = W('dezembro');
  const drop = settle(f, tE + 2, 110);
  const draw = prog(f, tM - 4, tM + 26, Easing.bezier(0.4, 0, 0.3, 1));
  const nib = CIRC[Math.min(80, Math.floor(draw * 80))];
  const thump = f >= tE + 14 && f < tE + 26 ? Math.sin((f - tE - 14) * 2.6) * (26 - (f - tE - 14)) * 0.8 : 0;
  return (
    <AbsoluteFill style={{background: K.white, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: FL + 40, bottom: 0, background: K.floor}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 190}}>
        <RiseWord f={f} text="Então já marca" at={tE} size={90} stagger={1.4} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300}}>
        <RiseWord f={f} text="na agenda:" at={tA - 8} size={138} color={K.red} stagger={1.8} />
      </div>
      <div style={{position: 'absolute', left: 540 - CAL.w * 0.6, top: FL - 34, width: CAL.w * 1.2, height: 64, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(60,0,12,0.22), rgba(60,0,12,0) 70%)', filter: 'blur(10px)', opacity: drop}} />
      <div style={{position: 'absolute', left: CX, top: CY + lerp(-1500, 0, drop) + thump, width: CAL.w, height: CAL.h, transform: `rotate(${lerp(-10, 0, drop)}deg)`}}>
        <CalCard n={12} />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={CIRC_D} fill="none" stroke={K.red} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={CIRC_LEN} strokeDashoffset={CIRC_LEN * (1 - draw)} />
        {draw > 0 && draw < 1 && <circle cx={nib[0]} cy={nib[1]} r={13} fill={K.red} />}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: FL + 90, display: 'flex', justifyContent: 'center', gap: 26}}>
        <div style={{width: 'auto'}}>
          <RiseWord f={f} text="dia 12" at={tD - 8} size={96} color={K.ink} stagger={1.8} style={{width: 'auto'}} />
        </div>
        <div style={{width: 'auto'}}>
          <RiseWord f={f} text="de dezembro" at={tDz - 8} size={96} color={K.red} stagger={1.4} style={{width: 'auto'}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Final: React.FC<{f: number}> = ({f}) => {
  const tP = W('passe');
  const tF = W('Farmacia');
  const tR = W('Rodrigo');
  const tAp = W('aproveite');
  const tE = W('E');
  const tSo = W('so');
  const tNe = s(N0 + 17.82);
  const tDia = W('dia');
  const tFim = W('fim');

  const boom = prog(f, tP - 16, tP + 8, EASE.inOut);
  const out1 = tE - 18;
  const out2 = tFim - 8;
  const pill = f >= tFim + 10 ? settle(f, tFim + 10, 170) : 0;
  const pillOv = f >= tFim + 10 ? Math.sin(Math.min(1, (f - tFim - 10) / 16) * Math.PI) * 0.08 : 0;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{background: K.red, clipPath: boom < 1 ? `circle(${lerp(30, 2300, boom)}px at ${NC.x}px ${NC.y}px)` : undefined}}>
        <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 42%, rgba(255,255,255,0.10), rgba(0,0,0,0) 60%), radial-gradient(130% 90% at 50% 50%, rgba(0,0,0,0) 60%, rgba(60,0,10,0.35) 100%)'}} />

        {/* passe na Farmácia do Rodrigo e aproveite */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 500}}>
          <RiseWord f={f} text="Passe na" at={tP - 4} out={out1} size={84} color={K.white} weight={300} stagger={1.6} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 610}}>
          <FlyWord f={f} text="Farmácia" at={tF - 10} gap={2} out={out1} size={210} color={K.white} weight={900} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 830}}>
          <FlyWord f={f} text="do Rodrigo" at={tR - 10} gap={1.8} out={out1 + 3} size={180} color={K.white} weight={900} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1070}}>
          <RiseWord f={f} text="e aproveite." at={tAp - 6} out={out1 + 4} size={96} color={K.white} weight={300} stagger={1.5} />
        </div>

        {/* É só nesse dia! */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 560}}>
          <FlyWord f={f} text="É só" at={[tE - 3, tE - 3, tSo - 3, tSo]} out={out2} size={290} color={K.white} weight={900} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 880}}>
          <FlyWord f={f} text="nesse dia!" at={[tNe - 4, tNe - 2, tNe, tNe + 2, tNe + 4, tNe + 5, tDia - 4, tDia - 2, tDia, tDia + 2]} out={out2 + 2} size={190} color={K.white} weight={900} />
        </div>

        {/* fechamento */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 430}}>
          <FlyWord f={f} text="12.12" at={tFim + 8} gap={2.5} size={300} color={K.white} weight={900} track={-0.06} />
        </div>
        <div style={{position: 'absolute', left: 540, top: 820, transform: `translateX(-50%) scale(${pill * (1 + pillOv)})`, opacity: Math.min(1, pill * 2), background: K.white, borderRadius: 999, padding: '26px 58px 30px', fontFamily: FONT, fontWeight: 800, fontSize: 68, letterSpacing: '-0.02em', color: K.red, whiteSpace: 'nowrap', boxShadow: '0 20px 40px rgba(60,0,10,0.3)'}}>
          É só nesse dia!
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1030}}>
          <RiseWord f={f} text="Farmácia do Rodrigo" at={tFim + 20} size={84} color={K.white} weight={800} stagger={1.1} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1140}}>
          <RiseWord f={f} text="SAUDFARMA PRIME" at={tFim + 30} size={50} color={K.white} weight={300} track={0.36} stagger={1.2} style={{paddingLeft: '0.36em'}} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
