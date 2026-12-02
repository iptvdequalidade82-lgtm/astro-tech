import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {AUDIO, CUES, s} from './config';
import {A_Premio} from './scenes/A_Premio';
import {B_DezAnos} from './scenes/B_DezAnos';
import {C_Surpresa} from './scenes/C_Surpresa';
import {D_Cupom} from './scenes/D_Cupom';
import {E_Final} from './scenes/E_Final';

/**
 * Linha do tempo mestre. Cada cena só fica montada na sua janela, mas recebe o
 * frame GLOBAL (Sequence interna com from negativo) — assim os tempos vêm direto de CUES.
 */
const Win: React.FC<{from: number; to: number; name: string; children: React.ReactNode}> = ({from, to, name, children}) => (
  <Sequence from={from} durationInFrames={to - from} name={name}>
    <Sequence from={-from} layout="absolute-fill">
      {children}
    </Sequence>
  </Sequence>
);

export const Main: React.FC = () => (
  <AbsoluteFill style={{background: '#00143F'}}>
    <Win from={0} to={s(CUES.dezAnos) + 2} name="01–02 Joaquim Távora / Prêmio">
      <A_Premio />
    </Win>
    <Win from={s(CUES.dezAnos)} to={s(CUES.surpresa) + 28} name="03–04 10 anos / História">
      <B_DezAnos />
    </Win>
    <Win from={s(CUES.surpresa) - 2} to={s(CUES.participar) + 2} name="05 Surpresa">
      <C_Surpresa />
    </Win>
    <Win from={s(CUES.encerramento) - 34} to={s(CUES.fim)} name="08 Encerramento">
      <E_Final />
    </Win>
    <Win from={s(CUES.participar)} to={s(CUES.encerramento) + 6} name="06–07 Cupom">
      <D_Cupom />
    </Win>
    {AUDIO.narracao && <Audio src={staticFile(AUDIO.narracao)} />}
    {AUDIO.trilha && <Audio src={staticFile(AUDIO.trilha)} volume={0.35} />}
  </AbsoluteFill>
);
