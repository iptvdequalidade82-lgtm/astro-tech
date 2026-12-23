import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COR} from './config';
import {M} from './tempos';
import {Mundo3D} from './Mundo3D';
import {Assinatura} from './marca/Assinatura';
import {Textos} from './texto/Textos';

export const Main: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return (
    <AbsoluteFill style={{background: COR.amarelo}}>
      {t < M.troca2D + 0.15 ? <Mundo3D /> : null}
      <Assinatura />
      <Textos />
      <Audio src={staticFile('audio/narracao.mp3')} />
    </AbsoluteFill>
  );
};
