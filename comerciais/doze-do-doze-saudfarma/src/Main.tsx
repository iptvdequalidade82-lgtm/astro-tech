import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {N0, s, VOZ_FILE, W} from './config';
import {Abertura} from './v3/Abertura';
import {Doze} from './v3/Doze';
import {Vitrine} from './v3/Vitrine';
import {Agenda, Final} from './v3/Final';
import {K, passEdge, PassBy} from './v3/kit';

/** v3 — modelo Mult Farma. Cenas presas às palavras da locução. */
const Cenas: React.FC = () => {
  const f = useCurrentFrame();
  const t1 = W('doze1');
  const tU = W('unico');
  const tE = W('Entao');
  const tP = W('passe');
  const pa = tU - 20;
  const pb = tU + 4;
  const PW = 1200;
  const clipV = f < pa ? 'inset(0 0 0 100%)' : f <= pb ? `inset(0 0 0 ${Math.max(0, passEdge(f, pa, pb, PW))}px)` : 'inset(0)';
  return (
    <AbsoluteFill style={{background: K.white}}>
      {f < t1 + 18 && <Abertura f={f} />}
      {f >= t1 - 8 && f < pb + 2 && <Doze f={f} />}
      {f >= tE - 8 && f < tP + 10 && <Agenda f={f} />}
      {f >= pa && f < tE + 14 && (
        <AbsoluteFill style={{clipPath: clipV}}>
          <Vitrine f={f} />
        </AbsoluteFill>
      )}
      <PassBy f={f} k="milk" a={pa} b={pb} w={PW} />
      {f >= tP - 16 && <Final f={f} />}
    </AbsoluteFill>
  );
};

const BLUR: [number, number][] = [
  [0, 40],
  [W('tarde') + 12, W('doze1') + 22],
  [W('doze2') - 6, W('doze2') + 14],
  [W('unico') - 22, W('unico') + 8],
  [W('perfumaria') - 16, W('perfumaria') + 20],
  [W('Ta') - 18, W('Ta') + 18],
  [W('Entao') - 6, W('Entao') + 30],
  [W('passe') - 18, W('passe') + 8],
  [W('E') - 10, W('fim') + 34],
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const fast = BLUR.some(([a, b]) => f >= a && f <= b);
  return (
    <AbsoluteFill style={{background: K.white}}>
      {fast ? (
        <CameraMotionBlur samples={6} shutterAngle={180}>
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
