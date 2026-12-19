import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {CenaAbertura, CenaAno} from './Cenas1';
import {CenaAgenda, CenaCupom, CenaFinal, CenaLoja} from './Cenas2';
import {Grain, P, Vinheta} from './kit';

/** Peça 2 — Sorteio 30/12. Todas as cenas recebem o frame global (tempos direto de cues.ts). */
export const SorteioMain: React.FC = () => {
  const F = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: P.navyDeep}}>
      <CenaAbertura F={F} />
      <CenaAno F={F} />
      <CenaAgenda F={F} />
      <CenaCupom F={F} />
      <CenaLoja F={F} />
      <CenaFinal F={F} />
      <Vinheta op={0.45} />
      <Grain op={0.07} />
      <Audio src={staticFile('audio/narracao-sorteio.mp3')} />
    </AbsoluteFill>
  );
};
