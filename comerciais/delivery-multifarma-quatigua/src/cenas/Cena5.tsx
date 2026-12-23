import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CENA, COR, DURATION, T} from '../config';
import {Fala} from '../pecas/Fala';
import {Fundo} from '../pecas/Fundo';
import {CartaoFinal} from '../pecas/CartaoFinal';
import type {Cena} from '../tipos';

const INI = CENA.c5;
const FIM = CENA.fim;
const PRECISOU = T('Precisou') - 1;

const Atras: React.FC = () => {
  const f = useCurrentFrame();
  if (f < INI) return null;
  return <Fundo cor="claro" />;
};

const Frente: React.FC = () => {
  const f = useCurrentFrame();
  if (f < INI) return null;
  return (
    <>
      {f < PRECISOU && (
        <Fala
          y={236}
          tamanho={176}
          x={0}
          linhas={[
            [{t: 'Agora', f: T('Agora')}, {t: 'você', f: T('você') - 6}],
            [{t: 'já', f: T('já') - 1}, {t: 'sabe!', f: T('sabe'), cor: COR.vermelho}],
          ]}
        />
      )}
      {f >= PRECISOU && f < FIM && <Fala y={290} tamanho={214} x={0} linhas={[[{t: 'Precisou?', f: T('Precisou'), cor: COR.vermelho}]]} />}
      {f >= FIM && <div style={{fontSize: 130}}><CartaoFinal /></div>}
    </>
  );
};

export const cena5: Cena = {
  poses: [{f: INI, pose: 'rindo'}, {f: FIM, pose: 'pernasProAlto'}],
  impulsos: [{f: FIM, forca: 0.6}],
  camera: [
    {f: INI, x: 625, y: 868, z: 1.62},
    {f: INI + 10, x: 625, y: 856, z: 1.88, ease: 'snapSettle'},
    {f: T('sabe') - 2, x: 629, y: 854, z: 1.92, ease: 'cruise'},
    {f: T('sabe') + 7, x: 640, y: 846, z: 2.04, ease: 'snapSettle'},
    {f: PRECISOU - 1, x: 642, y: 845, z: 2.07, ease: 'cruise'},
    {f: PRECISOU + 5, x: 735, y: 822, z: 2.62, ease: 'whip'},
    {f: FIM - 1, x: 742, y: 818, z: 2.72, ease: 'cruise'},
    {f: FIM + 12, x: 540, y: 516, z: 0.95, ease: 'snapSettle'},
    {f: DURATION, x: 540, y: 520, z: 0.99, ease: 'cruise'},
  ],
  Atras,
  Frente,
};
