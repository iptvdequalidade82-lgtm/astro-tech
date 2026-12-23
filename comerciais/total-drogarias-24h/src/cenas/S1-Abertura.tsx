import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../config';
import {Center, Txt, type Cena} from '../kit/base';

export const S1: Cena = () => (
  <AbsoluteFill style={{background: C.redMid}}>
    <Center y={900}>
      <Txt size={90}>S1 Abertura</Txt>
    </Center>
  </AbsoluteFill>
);
