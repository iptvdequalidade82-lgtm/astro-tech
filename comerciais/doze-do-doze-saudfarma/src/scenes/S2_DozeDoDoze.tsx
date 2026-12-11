import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, W} from '../config';
import {EASE, lerp, pop, prog} from '../lib/motion';
import {FlapTile, FlipText} from '../components/Kit2';

/**
 * CENA 2 (v2) — "…doze do doze da SaudFarma Prime"
 * Saímos do vermelho do calendário para um painel de placas. O primeiro 12 vira no "doze";
 * as placas da direita giram rápido pelos números e travam no segundo "doze". O ponto cai entre eles.
 * O painel está em 3D e a câmera orbita devagar. Nome da rede entra letra a letra.
 */
const TW = 196;
const TH = 290;
const FS = 250;
const GAP = 12;
const DOT = 84;
const TOTAL = TW * 4 + GAP * 2 + DOT;
const X0 = (1080 - TOTAL) / 2;
const BY = 690;

export const tilesX = [X0, X0 + TW + GAP, X0 + TW * 2 + GAP + DOT, X0 + TW * 3 + GAP * 2 + DOT];

export const S2_DozeDoDoze: React.FC<{f: number}> = ({f}) => {
  const t1 = W('doze1');
  const t2 = W('doze2');
  const tS = W('Saud');
  const tP = W('Prime');

  const appear = prog(f, t1 - 2, t1 + 16, EASE.out);
  const orbit = prog(f, t1, W('unico'), EASE.soft);
  const rY = lerp(-26, 9, orbit);
  const rX = lerp(16, 5, orbit);
  const dz = lerp(-500, 0, appear) + lerp(0, 120, orbit);
  const dot = f >= t2 + 8 ? pop(f, t2 + 8, {damping: 9, stiffness: 240}) : 0;
  const thud = f >= t2 + 4 && f < t2 + 14 ? Math.sin((f - t2 - 4) * 3) * (14 - (f - t2 - 4)) * 1.3 : 0;
  const shine = prog(f, tP - 8, tP + 34, EASE.soft);
  const line = prog(f, tS - 2, tS + 26, EASE.out);

  const riffle = (start: number, end: number, final: string, from: number) => {
    const seq: string[] = [''];
    const times: number[] = [];
    const n = Math.max(2, Math.round((end - start) / 3));
    for (let i = 0; i < n; i++) {
      seq.push(String((from + i * 3) % 10));
      times.push(start + i * 3);
    }
    seq.push(final);
    times.push(end);
    return {seq, times};
  };
  const A = riffle(t1 - 2, t1 + 6, '1', 4);
  const B = riffle(t1 + 1, t1 + 10, '2', 7);
  const Cc = riffle(t2 - 22, t2 - 2, '1', 3);
  const D = riffle(t2 - 18, t2 + 2, '2', 6);

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: `radial-gradient(110% 70% at 50% 42%, ${C.red} 0%, ${C.redDeep} 72%, #4E0613 100%)`}}>
      {/* luz que gira lenta atrás do painel */}
      <div style={{position: 'absolute', left: 540, top: BY + 140, width: 2400, height: 2400, marginLeft: -1200, marginTop: -1200, opacity: 0.16, transform: `rotate(${f * 0.18}deg)`, background: `repeating-conic-gradient(${C.goldLight} 0deg 3deg, transparent 3deg 15deg)`, maskImage: 'radial-gradient(circle, #000 0%, transparent 52%)', WebkitMaskImage: 'radial-gradient(circle, #000 0%, transparent 52%)'}} />

      <div style={{position: 'absolute', inset: 0, perspective: 1800, perspectiveOrigin: `540px ${BY + 145}px`}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transformOrigin: `540px ${BY + 145}px`, transform: `translateZ(${dz}px) translateY(${thud}px) rotateX(${rX}deg) rotateY(${rY}deg)`}}>
          {/* base do painel */}
          <div style={{position: 'absolute', left: X0 - 34, top: BY - 34, width: TOTAL + 68, height: TH + 68, borderRadius: 34, background: 'linear-gradient(180deg, #3A0610, #1E0207)', boxShadow: '0 50px 90px rgba(20,0,5,0.6), inset 0 2px 0 rgba(255,255,255,0.08)', transform: 'translateZ(-30px)'}} />
          <FlapTile f={f} {...A} w={TW} h={TH} size={FS} style={{left: tilesX[0], top: BY}} />
          <FlapTile f={f} {...B} w={TW} h={TH} size={FS} style={{left: tilesX[1], top: BY}} />
          <FlapTile f={f} {...Cc} w={TW} h={TH} size={FS} style={{left: tilesX[2], top: BY}} />
          <FlapTile f={f} {...D} w={TW} h={TH} size={FS} style={{left: tilesX[3], top: BY}} />
          {/* ponto dourado */}
          <div style={{position: 'absolute', left: X0 + TW * 2 + GAP + DOT / 2 - 25, top: BY + TH - 70 - (1 - dot) * 400, width: 50, height: 50, borderRadius: 25, background: `radial-gradient(circle at 35% 30%, ${C.goldLight}, ${C.gold} 60%, #8C6A2A)`, opacity: dot > 0 ? 1 : 0, boxShadow: '0 8px 14px rgba(0,0,0,0.45)', transform: 'translateZ(20px)'}} />
          {/* brilho que atravessa as placas */}
          <div style={{position: 'absolute', left: X0, top: BY, width: TOTAL, height: TH, overflow: 'hidden', borderRadius: 16, transform: 'translateZ(2px)', pointerEvents: 'none'}}>
            <div style={{position: 'absolute', left: lerp(-300, TOTAL + 200, shine), top: -80, width: 120, height: TH + 160, transform: 'rotate(16deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,250,235,0.7), rgba(255,255,255,0))', opacity: shine > 0 && shine < 1 ? 1 : 0}} />
          </div>
        </div>
      </div>

      {/* nome */}
      <div style={{position: 'absolute', left: 0, right: 0, top: BY + TH + 150}}>
        <div style={{margin: '0 auto', width: lerp(0, 640, line), height: 4, borderRadius: 2, background: C.gold}} />
        <div style={{height: 38}} />
        <FlipText f={f} at={tS - 4} text="SAUDFARMA" size={92} font="sans" weight={800} stretch={78} track={0.06} stagger={1.6} />
        <div style={{height: 6}} />
        <FlipText f={f} at={tP - 6} text="PRIME" size={92} font="sans" weight={800} stretch={78} track={0.32} color={C.goldLight} stagger={2.4} />
      </div>
    </AbsoluteFill>
  );
};
