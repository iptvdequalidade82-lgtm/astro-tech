import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {COR} from '../config';
import {Mundo, SOFA} from '../Palco';

type Tom = {parede: string; luz: string; rodape: string; friso: string; chao: string; chaoLonge: string; sombra: number};

/** O vermelho da parede é mais fundo que o do sofá, para os dois não se misturarem. */
const TOM: Record<'vermelho' | 'amarelo' | 'claro', Tom> = {
  vermelho: {parede: '#AE0409', luz: '#B8060B', rodape: '#BC070D', friso: '#7E0205', chao: '#8E0307', chaoLonge: '#760205', sombra: 0.9},
  amarelo: {parede: COR.amarelo, luz: '#FFD32B', rodape: '#FFD63A', friso: '#DCA200', chao: '#F4B400', chaoLonge: '#E2A300', sombra: 0.42},
  claro: {parede: COR.claro, luz: '#FCFCFB', rodape: '#FFFFFF', friso: '#D3CEC7', chao: '#E6E1DA', chaoLonge: '#D6D0C7', sombra: 0.3},
};

/** Linha em que a parede encontra o chão, no mundo: fica atrás do assento, e por baixo do sofá só se vê o chão. */
export const LINHA_CHAO = 1240;
export const RODAPE = 52;

/** Parede com sol de janela, rodapé e chão, presos ao mundo do sofá. */
export const Fundo: React.FC<{cor: keyof typeof TOM}> = ({cor}) => {
  const t = TOM[cor];
  const faixa = (top: number, height: number, background: string) => <div style={{position: 'absolute', left: -3000, width: 7080, top, height, background}} />;
  const k = SOFA.w / 1350; // escala da sombra em relação ao sofá
  return (
    <AbsoluteFill style={{backgroundColor: t.parede, overflow: 'hidden'}}>
      <Mundo>
        {/* na cena vermelha os raios já fazem a luz */}
        {cor !== 'vermelho' && <svg style={{position: 'absolute', left: -400, top: -300, overflow: 'visible'}} width={1900} height={1700}>
          <g fill={t.luz} transform="skewX(-16)">
            <rect x={820} y={60} width={330} height={560} />
            <rect x={1180} y={60} width={330} height={560} />
            <rect x={820} y={650} width={330} height={560} />
            <rect x={1180} y={650} width={330} height={560} />
          </g>
        </svg>}
        <Img
          src={staticFile('img/parede-sombra.png')}
          style={{position: 'absolute', left: SOFA.x - SOFA.w / 2 - 140 * k + 34, top: SOFA.chao - SOFA.h - 140 * k + 26, width: 1630 * k, height: 733 * k, opacity: t.sombra}}
        />
        {faixa(LINHA_CHAO - RODAPE, RODAPE, t.rodape)}
        {faixa(LINHA_CHAO - RODAPE - 5, 5, t.friso)}
        {faixa(LINHA_CHAO, 3000, `linear-gradient(${t.chaoLonge}, ${t.chao} 420px)`)}
        {faixa(LINHA_CHAO, 7, t.friso)}
      </Mundo>
    </AbsoluteFill>
  );
};
