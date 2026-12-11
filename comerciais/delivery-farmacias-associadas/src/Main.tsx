import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {DURATION, MUSIC_END, MUSIC_FILE, MUSIC_UNDER, N0, VOZ_FILE, VOZ_GAIN, W, s} from './config';
import {S1_Chave} from './scenes/S1_Chave';
import {S2_Pedido} from './scenes/S2_Pedido';
import {S3_Relogio} from './scenes/S3_Relogio';
import {S4_Entrega} from './scenes/S4_Entrega';
import {S5_Peca} from './scenes/S5_Peca';
import {S6_Assinatura} from './scenes/S6_Assinatura';

/** Janelas de cada cena (frames absolutos, amarrados às palavras da locução). A ordem do array = ordem de empilhamento. */
const win = () => [
  {C: S1_Chave, a: 0, b: W('Nas') + 2},
  {C: S2_Pedido, a: W('Nas') - 28, b: W('em') + 2},
  {C: S3_Relogio, a: W('em') + 1, b: W('seu') + 6},
  {C: S4_Entrega, a: W('seu') - 16, b: W('Peca') + 2},
  {C: S5_Peca, a: W('Peca') - 28, b: W('Farmacias2') + 2},
  {C: S6_Assinatura, a: W('Farmacias2') - 24, b: DURATION},
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const fim = W('fim');
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {win().map(({C, a, b}, i) => (f >= a && f < b ? <C key={i} f={f} /> : null))}
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} volume={VOZ_GAIN} />
      </Sequence>
      {MUSIC_FILE && (
        <Audio
          src={staticFile(MUSIC_FILE)}
          volume={(fr) =>
            interpolate(fr, [0, 6, fim, fim + 24, DURATION - 40, DURATION - 2], [0, MUSIC_UNDER, MUSIC_UNDER, MUSIC_END, MUSIC_END, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
          }
        />
      )}
    </AbsoluteFill>
  );
};
