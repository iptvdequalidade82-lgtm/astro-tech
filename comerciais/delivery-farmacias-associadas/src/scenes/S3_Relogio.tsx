import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT_DISPLAY, W} from '../config';
import {EASE, lerp, pop, prog, tw} from '../lib/motion';
import {Line} from '../components/Kit';
import {Simbolo} from '../brand/Logo';

/**
 * CENA 3 — "e, em 15 minutinhos,"
 * A tela do celular vira o fundo verde. Um cronômetro nasce do símbolo da marca:
 * o mostrador se desenha, o ponteiro varre e o contador sobe até 15 exatamente no "quinze".
 * Em "minutinhos" a palavra entra embaixo; o cronômetro então dispara para cima (vira a estrada).
 */

const CX = 540;
const CY = 930;
const R = 330;

export const S3_Relogio: React.FC<{f: number}> = ({f}) => {
  const t0 = W('em');
  const tQ = W('quinze');
  const tMin = W('minutinhos');
  const tOut = W('seu') - 10;

  const dial = pop(f, t0 - 2, {damping: 13, stiffness: 190});
  const count = tw(f, t0 + 2, tQ + 2, 0, 15, EASE.out);
  const n = Math.round(count);
  const hit = f >= tQ + 2 ? pop(f, tQ + 2, {damping: 7, stiffness: 300}) : 0;
  const arc = count / 60; // fração do mostrador (15 de 60 min)
  const out = prog(f, tOut, tOut + 14, EASE.in);
  const shake = f >= tQ + 2 && f < tQ + 12 ? Math.sin((f - tQ) * 2.6) * (12 - (f - tQ)) * 0.6 : 0;

  const circ = 2 * Math.PI * (R - 34);
  return (
    <AbsoluteFill style={{background: C.teal, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -400, top: 200, width: 1900, height: 1900, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 60%)'}} />
      {/* linhas de velocidade radiais quando o número bate no 15 */}
      {Array.from({length: 14}, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.2;
        const p = prog(f, tQ + 2, tQ + 22, EASE.out);
        const r0 = R + 40 + p * 260;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: CX + Math.cos(a) * r0,
              top: CY + Math.sin(a) * r0,
              width: 90 * (1 - p),
              height: 12,
              borderRadius: 6,
              background: i % 2 ? C.white : C.orange,
              transform: `translate(-50%,-50%) rotate(${(a * 180) / Math.PI}deg)`,
              opacity: f > tQ + 2 ? 1 - p : 0,
            }}
          />
        );
      })}

      <div
        style={{
          position: 'absolute',
          left: CX - R,
          top: CY - R,
          width: R * 2,
          height: R * 2,
          transform: `translate(${shake}px, ${-out * 1500}px) scale(${Math.max(0, dial) * (1 + hit * 0.04 - 0.04 * (f >= tQ + 2 ? 1 : 0))}) rotate(${lerp(-30, 0, Math.min(1, dial))}deg)`,
        }}
      >
        {/* coroa do cronômetro */}
        <div style={{position: 'absolute', left: R - 48, top: -92, width: 96, height: 70, borderRadius: 16, background: C.white}} />
        <div style={{position: 'absolute', left: R - 22, top: -36, width: 44, height: 50, background: C.white}} />
        <div style={{position: 'absolute', left: R * 1.62, top: R * 0.05, width: 70, height: 46, borderRadius: 12, background: C.white, transform: 'rotate(45deg)'}} />
        {/* corpo */}
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: C.white, boxShadow: '0 40px 80px rgba(8,60,55,0.35)'}} />
        <svg width={R * 2} height={R * 2} style={{position: 'absolute', inset: 0}}>
          {/* marcações */}
          {Array.from({length: 60}, (_, i) => {
            const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
            const major = i % 5 === 0;
            const r1 = R - 26;
            const r2 = R - (major ? 64 : 44);
            const lit = i / 60 <= arc + 0.0001 && count > 0.2;
            return (
              <line
                key={i}
                x1={R + Math.cos(a) * r1}
                y1={R + Math.sin(a) * r1}
                x2={R + Math.cos(a) * r2}
                y2={R + Math.sin(a) * r2}
                stroke={lit ? C.orange : '#D5DCDB'}
                strokeWidth={major ? 9 : 4}
                strokeLinecap="round"
              />
            );
          })}
          {/* arco percorrido */}
          <circle cx={R} cy={R} r={R - 34} fill="none" stroke={C.orange} strokeOpacity={0.16} strokeWidth={70} strokeDasharray={`${circ * arc} ${circ}`} transform={`rotate(-90 ${R} ${R})`} />
          {/* ponteiro */}
          <g transform={`rotate(${arc * 360} ${R} ${R})`}>
            <line x1={R} y1={R + 30} x2={R} y2={70} stroke={C.orange} strokeWidth={12} strokeLinecap="round" />
          </g>
        </svg>
        {/* símbolo da marca no eixo */}
        <div style={{position: 'absolute', left: R - 34, top: R - 34}}>
          <Simbolo size={68} rot={count * 24} />
        </div>
        {/* número */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: R * 1.14,
            textAlign: 'center',
            fontFamily: FONT_DISPLAY,
            fontStyle: 'italic',
            fontWeight: 900,
            fontStretch: '110%',
            fontSize: 170,
            lineHeight: 1,
            color: C.tealInk,
            letterSpacing: '-0.04em',
            fontVariantNumeric: 'tabular-nums',
            transform: `scale(${1 + (f >= tQ + 2 ? (hit - 1) * -0.35 + 0 : 0)})`,
          }}
        >
          {n}
        </div>
      </div>

      {/* "MINUTINHOS" */}
      <div style={{position: 'absolute', left: 0, right: 0, top: CY + R + 110, transform: `translateY(${-out * 1500}px)`}}>
        <Line f={f} at={tMin - 4} size={150} color={C.white} stretch={120}>
          MINUTINHOS
        </Line>
      </div>
    </AbsoluteFill>
  );
};
