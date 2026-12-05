import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, DURATION, s, T, VOZ} from './config';
import {S1_Abertura} from './scenes/S1_Abertura';
import {S2_Lista} from './scenes/S2_Lista';
import {S3_Datas} from './scenes/S3_Datas';
import {S4_Produtos} from './scenes/S4_Produtos';
import {S5_Economia} from './scenes/S5_Economia';
import {S6_Calendario} from './scenes/S6_Calendario';
import {S7_Cuidar} from './scenes/S7_Cuidar';
import {S8_Assinatura} from './scenes/S8_Assinatura';
import {AvisoMS} from './components/Extra';

/** Cortes (frames globais). Cada cena recebe o frame global (cues absolutos). */
export const CUT = {
  s2: s(T.ja) - 10,
  s3: s(T.sete1) - 20,
  s4: s(T.serao) - 8,
  s5: s(T.precos) - 10,
  s6: s(T.salve) - 14,
  s7: s(T.naoFique) - 4,
  s8: s(T.gastando) - 14,
};

const Win: React.FC<{from: number; to?: number; children: React.ReactNode}> = ({from, to = DURATION, children}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <>{children}</>;
};

export const Main: React.FC = () => {
  const vozIn = s(VOZ);
  const vozOut = s(T.fimVoz);
  // trilha infantil suave: baixinha sob a voz, sobe um pouco no começo e na assinatura, some no final
  const musicVol = (fr: number) =>
    interpolate(fr, [0, vozIn, vozIn + 12, vozOut, vozOut + 30, DURATION - 60, DURATION - 2], [0.42, 0.42, 0.2, 0.2, 0.42, 0.42, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: C.redNight}}>
      <Win from={0} to={CUT.s2 + 26}>
        <S1_Abertura />
      </Win>
      <Win from={CUT.s2} to={CUT.s3 + 2}>
        <S2_Lista a={CUT.s2} b={CUT.s3} />
      </Win>
      <Win from={CUT.s3 - 16} to={CUT.s4 + 2}>
        <S3_Datas a={CUT.s3 - 16} b={CUT.s4} />
      </Win>
      <Win from={CUT.s4 - 14} to={CUT.s5}>
        <S4_Produtos a={CUT.s4 - 14} b={CUT.s5} />
      </Win>
      <Win from={CUT.s5} to={CUT.s6 + 2}>
        <S5_Economia a={CUT.s5} b={CUT.s6 + 2} />
      </Win>
      <Win from={CUT.s6 - 14} to={CUT.s7 + 24}>
        <S6_Calendario a={CUT.s6 - 14} b={CUT.s7 + 24} />
      </Win>
      <Win from={CUT.s7} to={CUT.s8 + 20}>
        <S7_Cuidar a={CUT.s7} b={CUT.s8 + 20} />
      </Win>
      <Win from={CUT.s8}>
        <S8_Assinatura a={CUT.s8} />
      </Win>
      {/* aviso do Ministério da Saúde (NBCAL) enquanto o leite aparece e na assinatura */}
      <Win from={CUT.s4 + 20}>
        <AvisoMSLayer start={CUT.s4 + 20} />
      </Win>

      {/* áudio: locução + trilha infantil suave (sem efeitos sonoros, a pedido do cliente) */}
      <Audio src={staticFile('audio/trilha.wav')} volume={musicVol} />
      <Sequence from={vozIn} layout="none">
        <Audio src={staticFile('audio/locucao.wav')} volume={1} />
      </Sequence>
    </AbsoluteFill>
  );
};

const AvisoMSLayer: React.FC<{start: number}> = ({start}) => {
  const f = useCurrentFrame();
  return <AvisoMS f={f} start={start} />;
};
