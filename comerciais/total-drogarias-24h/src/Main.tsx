import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, CUT, DURATION, N0, VOZ_FILE, s} from './config';
import {Grao, type Cena} from './kit/base';
import {S1} from './cenas/S1-Abertura';
import {S2} from './cenas/S2-Produtos';
import {S3} from './cenas/S3-Marca';
import {S4} from './cenas/S4-Horas24';
import {S5} from './cenas/S5-Entrega';
import {S6} from './cenas/S6-Preco';
import {S7} from './cenas/S7-Convite';
import {S8} from './cenas/S8-Vem';
import {S9} from './cenas/S9-Fim';

const CENAS: [number, number, Cena][] = [
  [CUT.s1, CUT.s2, S1],
  [CUT.s2, CUT.s3, S2],
  [CUT.s3, CUT.s4, S3],
  [CUT.s4, CUT.s5, S4],
  [CUT.s5, CUT.s6, S5],
  [CUT.s6, CUT.s7, S6],
  [CUT.s7, CUT.s8, S7],
  [CUT.s8, CUT.s9, S8],
  [CUT.s9, DURATION, S9],
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.night}}>
      {CENAS.map(([a, b, S], i) => (f >= a && f < b ? <S key={i} f={f} /> : null))}
      <Grao f={f} />
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
