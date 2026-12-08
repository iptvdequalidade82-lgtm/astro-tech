import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, DURATION, s, T, VOZ} from './config';
import {S1_Atencao} from './scenes/S1_Atencao';
import {S2_Categorias} from './scenes/S2_Categorias';
import {S3_Loja} from './scenes/S3_Loja';
import {S4_Entrega} from './scenes/S4_Entrega';
import {S5_Economia} from './scenes/S5_Economia';
import {S6_VenhaSer} from './scenes/S6_VenhaSer';
import {S7_Contato} from './scenes/S7_Contato';
import {Aviso} from './components/Extra';

/** Cortes (frames globais). Cada cena recebe o frame global (cues absolutos). */
export const CUT = {
  s2: s(T.se) - 12, // chicote S1 → S2
  s3: s(T.venha) - 14, // disco da saúde engole a tela → amarelo da S3
  s4: s(T.e) - 8, // cortina diagonal amarela
  s5: s(T.quem) - 12, // cortina vermelha desce
  s6: s(T.venha2) - 12, // zoom-out do cofrinho → tipografia
  s7: s(T.ddd) - 14, // "VEM!" atravessa a câmera → assinatura
};

const Win: React.FC<{from: number; to?: number; children: React.ReactNode}> = ({from, to = DURATION, children}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <>{children}</>;
};

export const Main: React.FC = () => {
  const vozIn = s(VOZ);
  const vozOut = s(T.fimVoz);
  // trilha animada: presente sob a voz, sobe na assinatura e no fechamento
  const musicVol = (fr: number) =>
    interpolate(fr, [0, vozIn, vozIn + 10, vozOut, vozOut + 24, DURATION - 30, DURATION - 1], [0.5, 0.5, 0.24, 0.24, 0.5, 0.5, 0.0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: C.redNight}}>
      <Win from={0} to={CUT.s2 + 14}>
        <S1_Atencao out={CUT.s2} />
      </Win>
      <Win from={CUT.s2} to={CUT.s3 + 18}>
        <S2_Categorias a={CUT.s2} out={CUT.s3} />
      </Win>
      <Win from={CUT.s3 + 14} to={CUT.s4 + 18}>
        <S3_Loja a={CUT.s3 + 14} />
      </Win>
      <Win from={CUT.s4} to={CUT.s5 + 18}>
        <S4_Entrega a={CUT.s4} />
      </Win>
      <Win from={CUT.s5} to={CUT.s6 + 14}>
        <S5_Economia a={CUT.s5} out={CUT.s6} />
      </Win>
      <Win from={CUT.s6} to={CUT.s7 + 16}>
        <S6_VenhaSer a={CUT.s6} out={CUT.s7} />
      </Win>
      <Win from={CUT.s7 + 4}>
        <S7_Contato a={CUT.s7 + 4} />
      </Win>
      {/* aviso enquanto os produtos aparecem */}
      <Win from={s(T.medicamentos) - 16} to={CUT.s3 + 4}>
        <AvisoLayer start={s(T.medicamentos) - 16} end={CUT.s3 + 4} />
      </Win>

      {/* áudio: locução + trilha (sem efeitos sonoros) */}
      <Audio src={staticFile('audio/trilha.wav')} volume={musicVol} />
      <Sequence from={vozIn} layout="none">
        <Audio src={staticFile('audio/locucao.wav')} volume={1} />
      </Sequence>
    </AbsoluteFill>
  );
};

const AvisoLayer: React.FC<{start: number; end: number}> = ({start, end}) => {
  const f = useCurrentFrame();
  return <Aviso f={f} start={start} end={end} />;
};
