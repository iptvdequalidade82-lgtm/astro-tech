import React from 'react';
import {Img, staticFile} from 'remotion';
import {TYPE} from '../config';
import {EASE, lerp, prog, settle} from '../lib/motion';
import {T} from '../sorteio/cues';
import {Selo} from './extras';
import {s} from './tema';

/* Logo e assinatura final. */
/* ---------- logo ---------- */
export const Logo: React.FC<{F: number; a: number; out?: number; x: number; y: number; size: number}> = ({F, a, out, x, y, size}) => {
  const p = F < a ? 0 : settle(F, a, 170);
  const o = out === undefined ? 0 : prog(F, out, out + 10, EASE.in);
  if (p <= 0.001 || o >= 1) return null;
  const sep = (1 - p) * 16;
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y, width: size, height: size, transform: `scale(${lerp(0.7, 1, p) * lerp(1, 1.15, o)})`, opacity: Math.min(1, p * 1.5) * (1 - o), filter: `blur(${o * 8}px)`}}>
      {sep > 0.5 && <Img src={staticFile('brand/logo-ideal-farma.png')} style={{position: 'absolute', width: size, height: size, transform: `translateX(${sep}px)`, opacity: 0.5, filter: 'hue-rotate(-40deg) saturate(3)', mixBlendMode: 'screen'}} />}
      <Img src={staticFile('brand/logo-ideal-farma.png')} style={{position: 'absolute', width: size, height: size, filter: 'drop-shadow(0 22px 34px rgba(0,6,24,0.55))'}} />
    </div>
  );
};

/* ---------- rodapé da assinatura ---------- */
export const Rodape: React.FC<{F: number}> = ({F}) => {
  const p = prog(F, s(32.2), s(32.75), EASE.snap);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 1445 + (1 - p) * 40, height: 150, opacity: p, display: 'flex', alignItems: 'center', borderTop: '2px solid rgba(140,196,236,0.35)'}}>
      <div style={{width: 340, textAlign: 'left', ...TYPE.display, fontSize: 128, color: '#FFFFFF', lineHeight: 1, letterSpacing: -2}}>
        30<span style={{color: '#FF2E33'}}>/</span>12
      </div>
      <div style={{flex: 1, ...TYPE.text, fontWeight: 700, fontSize: 36, lineHeight: '46px', color: '#CFE6F7'}}>
        A cada <span style={{color: '#FFFFFF', fontWeight: 900}}>R$ 50,00</span> em compras,
        <br />
        <span style={{color: '#FFFFFF', fontWeight: 900}}>1 cupom</span> para concorrer.
      </div>
    </div>
  );
};

/** Todas as aparições da marca (o Main só renderiza isto). */
export const Assinaturas: React.FC<{F: number}> = ({F}) => (
  <>
    <Selo f={F} a={s(T.idealF)} out={s(23.5)} cx={540} cy={840} r={262} txt="IDEAL FARMA • 10 ANOS DE HISTÓRIA • " cor="#FFFFFF" fs={30} vel={0.9} />
    <Logo F={F} a={s(T.ideal)} out={s(5.72)} x={540} y={150} size={190} />
    <Logo F={F} a={s(T.idealF) - 2} out={s(23.56)} x={540} y={640} size={400} />
    <Logo F={F} a={s(T.um) - 4} x={540} y={120} size={180} />
    <Rodape F={F} />
  </>
);
