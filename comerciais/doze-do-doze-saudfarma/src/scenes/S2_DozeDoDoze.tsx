import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, SANS, SERIF, W} from '../config';
import {EASE, lerp, pop, prog} from '../lib/motion';

/**
 * CENA 2 — "…doze do doze da SaudFarma Prime"
 * O 12 do calendário vira o primeiro 12. No segundo "doze" outro 12 entra pela direita e trava no ponto dourado.
 * No "SaudFarma Prime" o nome sobe por baixo, com fio dourado. Brilho cruza os números.
 */
const NUM: React.CSSProperties = {
  fontFamily: SERIF,
  fontWeight: 900,
  fontStyle: 'italic',
  fontSize: 360,
  lineHeight: 1,
  letterSpacing: '-0.055em',
  fontVariationSettings: '"SOFT" 100, "WONK" 1, "opsz" 144',
  whiteSpace: 'nowrap',
};

export const S2_DozeDoDoze: React.FC<{f: number}> = ({f}) => {
  const t0 = W('doze1');
  const t2 = W('doze2');
  const tS = W('Saud');
  const tP = W('Prime');

  const inA = prog(f, t0 - 4, t0 + 14, EASE.out);
  // primeiro 12 começa centrado e escorrega para a esquerda quando chega o segundo
  const slide = prog(f, t2 - 10, t2 + 8, EASE.inOut);
  const ax = lerp(0, -232, slide);
  const bIn = prog(f, t2 - 10, t2 + 6, EASE.snap);
  const bx = lerp(900, 232, bIn);
  const hit = f >= t2 + 6 ? pop(f, t2 + 6, {damping: 9, stiffness: 300}) : 0;
  const dot = f >= t2 + 4 ? pop(f, t2 + 4, {damping: 8, stiffness: 260}) : 0;
  const shake = f >= t2 + 6 && f < t2 + 16 ? Math.sin((f - t2) * 2.7) * (16 - (f - t2)) * 1.2 : 0;

  const up = prog(f, tS - 8, tS + 10, EASE.inOut);
  const nameY = lerp(0, -120, up);
  const line = prog(f, tS - 2, tS + 22, EASE.out);
  const shine = prog(f, tP - 6, tP + 30, EASE.soft);

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: `radial-gradient(110% 70% at 50% 45%, ${C.red} 0%, ${C.redDeep} 75%, #5A0716 100%)`}}>
      {/* raios suaves */}
      <div style={{position: 'absolute', left: 540, top: 900, width: 2600, height: 2600, marginLeft: -1300, marginTop: -1300, opacity: 0.12, transform: `rotate(${f * 0.15}deg)`, background: `repeating-conic-gradient(${C.goldLight} 0deg 4deg, transparent 4deg 18deg)`, maskImage: 'radial-gradient(circle, #000 0%, transparent 55%)', WebkitMaskImage: 'radial-gradient(circle, #000 0%, transparent 55%)'}} />

      <div style={{position: 'absolute', left: 0, right: 0, top: 760 + nameY, height: 380, transform: `translateX(${shake}px) scale(${1 + 0.06 * hit - 0.06})`}}>
        {/* 12 A */}
        <div style={{position: 'absolute', left: 540 + ax, top: 0, transform: `translateX(-50%) scale(${lerp(2.6, 1, inA)})`, opacity: inA, color: C.cream, ...NUM}}>12</div>
        {/* ponto dourado */}
        <div style={{position: 'absolute', left: 540 - 30, top: 268, width: 60, height: 60, borderRadius: 30, background: `radial-gradient(circle at 35% 30%, ${C.goldLight}, ${C.gold} 60%, #9C7A35)`, transform: `scale(${dot})`, boxShadow: '0 6px 14px rgba(0,0,0,0.35)'}} />
        {/* 12 B */}
        <div style={{position: 'absolute', left: 540 + bx, top: 0, transform: `translateX(-50%) skewX(${(1 - bIn) * -14}deg)`, color: C.cream, opacity: bIn > 0 ? 1 : 0, ...NUM}}>12</div>
        {/* brilho */}
        <div style={{position: 'absolute', left: lerp(-500, 1300, shine), top: -60, width: 140, height: 520, transform: 'rotate(18deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,240,210,0.55), rgba(255,255,255,0))', mixBlendMode: 'overlay', opacity: shine > 0 && shine < 1 ? 1 : 0}} />
      </div>

      {/* SAUDFARMA PRIME */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1170 + nameY * 0.6, textAlign: 'center'}}>
        <div style={{margin: '0 auto', width: lerp(0, 560, line), height: 4, background: C.gold, borderRadius: 2}} />
        <div style={{overflow: 'hidden', marginTop: 34, paddingBottom: 10}}>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 70, letterSpacing: '0.2em', marginRight: '-0.2em', color: C.cream, transform: `translateY(${(1 - prog(f, tS - 2, tS + 16, EASE.snap)) * 110}%)`}}>
            SAUDFARMA <span style={{color: C.goldLight}}>PRIME</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
