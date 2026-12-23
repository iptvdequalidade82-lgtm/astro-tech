import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../config';
import {Center, Txt, type Cena} from '../kit/base';

export const S6: Cena = () => (
  <AbsoluteFill style={{background: C.redMid}}>
    <Center y={900}>
      <Txt size={90}>S6 Preco</Txt>
    </Center>
  </AbsoluteFill>
);
