import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, SANS, W} from '../config';
import {EASE, lerp, pop, prog} from '../lib/motion';
import {CalPage, PAGE, Rings, WineBg} from '../components/Kit';
import {FlipText} from '../components/Kit2';

/**
 * CENA 1 (v2) — "Ibaiti, dia treze já é tarde! Vem aí o doze…"
 * Câmera começa colada no número e abre enquanto as folhas aceleram até o 13.
 * "tarde": carimbo de tinta bate. "Vem aí": a cena inteira toca DE TRÁS PRA FRENTE (rebobina de verdade):
 * o carimbo descola, o texto se desfaz, as folhas desviram até o 12. No "doze" a câmera mergulha no vermelho
 * do cabeçalho e o vermelho vira o fundo da próxima cena.
 */
const X = (1080 - PAGE.w) / 2;
const Y = 700;
const FLIP = 14;

type Ev = {a: number; b: number; t: number};
const EV: Ev[] = [
  {a: 8, b: 9, t: 2},
  {a: 9, b: 10, t: 20},
  {a: 10, b: 11, t: 35},
  {a: 11, b: 12, t: 48},
];

const Stamp: React.FC = () => (
  <svg width={720} height={280} viewBox="0 0 720 280" style={{overflow: 'visible'}}>
    <defs>
      <filter id="tinta" x="-6%" y="-10%" width="112%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" result="w" />
        <feDisplacementMap in="SourceGraphic" in2="w" scale="10" result="d" />
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="1" seed="11" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.6 0 0 0 1.75" result="m" />
        <feComposite in="d" in2="m" operator="in" />
      </filter>
    </defs>
    <g filter="url(#tinta)">
      <rect x={14} y={14} width={692} height={252} rx={22} fill="none" stroke={C.red} strokeWidth={16} />
      <text x={360} y={206} textAnchor="middle" fill={C.red} style={{fontFamily: SANS, fontWeight: 800, fontStretch: '75%', fontSize: 196, letterSpacing: '0.03em'}}>
        TARDE
      </text>
    </g>
  </svg>
);

export const S1_Calendario: React.FC<{f: number}> = ({f}) => {
  const tTreze = W('treze');
  const tTarde = W('tarde');
  const tVem = W('Vem');
  const tLand = W('doze1') - 8;

  // tempo da cena: depois do "Vem aí" ele corre para trás até o 12
  const rew = f >= tVem && f < tLand + 2;
  const rk = prog(f, tVem, tLand, EASE.inOut);
  const t = f >= tVem ? lerp(tVem - 1, 66, rk) : f;

  const ev: Ev[] = [...EV, {a: 12, b: 13, t: tTreze - FLIP}];
  let under = 8;
  let flip: Ev | null = null;
  let k = 0;
  for (const e of ev) {
    if (t >= e.t + FLIP) under = e.b;
    else if (t >= e.t) {
      flip = e;
      k = prog(t, e.t, e.t + FLIP, EASE.in);
      under = e.b;
      break;
    } else break;
  }
  const angle = flip ? lerp(0, 178, k) : 0;

  // câmera (no tempo da cena)
  const open = prog(t, 0, tTreze + 6, EASE.inOut);
  const camS = lerp(2.05, 1, open);
  const camRX = lerp(24, 9, open);
  const camRZ = lerp(-7, -1.5, open);
  const camY = lerp(-120, 0, open);
  const land = t >= tTreze ? Math.sin((t - tTreze) * 1.9) * Math.exp(-(t - tTreze) / 6) * 14 : 0;

  // carimbo
  const st = t >= tTarde - 3 ? pop(t, tTarde - 3, {damping: 11, stiffness: 340}) : 0;
  const hit = t >= tTarde && t < tTarde + 12 ? Math.sin((t - tTarde) * 3.1) * (12 - (t - tTarde)) * 1.5 : 0;

  // mergulho no vermelho do cabeçalho (tempo real)
  const dive = prog(f, tLand - 2, W('doze1') + 6, EASE.in);
  const diveS = Math.pow(42, dive);

  const jitter = rew ? Math.sin(f * 7.3) * 6 : 0;

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.wine}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${jitter}px, ${hit * 0.6}px)`, filter: rew ? 'drop-shadow(7px 0 0 rgba(255,0,70,0.45)) drop-shadow(-7px 0 0 rgba(0,230,255,0.35))' : undefined}}>
        <WineBg f={f} />

        {/* mundo da câmera */}
        <div style={{position: 'absolute', inset: 0, perspective: 2200, perspectiveOrigin: '50% 40%'}}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transformStyle: 'preserve-3d',
              transformOrigin: `540px ${Y + 450}px`,
              transform: `translateY(${camY + land}px) rotateX(${camRX}deg) rotateZ(${camRZ + hit * 0.08}deg) scale(${camS})`,
            }}
          >
            <div style={{position: 'absolute', inset: 0, transformOrigin: `${X + 610}px ${Y + 45}px`, transform: `scale(${diveS})`}}>
              {/* sombra e espessura do bloco */}
              <div style={{position: 'absolute', left: X - 10, top: Y + PAGE.h - 30, width: PAGE.w + 20, height: 110, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.6), rgba(0,0,0,0) 70%)'}} />
              {[4, 3, 2, 1].map((i) => (
                <div key={i} style={{position: 'absolute', left: X + i * 2, top: Y + i * 6, width: PAGE.w - i * 4, height: PAGE.h, borderRadius: 26, background: i % 2 ? '#E2D6C1' : '#EDE3D2'}} />
              ))}
              <CalPage n={under} style={{left: X, top: Y}} />
              {/* sombra que a folha em movimento projeta na de baixo */}
              {flip && <div style={{position: 'absolute', left: X, top: Y, width: PAGE.w, height: PAGE.h, borderRadius: 26, background: `linear-gradient(180deg, rgba(20,0,5,${0.55 * Math.sin(k * Math.PI)}) 0%, rgba(20,0,5,0) ${lerp(100, 20, Math.sin(k * Math.PI))}%)`}} />}

              {/* carimbo, preso na folha 13 */}
              {st > 0.001 && under === 13 && !flip && (
                <div style={{position: 'absolute', left: 540 - 360, top: Y + 380, transform: `rotate(-13deg) scale(${lerp(2.3, 1, st)})`, opacity: Math.min(1, st * 2.5) * 0.93, mixBlendMode: 'multiply'}}>
                  <Stamp />
                </div>
              )}

              {/* folha virando: dobra no topo, com luz que muda conforme ela sobe */}
              {flip && (
                <div style={{position: 'absolute', left: X, top: Y, width: PAGE.w, height: PAGE.h, transformStyle: 'preserve-3d', transformOrigin: '50% 0%', transform: `rotateX(${angle}deg)`}}>
                  <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
                    <CalPage n={flip.a} style={{left: 0, top: 0}} />
                    <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: `linear-gradient(180deg, rgba(255,255,255,${0.25 * Math.sin(k * Math.PI)}) 0%, rgba(30,0,8,${0.5 * k}) 100%)`}} />
                  </div>
                  <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: 'linear-gradient(0deg, #E9DECB, #D8CBB3)', transform: 'rotateX(180deg)', backfaceVisibility: 'hidden'}} />
                </div>
              )}
              <Rings x={X} y={Y} />
            </div>
          </div>
        </div>

        {/* texto (no tempo da cena: também rebobina) */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 210, opacity: 1 - dive * 3}}>
          <FlipText f={t} at={W('Ibaiti') - 8} text="IBAITI," size={66} font="sans" weight={700} track={0.32} color={C.gold} stagger={2.2} />
          <div style={{height: 22}} />
          <FlipText f={t} at={tTreze - 12} text="dia 13 já é tarde!" size={118} italic weight={800} stagger={1.3} />
        </div>
      </div>

      {/* VHS: só durante o rebobinar */}
      {rew && (
        <>
          <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.2) 0 2px, rgba(0,0,0,0) 2px 5px)'}} />
          {[0, 1, 2].map((i) => {
            const y = ((rk * 3.1 + i * 0.37) % 1) * 1920;
            return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: y, height: 40 + i * 50, background: 'rgba(255,240,240,0.13)', transform: `translateX(${Math.sin(f * 3.1 + i) * 40}px) skewX(-20deg)`}} />;
          })}
          <svg width="160" height="96" viewBox="0 0 150 90" style={{position: 'absolute', left: 84, top: 96, opacity: Math.floor(f / 7) % 2 ? 1 : 0.35}}>
            <path d="M75 5 L5 45 L75 85 Z M145 5 L75 45 L145 85 Z" fill={C.cream} />
          </svg>
        </>
      )}
    </AbsoluteFill>
  );
};
