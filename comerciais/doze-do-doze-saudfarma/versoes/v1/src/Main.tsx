import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, N0, s, VOZ_FILE, W} from './config';
import {EASE, prog} from './lib/motion';
import {S1_Calendario} from './scenes/S1_Calendario';
import {S2_DozeDoDoze} from './scenes/S2_DozeDoDoze';
import {S3_Vitrine} from './scenes/S3_Vitrine';
import {S4_Agenda} from './scenes/S4_Agenda';
import {S5_Final} from './scenes/S5_Final';

/** Janelas das cenas presas às palavras da locução (frame global). */
export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const a2 = W('doze1') + 6;
  const a3 = W('unico') - 10;
  const e3 = W('Entao') + 12;
  const a4 = W('Entao') - 8;
  const e4 = W('passe') + 6;
  const a5 = W('passe') + 4;

  const iris = prog(f, a3, a3 + 16, EASE.inOut);

  return (
    <AbsoluteFill style={{background: C.wine}}>
      {f < a2 && <S1_Calendario f={f} />}
      {f >= a2 && f < a3 + 16 && <S2_DozeDoDoze f={f} />}
      {f >= a3 && f < e3 && (
        <AbsoluteFill style={{isolation: 'isolate', zIndex: 0, clipPath: iris < 1 ? `circle(${iris * 120}% at 50% 48%)` : undefined}}>
          <S3_Vitrine f={f} />
        </AbsoluteFill>
      )}
      {f >= a4 && f < e4 && (<AbsoluteFill style={{isolation: 'isolate', zIndex: 1}}><S4_Agenda f={f} /></AbsoluteFill>)}
      {f >= a5 && (<AbsoluteFill style={{isolation: 'isolate', zIndex: 2}}><S5_Final f={f} /></AbsoluteFill>)}

      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
