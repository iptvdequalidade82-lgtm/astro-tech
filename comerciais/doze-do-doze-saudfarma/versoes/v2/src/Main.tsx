import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, N0, s, VOZ_FILE, W} from './config';
import {EASE, prog} from './lib/motion';
import {S1_Calendario} from './scenes/S1_Calendario';
import {S2_DozeDoDoze} from './scenes/S2_DozeDoDoze';
import {S3_Vitrine} from './scenes/S3_Vitrine';
import {S5_Final} from './scenes/S5_Final';
import {Grain, Vignette} from './components/Kit2';

/** Cenas presas às palavras da locução. Lê o frame aqui dentro para o motion blur receber subframes. */
const Cenas: React.FC = () => {
  const f = useCurrentFrame();
  const a2 = W('doze1') + 5;
  const w0 = W('unico') - 18;
  const w1 = W('unico') - 2;
  const a5 = W('passe') + 4;
  const whip = prog(f, w0, w1, EASE.inOut);

  return (
    <AbsoluteFill style={{background: C.wine}}>
      {f < a2 && <S1_Calendario f={f} />}
      {f >= a2 && f < w1 && (
        <AbsoluteFill style={{transform: `translateY(${-whip * 1920}px)`}}>
          <S2_DozeDoDoze f={f} />
        </AbsoluteFill>
      )}
      {f >= w0 && f < a5 + 2 && (
        <AbsoluteFill style={{transform: `translateY(${(1 - whip) * 1920}px)`}}>
          <S3_Vitrine f={f} />
        </AbsoluteFill>
      )}
      {f >= a5 && (
        <AbsoluteFill style={{isolation: 'isolate', zIndex: 2}}>
          <S5_Final f={f} />
        </AbsoluteFill>
      )}
      <Vignette k={0.5} />
      <Grain f={Math.floor(f)} />
    </AbsoluteFill>
  );
};

/** Janelas de movimento rápido: só nelas o motion blur de câmera é calculado (custa render). */
const BLUR: [number, number][] = [
  [0, 94],
  [128, 150],
  [W('Vem') - 2, W('doze1') + 14],
  [W('doze2') - 24, W('doze2') + 18],
  [W('unico') - 20, W('unico') + 2],
  [W('ofertas') + 10, W('perfume') + 24],
  [W('Entao') - 2, W('Entao') + 30],
  [W('passe') - 18, W('passe') + 6],
  [W('E') - 4, W('fim') + 22],
  [W('fim') + 32, W('fim') + 62],
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const fast = BLUR.some(([a, b]) => f >= a && f <= b);
  return (
    <AbsoluteFill style={{background: C.wine}}>
      {fast ? (
        <CameraMotionBlur samples={6} shutterAngle={200}>
          <Cenas />
        </CameraMotionBlur>
      ) : (
        <Cenas />
      )}
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
