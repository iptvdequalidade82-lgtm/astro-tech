import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, CUT, DURATION, N0, VOZ_FILE, s} from './config';
import {Grao, type Cena} from './kit/base';
import {S1, S2, S3, S4, S5, S6, S7, S8, S9} from './cenas/cenas';

const CENAS: [number, number, Cena][] = [
  [CUT.s1, CUT.s2, S1], [CUT.s2, CUT.s3, S2], [CUT.s3, CUT.s4, S3], [CUT.s4, CUT.s5, S4], [CUT.s5, CUT.s6, S5],
  [CUT.s6, CUT.s7, S6], [CUT.s7, CUT.s8, S7], [CUT.s8, CUT.s9, S8], [CUT.s9, DURATION, S9],
];
/** A cena que sai continua por baixo enquanto a próxima entra. */
const SOBRA = 14;

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.red}}>
      {CENAS.map(([a, b, S], i) => (f >= a && f < b + SOBRA ? <AbsoluteFill key={i}><S f={f} /></AbsoluteFill> : null))}
      <Grao f={f} />
      <Sequence from={s(N0)}><Audio src={staticFile(VOZ_FILE)} /></Sequence>
    </AbsoluteFill>
  );
};
