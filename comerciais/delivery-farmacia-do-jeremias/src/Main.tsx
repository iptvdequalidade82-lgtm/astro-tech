import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Celular} from './cenas/Celular';
import {Casa, Fim, NaRua} from './cenas/Entrega';
import {Sofa} from './cenas/Sofa';
import {T} from './tempos';
// `desvio` (s): instante dentro do quadro, para o borrão de movimento. A cena é escolhida pelo início do quadro, para o corte não misturar duas.
export const Main: React.FC<{desvio?: number}> = ({desvio = 0}) => {
  const {fps} = useVideoConfig(), q = useCurrentFrame() / fps, t = q + desvio;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#14224F', overflow: 'hidden'}}>
      {q < T.sofa && <Sofa t={t} />}
      {q >= T.sofa && q < T.moto + 0.06 && <Celular t={t} />}
      {q >= T.moto - 0.3 && q < T.casa && <NaRua t={t} />}
      {q >= T.casa && q < T.estudio && <Casa t={t} />}
      {q >= T.estudio && <Fim t={t} />}
    </div>
  );
};
