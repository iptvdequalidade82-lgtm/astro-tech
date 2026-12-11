import React from 'react';
import {AbsoluteFill} from 'remotion';
import {W} from '../config';
import {EASE, lerp, prog, settle} from '../lib/motion';
import {CAL, CalCard, FlyWord, FONT, K, RiseWord} from './kit';

/**
 * ABERTURA (estúdio branco) — "Ibaiti, dia treze já é tarde! Vem aí o doze…"
 * "Ibaiti," chega letra por letra e sobe para o topo. O calendário entra como produto, vira para 13.
 * No "tarde!" o ponto vermelho da exclamação se solta, cai, quica, salta no calendário e faz a folha
 * voltar para o 12. No "doze" o ponto explode e o vermelho vira o fundo da próxima cena.
 */
export const FLOOR1 = 1300;
export const CALX = 540 - CAL.w / 2;
export const CALY = FLOOR1 - 40 - CAL.h;
// ponto da exclamação (posição medida no quadro)
export const BANG = {x: 758, y: 577, r: 17};
export const NUM_C = {x: 540, y: CALY + CAL.band + (CAL.h - CAL.band) / 2};

export const dotPath = (f: number) => {
  const tT = W('tarde');
  const tV = W('Vem');
  const t0 = tT + 14; // solta
  const tFloor = t0 + 16;
  const tHit = tV + 18;
  const tUp = tHit + 14;
  const fx = 900;
  if (f < t0) return {x: BANG.x, y: BANG.y, sq: 1};
  if (f < tFloor) {
    const k = prog(f, t0, tFloor, EASE.in);
    return {x: lerp(BANG.x, fx, prog(f, t0, tFloor, EASE.out)), y: lerp(BANG.y, FLOOR1 - BANG.r, k), sq: 1};
  }
  if (f < tV) {
    const b = Math.sin(Math.min(1, (f - tFloor) / 12) * Math.PI) * 70;
    const sq = f < tFloor + 5 ? 1 + (1 - (f - tFloor) / 5) * 0.5 : 1;
    return {x: fx, y: FLOOR1 - BANG.r - b, sq};
  }
  if (f < tHit) {
    const k = prog(f, tV, tHit, EASE.inOut);
    return {x: lerp(fx, NUM_C.x, k), y: lerp(FLOOR1 - BANG.r, NUM_C.y, k) - Math.sin(k * Math.PI) * 420, sq: 1};
  }
  const k = prog(f, tHit, tUp, EASE.out);
  return {x: NUM_C.x, y: lerp(NUM_C.y, 520, k), sq: f < tHit + 4 ? 0.6 : 1};
};

export const Abertura: React.FC<{f: number}> = ({f}) => {
  const tTr = W('treze');
  const tT = W('tarde');
  const tV = W('Vem');
  const tHit = tV + 18;

  const m = prog(f, 54, 80, EASE.inOut); // Ibaiti sobe
  const cal = settle(f, 50, 95);
  const flipK = prog(f, tTr - 12, tTr + 2, EASE.in); // 12 → 13
  const backK = prog(f, tHit, tHit + 16, EASE.out); // volta para 12
  const calK = f < tHit ? flipK : 1 - backK;
  const hitShake = f >= tHit && f < tHit + 12 ? Math.sin((f - tHit) * 3) * (12 - (f - tHit)) * 1.4 : 0;
  const d = dotPath(f);
  const free = f >= tT + 14;
  const textOut = prog(f, tV - 4, tV + 14, EASE.in);
  const floatC = Math.sin(f / 34) * 8;

  return (
    <AbsoluteFill style={{background: K.white, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: FLOOR1 + 40, bottom: 0, background: K.floor}} />

      {/* Ibaiti, */}
      <div style={{position: 'absolute', left: 0, right: 0, top: lerp(640, 178, m), transform: `scale(${lerp(1, 0.42, m)}) translateY(${-textOut * 300}px)`, transformOrigin: '50% 0%', opacity: 1 - textOut}}>
        <FlyWord f={f} text="Ibaiti," at={0} gap={3} size={250} colors={{6: K.red}} />
      </div>

      {/* dia 13 já é / tarde! */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, opacity: 1 - textOut, transform: `translateY(${-textOut * 200}px)`}}>
        <RiseWord f={f} text="dia 13 já é" at={tTr - 18} size={104} stagger={1.6} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 178, letterSpacing: '-0.05em', lineHeight: 1, color: K.red, opacity: 1 - textOut, transform: `translateY(${-textOut * 200}px)`}}>
        {Array.from('tarde').map((ch, i) => {
          const p = prog(f, tT - 8 + i * 1.8, tT + 18 + i * 1.8, EASE.snap);
          return (
            <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - p) * 60}px)`, opacity: p, filter: p < 0.95 ? `blur(${(1 - p) * 8}px)` : undefined}}>
              {ch}
            </span>
          );
        })}
        {/* exclamação: haste + ponto */}
        {(() => {
          const p = settle(f, tT + 2, 200);
          return (
            <span style={{display: 'inline-block', position: 'relative', width: 60, marginLeft: 8, transform: `scale(${p})`, transformOrigin: '50% 90%'}}>
              <span style={{position: 'absolute', left: 13, top: 26, width: 34, height: 104, borderRadius: 10, background: K.red}} />
              {!free && <span style={{position: 'absolute', left: 13, top: 140, width: 34, height: 34, borderRadius: 17, background: K.red}} />}
            </span>
          );
        })()}
      </div>

      {/* calendário */}
      <div style={{position: 'absolute', left: CALX + hitShake, top: CALY + lerp(1200, 0, cal) + floatC * (1 - prog(f, tV, tV + 10)), width: CAL.w, height: CAL.h}}>
        <CalCard n={12} flipTo={13} k={calK} />
      </div>
      <div style={{position: 'absolute', left: 540 - CAL.w * 0.6, top: FLOOR1 - 34, width: CAL.w * 1.2, height: 64, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(60,0,12,0.22), rgba(60,0,12,0) 70%)', filter: 'blur(10px)', opacity: cal}} />

      {/* ponto livre */}
      {free && f < W('doze1') && (
        <div style={{position: 'absolute', left: d.x - BANG.r * (2 - d.sq), top: d.y - BANG.r * d.sq * 2 + BANG.r, width: BANG.r * 2 * (2 - d.sq), height: BANG.r * 2 * d.sq, borderRadius: '50%', background: K.red}} />
      )}
    </AbsoluteFill>
  );
};
