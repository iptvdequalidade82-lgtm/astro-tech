import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CENA, COR, T} from '../config';
import {Fala} from '../pecas/Fala';
import {Fundo} from '../pecas/Fundo';
import {CONGELA, GOLPE, Orbita} from '../pecas/Orbita';
import {Raios, Susto} from '../pecas/Susto';
import type {Cena} from '../tipos';

const INI = CENA.c1;
/** O vermelho continua por baixo enquanto o amarelo da cena 2 toma a tela. */
const FIM = GOLPE + 8;
const TROCA = T('Está') - 3;

const Atras: React.FC = () => {
  const f = useCurrentFrame();
  if (f < INI || f >= FIM) return null;
  return (
    <>
      <Fundo cor="vermelho" />
      <Raios />
      <Orbita camada="atras" />
      <Susto />
    </>
  );
};

const Frente: React.FC = () => {
  const f = useCurrentFrame();
  if (f < INI) return null;
  return (
    <>
      <Orbita camada="frente" />
      {f < TROCA && (
        <>
          <Fala y={1016} tamanho={228} sai={TROCA} x={0} linhas={[[{t: 'Atenção,', f: 2, cor: COR.claro}]]} />
          <Fala y={1240} tamanho={218} sai={TROCA} x={0} linhas={[[{t: 'Quatiguá!', f: T('Quatiguá'), cor: COR.amarelo}]]} />
        </>
      )}
      {f < GOLPE && (
        <Fala
          y={1050}
          tamanho={138}
          x={0}
          cor={COR.claro}
          linhas={[
            [{t: 'Está', f: T('Está'), escala: 0.94}, {t: 'precisando', f: T('Está') + 3, escala: 0.94}],
            [{t: 'de', f: T('produtos') - 2}, {t: 'produtos', f: T('produtos')}],
            [{t: 'de', f: T('farmácia') - 1}, {t: 'farmácia?', f: T('farmácia'), cor: COR.amarelo}],
          ]}
        />
      )}
    </>
  );
};

export const cena1: Cena = {
  poses: [{f: 0, pose: null}],
  camera: [
    // Abre colado nela e recua no impacto, revelando as mãos.
    {f: INI, x: 540, y: 890, z: 1.32},
    {f: 5, x: 540, y: 890, z: 0.93, ease: 'whip'},
    {f: 11, x: 540, y: 880, z: 0.95, ease: 'softInOut'},
    {f: T('Quatiguá') - 2, x: 540, y: 880, z: 0.96, ease: 'cruise'},
    {f: T('Quatiguá') + 5, x: 540, y: 878, z: 1.02, ease: 'snapSettle'},
    {f: T('Está') - 3, x: 540, y: 878, z: 1.032, ease: 'cruise'},
    {f: T('Está') + 9, x: 540, y: 878, z: 0.96, ease: 'softLand'},
    {f: T('farmácia'), x: 540, y: 878, z: 0.985, ease: 'cruise'},
    {f: CONGELA, x: 540, y: 874, z: 1.07, ease: 'gentleIn'},
    {f: GOLPE - 1, x: 540, y: 874, z: 1.07},
  ],
  Atras,
  Frente,
};
