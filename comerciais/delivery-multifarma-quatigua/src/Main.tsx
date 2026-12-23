import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {COR} from './config';
import {CENAS} from './cenas';
import {Palco} from './Palco';

export const Main: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COR.vermelho, overflow: 'hidden'}}>
    {CENAS.map((c, i) => <c.Atras key={i} />)}
    <Palco />
    {CENAS.map((c, i) => <c.Frente key={i} />)}
    <Audio src={staticFile('audio/narracao.wav')} />
  </AbsoluteFill>
);
