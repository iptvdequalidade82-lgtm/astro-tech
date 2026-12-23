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
          <Fala y={1062} tamanho={228} cor={COR.claro} sai={TROCA} x={0} linhas={[[{t: 'Atenção,', f: -4}]]} />
          <Fala y={1290} tamanho={218} sai={TROCA} x={0} linhas={[[{t: 'Quatiguá!', f: T('Quatiguá'), cor: COR.amarelo}]]} />
        </>
      )}
      {f < GOLPE && (
        <Fala
          y={1078}
          tamanho={138}
          x={0}
          cor={COR.claro}
          linhas={[
            [{t: 'Está', f: T('Está'), escala: 0.94}, {t: 'precisando', f: T('precisando'), escala: 0.94}],
            [{t: 'de', f: T('de')}, {t: 'produtos', f: T('produtos')}],
            [{t: 'de', f: T('de', 2)}, {t: 'farmácia?', f: T('farmácia'), cor: COR.amarelo}],
          ]}
        />
      )}
    </>
  );
};

export const cena1: Cena = {
  poses: [{f: 0, pose: null}],
  camera: [
    {f: INI, x: 540, y: 880, z: 1.1},
    {f: 11, x: 540, y: 868, z: 0.98, ease: 'whip'},
    {f: T('Quatiguá') - 2, x: 540, y: 868, z: 0.995, ease: 'cruise'},
    {f: T('Quatiguá') + 5, x: 540, y: 874, z: 1.05, ease: 'snapSettle'},
    {f: T('Está') - 3, x: 540, y: 874, z: 1.06, ease: 'cruise'},
    {f: T('Está') + 9, x: 540, y: 864, z: 0.96, ease: 'softLand'},
    {f: T('farmácia'), x: 540, y: 866, z: 0.99, ease: 'cruise'},
    {f: CONGELA, x: 540, y: 868, z: 1.07, ease: 'gentleIn'},
    {f: GOLPE - 1, x: 540, y: 868, z: 1.07},
  ],
  Atras,
  Frente,
};
