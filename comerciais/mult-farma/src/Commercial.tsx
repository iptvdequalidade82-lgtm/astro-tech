import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {AUDIO_ENABLED, SCENES} from './config';
import {S1Hook} from './scenes/S1Hook';
import {S2Phone} from './scenes/S2Phone';
import {S3Products} from './scenes/S3Products';
import {S4Delivery} from './scenes/S4Delivery';
import {S5Confirm} from './scenes/S5Confirm';
import {S6Logo} from './scenes/S6Logo';
import {AudioLayer} from './components/AudioLayer';
import {SafeZones} from './components/SafeZones';

/** Linha do tempo mestre. As cenas se sobrepõem: cada uma assume o frame final da anterior. */
export const Commercial: React.FC<{guides?: boolean}> = ({guides = false}) => (
  <AbsoluteFill style={{background: '#F5F7F4'}}>
    <Sequence from={SCENES.hook.from} durationInFrames={SCENES.hook.dur} name="01 Abertura">
      <S1Hook />
    </Sequence>
    <Sequence from={SCENES.phone.from} durationInFrames={SCENES.phone.dur} name="02 Celular / WhatsApp">
      <S2Phone />
    </Sequence>
    <Sequence from={SCENES.products.from} durationInFrames={SCENES.products.dur} name="03 Produtos">
      <S3Products />
    </Sequence>
    <Sequence from={SCENES.delivery.from} durationInFrames={SCENES.delivery.dur} name="04 Delivery 3D">
      <S4Delivery />
    </Sequence>
    <Sequence from={SCENES.confirm.from} durationInFrames={SCENES.confirm.dur} name="05 Confirmação">
      <S5Confirm />
    </Sequence>
    <Sequence from={SCENES.logo.from} durationInFrames={SCENES.logo.dur} name="06 Assinatura">
      <S6Logo />
    </Sequence>
    {AUDIO_ENABLED && <AudioLayer />}
    {guides && <SafeZones />}
  </AbsoluteFill>
);
