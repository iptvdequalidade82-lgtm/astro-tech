import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../config';
import {Center, Txt, type Cena} from '../kit/base';

export const S5: Cena = () => (
  <AbsoluteFill style={{background: C.redMid}}>
    <Center y={900}>
      <Txt size={90}>S5 Entrega</Txt>
    </Center>
  </AbsoluteFill>
);
