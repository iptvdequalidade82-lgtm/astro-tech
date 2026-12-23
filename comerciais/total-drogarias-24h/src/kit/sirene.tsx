import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C} from '../config';

/** Ciclo do giroflex: 80 frames (vermelho e ciano alternados, 1,5 pulso/s no total). Não acelerar: acima de 3 clarões por segundo a luz vira risco para quem tem fotossensibilidade. */
export const CICLO = 80;
const pulso = (f: number, fase: number) => Math.pow(Math.max(0, Math.sin(((f / CICLO) * 2 + fase) * Math.PI)), 2.4);
/** Intensidade 0..1 de cada lado no frame f. */
export const luz = (f: number) => ({vermelho: pulso(f, 0), ciano: pulso(f, 1)});

type Cor = 'vermelho' | 'ciano' | 'branco';
/** Mancha de luz pré-renderizada. */
export const Clarao: React.FC<{cor: Cor; x: number; y: number; size: number; opacity: number}> = ({cor, x, y, size, opacity}) => (
  <Img src={staticFile(`img/clarao-${cor}.png`)} style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, maxWidth: 'none', opacity, mixBlendMode: 'screen'}} />
);
/** Feixe girando a partir de (x, y). */
export const Feixe: React.FC<{cor: Cor; x: number; y: number; size: number; ang: number; opacity: number}> = ({cor, x, y, size, ang, opacity}) => (
  <Img src={staticFile(`img/feixe-${cor}.png`)} style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, maxWidth: 'none', transform: `rotate(${ang}deg)`, opacity, mixBlendMode: 'screen'}} />
);

/** O giroflex inteiro: feixes varrendo + as duas metades da tela acendendo alternadas. on = 0..1 */
export const LuzSirene: React.FC<{f: number; on?: number; y?: number; feixes?: number}> = ({f, on = 1, y = -160, feixes = 1}) => {
  const l = luz(f);
  const a = (f / CICLO) * 180;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      <Clarao cor="vermelho" x={0} y={860} size={2300} opacity={l.vermelho * on} />
      <Clarao cor="ciano" x={1080} y={860} size={2300} opacity={l.ciano * on * 0.9} />
      {feixes > 0 && (
        <>
          <Feixe cor="vermelho" x={540} y={y} size={4600} ang={a} opacity={0.75 * on * feixes} />
          <Feixe cor="ciano" x={540} y={y} size={4600} ang={a + 180} opacity={0.7 * on * feixes} />
        </>
      )}
    </AbsoluteFill>
  );
};

/** Fita de aviso com listras correndo. */
export const Fita: React.FC<{f: number; y: number; h: number; dir?: number; enter: number; rot?: number; c1?: string; c2?: string}> = ({f, y, h, dir = 1, enter, rot = 0, c1 = C.white, c2 = C.redMid}) => {
  const p = 92;
  return (
    <div style={{position: 'absolute', left: -220, width: 1520, top: y, height: h, overflow: 'hidden', transform: `translateX(${(1 - enter) * 1600 * dir}px) rotate(${rot}deg)`, boxShadow: '0 12px 30px rgba(0,0,0,0.4)'}}>
      <div style={{position: 'absolute', left: -400, right: -400, top: 0, bottom: 0, background: `repeating-linear-gradient(-45deg, ${c1} 0 ${p / 2}px, ${c2} ${p / 2}px ${p}px)`, transform: `translateX(${((f * 1.6 * dir) % (p * Math.SQRT2))}px)`}} />
    </div>
  );
};
