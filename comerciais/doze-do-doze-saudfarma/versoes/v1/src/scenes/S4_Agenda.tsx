import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, W} from '../config';
import {EASE, lerp, pop, prog} from '../lib/motion';
import {CalPage, PAGE, Rings, Txt} from '../components/Kit';

/**
 * CENA 4 — "Então já marca na agenda: dia doze de dezembro"
 * Fundo de papel sobe como uma folha. A folha 12 cai na mesa, um traço de caneta vermelha circula o 12 no "marca".
 * No "dia doze de dezembro" a data aparece embaixo. Saída: o círculo vermelho cresce e vira o fundo da cena final.
 */
const X = (1080 - PAGE.w) / 2;
const Y = 640;

// círculo à mão: elipse com variação de raio, sobrepõe o começo
const circlePath = () => {
  const pts: string[] = [];
  const cx = 350;
  const cy = 300;
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * Math.PI * 2.18 - 1.9;
    const r = 1 + 0.035 * Math.sin(t * 3.1) + (i / 64) * 0.06;
    const x = cx + Math.cos(t) * 300 * r;
    const y = cy + Math.sin(t) * 250 * r;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
};
const CIRCLE = circlePath();
const LEN = 2 * Math.PI * 280 * 1.12;

export const S4_Agenda: React.FC<{f: number}> = ({f}) => {
  const tE = W('Entao');
  const tM = W('marca');
  const tA = W('agenda');
  const tD = W('doze3');
  const tDez = W('dezembro');
  const tPasse = W('passe');

  const sheet = prog(f, tE - 8, tE + 10, EASE.inOut);
  const drop = pop(f, tE + 8, {damping: 15, stiffness: 150});
  const draw = prog(f, tM - 2, tM + 22, EASE.soft);
  const pulse = f >= tD ? pop(f, tD, {damping: 8, stiffness: 260}) : 0;
  const grow = prog(f, tPasse - 14, tPasse + 4, EASE.in);

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: lerp(1920, 0, sheet), width: 1080, height: 1920, overflow: 'hidden', background: `radial-gradient(120% 70% at 50% 45%, ${C.paper} 0%, #EADFCB 100%)`, boxShadow: '0 -30px 60px rgba(0,0,0,0.4)'}}>
        {/* textura de papel */}
        <div style={{position: 'absolute', inset: 0, opacity: 0.06, backgroundImage: 'repeating-linear-gradient(0deg, #000 0 1px, transparent 1px 4px)'}} />

        <div style={{position: 'absolute', left: 0, right: 0, top: 230}}>
          <Txt f={f} at={tE} size={62} font="sans" weight={700} track={0.22} color={C.red}>
            ENTÃO JÁ MARCA
          </Txt>
          <div style={{height: 18}} />
          <Txt f={f} at={tA - 8} size={124} italic weight={800} color={C.ink}>
            na agenda:
          </Txt>
        </div>

        {/* folha */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${(1 - drop) * -1500}px) rotate(${(1 - drop) * -8 + 2}deg)`, transformOrigin: '540px 1060px'}}>
          <div style={{position: 'absolute', left: X + 30, top: Y + PAGE.h - 20, width: PAGE.w - 60, height: 60, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(60,20,10,0.35), rgba(0,0,0,0) 70%)'}} />
          <CalPage n={12} style={{left: X, top: Y, boxShadow: '0 30px 50px rgba(60,20,10,0.25)'}} />
          <Rings x={X} y={Y} />
          {/* caneta vermelha em volta do 12 */}
          <svg width={700} height={600} viewBox="0 0 700 600" style={{position: 'absolute', left: X, top: Y + 205, overflow: 'visible', transform: `scale(${1 + pulse * 0.04 - (pulse > 0 ? 0.04 : 0)})`, transformOrigin: '350px 300px'}}>
            <path d={CIRCLE} fill="none" stroke={C.red} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={LEN} strokeDashoffset={LEN * (1 - draw)} opacity={0.92} />
          </svg>
        </div>

        <div style={{position: 'absolute', left: 0, right: 0, top: 1530}}>
          <Txt f={f} at={tD - 10} size={96} weight={900} color={C.ink}>
            dia 12 <span style={{fontStyle: 'italic', fontWeight: 700, color: C.red}}>de</span>
          </Txt>
          <div style={{height: 8}} />
          <Txt f={f} at={tDez - 8} size={96} weight={900} color={C.ink}>
            dezembro
          </Txt>
        </div>
      </div>

      {/* saída: o vermelho do círculo toma a tela */}
      {grow > 0 && (
        <div style={{position: 'absolute', left: 540, top: Y + 205 + 300, width: 10, height: 10, marginLeft: -5, marginTop: -5, borderRadius: '50%', background: C.red, transform: `scale(${lerp(0, 480, grow)})`}} />
      )}
    </AbsoluteFill>
  );
};
