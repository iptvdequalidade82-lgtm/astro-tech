import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CORTE, DURATION, N0, VOZ_FILE, s} from './config';
import {S1} from './scenes/S1';
import {S2} from './scenes/S2';
import {S3} from './scenes/S3';
import {S4} from './scenes/S4';
import {S5} from './scenes/S5';
import {S6} from './scenes/S6';
import {S7} from './scenes/S7';

/**
 * Ordem do array = ordem de empilhamento. `entra`: frames antes do corte em que a cena já aparece por cima
 * da anterior (transição própria, desenhada dentro dela); `sai`: frames a mais em que ela fica embaixo da próxima.
 */
const cenas = [
  {C: S1, a: CORTE.s1, b: CORTE.s2, entra: 0, sai: 6},
  {C: S2, a: CORTE.s2, b: CORTE.s3, entra: 8, sai: 6},
  {C: S3, a: CORTE.s3, b: CORTE.s4, entra: 8, sai: 6},
  {C: S4, a: CORTE.s4, b: CORTE.s5, entra: 8, sai: 6},
  {C: S5, a: CORTE.s5, b: CORTE.s6, entra: 8, sai: 6},
  {C: S6, a: CORTE.s6, b: CORTE.s7, entra: 8, sai: 6},
  {C: S7, a: CORTE.s7, b: DURATION, entra: 8, sai: 0},
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#FC7903'}}>
      {cenas.map(({C, a, b, entra, sai}, i) => (f >= a - entra && f < b + sai ? <C key={i} f={f} a={a} b={b} /> : null))}
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
