import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {COR, T} from '../config';
import {anim} from '../lib/motion';
import {Mundo, SOFA} from '../Palco';
import {LINHA_CHAO, RODAPE} from './Fundo';
import {caos, giro, noCaos} from './Orbita';

/** Cabe inteira no quadro, com as duas mãos abertas. */
const L = 1120;
const A = L / (2400 / 1739);

/** Raios de espanto na parede, que giram junto com a órbita. */
export const Raios: React.FC = () => {
  const f = useCurrentFrame();
  const n = 14;
  const ang = noCaos(f) * 0.25 + giro(f) * 0.12;
  const pt = (g: number) => `${Math.cos((g * Math.PI) / 180) * 2600},${Math.sin((g * Math.PI) / 180) * 2600}`;
  return (
    <Mundo>
      <svg width={6000} height={3000} style={{position: 'absolute', left: -2460, top: LINHA_CHAO - RODAPE - 5 - 3000}}>
        <g transform={`translate(3000 ${3000 - (LINHA_CHAO - RODAPE - 5 - 560)}) rotate(${ang})`} fill={COR.vermelho} opacity={0.75}>
          {Array.from({length: n}, (_, i) => <path key={i} d={`M0 0L${pt((i * 360) / n)}L${pt(((i + 0.5) * 360) / n)}Z`} />)}
        </g>
      </svg>
    </Mundo>
  );
};

/** Ela salta de trás do sofá; o encosto esconde a borda de baixo do recorte. */
export const Susto: React.FC = () => {
  const f = noCaos(useCurrentFrame());
  const sobe = anim(f, {from: 520, to: 0, start: -4, frames: 14, ease: 'crashIn'});
  // Novo pulinho de susto em "Quatiguá!".
  const q = f - T('Quatiguá') + 1;
  const pulo = q < 0 || q > 16 ? 0 : 0.045 * Math.exp(-q / 4) * Math.cos(q * 0.7);
  const c = caos(f);
  const balanca = Math.sin(f * 0.16) * 0.9 + Math.sin(f * 1.7) * c * 1.5;
  return (
    <Mundo>
      <Img
        src={staticFile('img/susto.png')}
        style={{
          position: 'absolute', left: SOFA.x - L * 0.483, top: 1076 - A + sobe, width: L, height: A,
          transformOrigin: '48% 100%', transform: `rotate(${balanca}deg) scale(${1 - pulo * 0.5}, ${1 + pulo + Math.sin(f * 0.21) * 0.006})`,
        }}
      />
    </Mundo>
  );
};
