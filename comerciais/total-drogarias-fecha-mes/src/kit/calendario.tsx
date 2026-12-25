import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, HEAVY} from '../config';
import {EASE, prog} from '../lib/motion';

/** Folha da foto (880x1000): cantos em sentido horário a partir do alto à esquerda. */
const Q = [[65, 77], [812, 45], [880, 883], [133, 957]];
const LW = 700;
const LH = 860;
/** matrix3d que leva o retângulo LW x LH para o quadrilátero Q. */
const matriz = (() => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = Q;
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
  return `matrix3d(${[a / LW, d / LW, 0, g / LW, b / LH, e / LH, 0, h / LH, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`;
})();
const Impresso: React.FC<{dia: string}> = ({dia}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: LW, height: LH, transformOrigin: '0 0', transform: matriz, fontFamily: HEAVY, fontWeight: 900, textAlign: 'center', mixBlendMode: 'multiply'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 262, fontSize: 520, lineHeight: 1, letterSpacing: '-0.06em', textIndent: '-0.06em', color: C.redMid, transform: 'scaleY(1.04)'}}>{dia}</div>
  </div>
);
const Mes: React.FC = () => (
  <div style={{position: 'absolute', left: 0, top: 0, width: LW, height: LH, transformOrigin: '0 0', transform: matriz, fontFamily: HEAVY, fontWeight: 900, textAlign: 'center', color: '#fff', fontSize: 86, letterSpacing: '0.02em'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 72, lineHeight: 1}}>DEZEMBRO</div>
  </div>
);
const FOLHA = 'polygon(8.7% 26.8%, 93.7% 23.1%, 100% 88.4%, 15.2% 95.7%)';

/** Calendário real (foto). arranca = frame em que a folha do 27 é puxada e revela o 28. */
export const Calendario: React.FC<{f: number; arranca: number}> = ({f, arranca}) => {
  const p = prog(f, arranca, arranca + 26, EASE.in);
  const puxa = prog(f, arranca - 7, arranca, EASE.soft);
  return (
    <div style={{position: 'relative', width: 880, height: 1000, perspective: 1800}}>
      <Img src={staticFile('real/calendario.png')} style={{position: 'absolute', width: 880, height: 1000}} />
      <Mes />
      <Impresso dia="28" />
      {p < 1 && (
        <div style={{position: 'absolute', width: 880, height: 1000, transformOrigin: '20% 24%', transform: `translate(${p * 900}px, ${puxa * -6 - Math.sin(p * 2.2) * 520 + p * 260}px) rotateX(${puxa * 14 + p * 66}deg) rotateY(${p * -38}deg) rotate(${p * 34}deg)`, filter: `drop-shadow(0 ${8 + p * 60}px ${6 + p * 26}px rgba(40,0,2,${0.15 + puxa * 0.25}))`}}>
          <div style={{position: 'absolute', inset: 0, clipPath: FOLHA}}>
            <Img src={staticFile('real/calendario.png')} style={{position: 'absolute', width: 880, height: 1000}} />
            <Impresso dia="27" />
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(200deg, rgba(120,60,40,${0.3 * puxa}), rgba(255,255,255,0) 50%)`}} />
          </div>
        </div>
      )}
    </div>
  );
};
