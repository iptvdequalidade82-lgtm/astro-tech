import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, SANS, W} from '../config';
import {EASE, lerp, pop, prog} from '../lib/motion';
import {CalPage, PAGE, Rings, Txt, WineBg} from '../components/Kit';

/**
 * CENA 1 — "Ibaiti, dia treze já é tarde! Vem aí o doze do doze…"
 * Calendário de mesa vira as folhas sozinho até o 13 (no "treze"). No "tarde" cai o carimbo TARDE.
 * No "Vem aí" a imagem rebobina (VHS) e a folha 12 desce de volta. No primeiro "doze" o 12 vem para a câmera.
 */

const X = (1080 - PAGE.w) / 2;
const Y = 760;
const FLIP = 13;

type Ev = {a: number | string; b: number | string; t: number; back?: boolean};

export const S1_Calendario: React.FC<{f: number}> = ({f}) => {
  const tTreze = W('treze');
  const tTarde = W('tarde');
  const tVem = W('Vem');
  const tDoze = W('doze1');
  const ev: Ev[] = [
    {a: 8, b: 9, t: 4},
    {a: 9, b: 10, t: 22},
    {a: 10, b: 11, t: 38},
    {a: 11, b: 12, t: 52},
    {a: 12, b: 13, t: tTreze - FLIP},
    {a: 13, b: 12, t: tVem + 22, back: true},
  ];
  // estado atual
  let under: number | string = 8;
  let flipping: Ev | null = null;
  let k = 0;
  for (const e of ev) {
    if (f >= e.t + FLIP) under = e.b;
    else if (f >= e.t) {
      flipping = e;
      k = prog(f, e.t, e.t + FLIP, e.back ? EASE.out : EASE.in);
      under = e.back ? e.a : e.b;
      break;
    } else break;
  }
  const angle = flipping ? (flipping.back ? lerp(-175, 0, k) : lerp(0, -175, k)) : 0;
  const flipNum = flipping ? (flipping.back ? flipping.b : flipping.a) : 0;

  // VHS
  const rew = f >= tVem && f < tVem + 40;
  const rp = prog(f, tVem, tVem + 40, (x) => x);
  const jitter = rew ? Math.sin(f * 7.3) * 10 : 0;

  // carimbo
  const st = f >= tTarde - 2 ? pop(f, tTarde - 2, {damping: 10, stiffness: 320}) : 0;
  const stampOut = f >= tVem ? prog(f, tVem, tVem + 16, EASE.in) : 0;
  const shake = f >= tTarde && f < tTarde + 10 ? Math.sin((f - tTarde) * 3) * (10 - (f - tTarde)) * 1.6 : 0;

  // push para o 12
  const push = prog(f, tDoze - 10, tDoze + 6, EASE.in);
  const drop = pop(f, 0, {damping: 16, stiffness: 120});

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <WineBg f={f} />
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shake + jitter}px, ${shake * 0.4}px)`}}>
        {/* texto do topo */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 205, opacity: 1 - push}}>
          <Txt f={f} at={W('Ibaiti') - 6} out={tVem - 6} size={62} font="sans" weight={700} track={0.3} color={C.gold}>
            IBAITI,
          </Txt>
          <div style={{height: 18}} />
          <Txt f={f} at={tTreze - 10} out={tVem - 4} size={124} italic weight={800} color={C.cream}>
            dia 13 já é tarde!
          </Txt>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, opacity: 1 - push}}>
          <Txt f={f} at={tVem + 4} size={124} italic weight={800} color={C.cream}>
            Vem aí o…
          </Txt>
        </div>

        {/* calendário */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${(1 - drop) * -1400}px) scale(${1 + push * 3.2})`, transformOrigin: `540px ${Y + 190 + 300}px`}}>
          {/* sombra */}
          <div style={{position: 'absolute', left: X + 40, top: Y + PAGE.h - 10, width: PAGE.w - 80, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.55), rgba(0,0,0,0) 70%)'}} />
          {/* espessura do bloco de folhas */}
          {[3, 2, 1].map((i) => (
            <div key={i} style={{position: 'absolute', left: X + i * 3, top: Y + i * 7, width: PAGE.w - i * 6, height: PAGE.h, borderRadius: 26, background: i % 2 ? '#E4D9C6' : '#EDE3D2'}} />
          ))}
          <CalPage n={under} style={{left: X, top: Y}} dim={flipping && !flipping.back ? (1 - k) * 0.25 : 0} />
          {flipping && (
            <div style={{position: 'absolute', left: X, top: Y, width: PAGE.w, height: PAGE.h, perspective: 2200}}>
              <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${-angle}deg)`, transformOrigin: '50% 0%'}}>
                <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
                  <CalPage n={flipNum} style={{left: 0, top: 0}} dim={Math.abs(angle) / 175 * 0.3} />
                </div>
                <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: '#E8DECD', transform: 'rotateY(180deg) rotateZ(180deg)', backfaceVisibility: 'hidden'}} />
              </div>
            </div>
          )}
          <Rings x={X} y={Y} />

          {/* carimbo TARDE */}
          {st > 0 && (
            <div
              style={{
                position: 'absolute',
                left: 540 - 330,
                top: Y + 430,
                width: 660,
                height: 230,
                transform: `rotate(-14deg) scale(${(2.4 - 1.4 * st) * (1 - stampOut * 0.3)})`,
                opacity: Math.min(1, st * 3) * (1 - stampOut),
                border: `14px solid ${C.red}`,
                borderRadius: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: SANS,
                fontWeight: 800,
                fontStretch: '75%',
                fontSize: 190,
                letterSpacing: '0.04em',
                color: C.red,
                mixBlendMode: 'multiply',
                boxSizing: 'border-box',
              }}
            >
              TARDE
            </div>
          )}
        </div>
      </div>

      {/* VHS: faixas, deslocamento de cor e ícone de rebobinar */}
      {rew && (
        <>
          <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 2px, rgba(0,0,0,0) 2px 5px)'}} />
          {[0, 1].map((i) => {
            const y = ((rp * 2.4 + i * 0.5) % 1) * 1920;
            return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: y, height: 90 + i * 60, background: 'rgba(255,255,255,0.10)', backdropFilter: 'blur(3px)', transform: `translateX(${Math.sin(f * 3.1 + i) * 30}px)`}} />;
          })}
          <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 6px 0 0 rgba(0,255,255,0.25), inset -6px 0 0 rgba(255,0,60,0.25)'}} />
          <svg width="150" height="90" viewBox="0 0 150 90" style={{position: 'absolute', left: 80, top: 120, opacity: Math.floor(f / 8) % 2 ? 1 : 0.4}}>
            <path d="M75 5 L5 45 L75 85 Z M145 5 L75 45 L145 85 Z" fill={C.cream} />
          </svg>
        </>
      )}
    </AbsoluteFill>
  );
};
