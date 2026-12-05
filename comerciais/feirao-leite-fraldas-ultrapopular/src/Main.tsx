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

const Sfx: React.FC<{at: number; src: string; vol?: number; trim?: number}> = ({at, src, vol = 0.5, trim = 0}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={150} layout="none">
    <Audio src={staticFile(`audio/${src}.wav`)} volume={vol} startFrom={trim} />
  </Sequence>
);

export const Main: React.FC = () => {
  const vozIn = s(VOZ);
  const vozOut = s(T.fimVoz);
  // trilha: alta na abertura e na assinatura, abaixada (ducking) sob a voz
  const musicVol = (fr: number) =>
    interpolate(fr, [0, vozIn, vozIn + 10, s(8.0), s(8.3), vozOut, vozOut + 30, DURATION - 70, DURATION - 4], [0.7, 0.7, 0.36, 0.36, 0.3, 0.3, 0.62, 0.62, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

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

      {/* áudio */}
      <Audio src={staticFile('audio/trilha.wav')} volume={musicVol} />
      <Sequence from={vozIn} layout="none">
        <Audio src={staticFile('audio/locucao.wav')} volume={1} />
      </Sequence>
      <Sfx at={s(0.32) - 15} src="sfx-rasgo" vol={0.75} trim={s(0.4)} />
      <Sfx at={s(T.uruana) - 6} src="sfx-pop" vol={0.32} />
      <Sfx at={s(T.ja) - 24} src="sfx-whoosh" vol={0.4} />
      <Sfx at={s(T.lista) + 6} src="sfx-pop" vol={0.22} />
      <Sfx at={s(T.compras) - 2} src="sfx-pop" vol={0.3} />
      <Sfx at={CUT.s3 - 24} src="sfx-whoosh" vol={0.38} />
      <Sfx at={s(T.sete1) - 6} src="sfx-pop" vol={0.3} />
      <Sfx at={s(T.oito1) - 6} src="sfx-pop" vol={0.3} />
      <Sfx at={s(T.feirao) - 12} src="sfx-revelacao" vol={0.5} />
      <Sfx at={CUT.s4 - 12} src="sfx-whoosh" vol={0.36} />
      <Sfx at={s(T.dois) - 6} src="sfx-pop" vol={0.28} />
      <Sfx at={CUT.s5 - 22} src="sfx-whoosh" vol={0.4} />
      <Sfx at={s(T.economizar) + 6} src="sfx-brilho" vol={0.26} />
      <Sfx at={s(T.sete2) - 3} src="sfx-calendario" vol={0.5} />
      <Sfx at={s(T.oito2) - 3} src="sfx-calendario" vol={0.5} />
      <Sfx at={CUT.s8 - 4} src="sfx-whoosh" vol={0.3} />
      <Sfx at={CUT.s8 + 20} src="sfx-brilho" vol={0.42} />
    </AbsoluteFill>
  );
};

const AvisoMSLayer: React.FC<{start: number}> = ({start}) => {
  const f = useCurrentFrame();
  return <AvisoMS f={f} start={start} />;
};
